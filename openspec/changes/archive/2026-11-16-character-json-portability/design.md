## Context

Characters are stored as one JSON array under `dagacorazon.characters`. Each entry is a canonical `PlayerCharacterRecord` (schema version 14) holding selections and marks only; totals are derived.

Two checks already exist and stay separate:

- **Structural validation** (`validatePlayerCharacterRecord`) rejects malformed shapes, unknown definitions, dangling references and invalid card state. It throws a typed error with a path.
- **Build assessment** (`assessPlayerCharacter`) derives `complete`, `pending` or `invalid` for every required choice. The spec already says rules-invalid builds remain structurally valid and correctable.

So "validate the rules when a character is loaded" needs no new rule engine. Assessment already runs on every load; it is only displayed in the Builder.

`parsePlayerCharacterRecord` and `serializePlayerCharacterRecord` exist and are unused by any screen. The Resource Hub (`/taller/recursos`) imports Workshop items, Canvas sessions and backups on file drop without a confirmation step, and offers empty templates. The lobby has no clone, download or delete action. The repository has no delete.

Reading maps every stored entry through migration and validation; one throw fails the whole collection.

## Goals / Non-Goals

**Goals:**

- A player can clone, download, load and delete characters.
- One damaged record never hides the others.
- Problems are visible where the player picks a character, not only inside the Builder.
- A hand-edited file with unacceptable content is never imported silently and never loses the player's source.
- The read pipeline is independent of where the JSON comes from, so a later database source reuses it.

**Non-Goals:**

- Accepting unknown or excess content as homebrew.
- Changing the record schema or any rule.
- Server storage, sharing or accounts.
- Editing a damaged record in place.

## Decisions

### 1. Portable file: an envelope around the canonical record

```json
{ "format": "dagacorazon-character", "version": 1, "exportedAt": "…", "character": { …record… } }
```

Detection also accepts a bare record (an object with `schemaVersion`, `identity` and `creation`), so a player who copies the record out of a backup can load it. The envelope version covers the wrapper only; the record keeps its own `schemaVersion` and goes through the existing upgrade chain.

*Alternative:* the bare record only. Rejected because the other portable files carry a `format` field and the Hub detects by it.

### 2. Loading always creates a copy

A loaded character receives a new UUIDv7 and is appended. It never replaces a stored character, even with the same ID in the file. If a stored character has the same name, the copy gets the existing numeric suffix behavior used for Workshop items (`Name (2)`). Card and equipment instance IDs are unique per record and stay as they are.

The existing parse contract (ID preserved through parse and serialize) is unchanged; the new ID is assigned by the import step, after parsing.

**Backup restore is the exception:** it replaces by character ID, matching how a backup restores Workshop items.

### 3. Clone

The action is called **Clone** (`Clonar` / `Clonar`), not duplicate.

Pure function `clonePlayerCharacter(record, tag)`: deep copy, new UUIDv7, and the name prefixed with the localized tag: `[Clone] Dakute` / `[Clon] Dakute` / `[Clone] Dakute`. Everything else, including marks and card state, is copied: the purpose is a second version of the same character.

**A character whose name starts with a clone tag cannot be cloned.** The control is shown disabled with the reason: rename the character to remove the tag first. This is deliberate friction decided by the user: the player must notice and name each clone before making another, so clones are never produced unnoticed and a name never becomes `[Clon] [Clon] Dakute`.

- The tag lives in the name text, which the player edits freely. Removing it is how the player takes ownership of the clone and unlocks cloning.
- The check is on the name only, case-insensitive, ignoring leading spaces, and recognizes the tag in every supported language (`[Clon]`, `[Clone]`), so switching language does not unlock it. No flag is stored and the record schema is unchanged.
- The pure function refuses a tagged record with a typed error, so the rule holds outside the lobby too.
- If the tagged name already exists (the player cloned, then cloned the original again without renaming the first clone), the new clone gets the numeric suffix: `[Clon] Dakute (2)`. The original has no tag, so it stays clonable.
- A name at its maximum length is truncated at the end to make room for the tag.

*Alternative:* a stored `clonedFrom` field. Rejected: it needs a schema version and the user asked for a visible tag in the text.

### 4. Per-record storage reads

`readCharacterRecordsResult` returns, for each stored entry in order:

```ts
type StoredCharacter =
  | { status: "valid"; record: PlayerCharacterRecord; migrated: boolean }
  | { status: "damaged"; raw: unknown; error: PlayerCharacterRecordError;
      id: string | null; name: string | null };
```

`id` and `name` are read from the raw value only when they are strings, for display.

- The collection-level recovery state remains for a payload that is not JSON or not an array. Nothing else triggers it.
- Writes rebuild the array from valid records and the untouched raw value of each damaged entry, in their original positions. A damaged entry is never rewritten, migrated or dropped by a save.
- `save` no longer throws when another entry is damaged.
- New `remove(id)` and `removeDamaged(index)`.

*Alternative:* move damaged entries to a separate storage key. Rejected: two keys can drift, and the in-place raw value is the simplest thing to preserve.

### 5. Damaged characters in the lobby

A damaged entry renders as a red card with: its name when readable, a plain-language description of the problem plus the technical path, **Download** (the raw JSON, unmodified) and **Delete** (with confirmation). It has no Sheet or Builder link. The Sheet and Builder routes for a damaged ID show the same explanation instead of "not found".

### 6. Build status outside the Builder

The lobby card shows the assessment summary:

- Pending only: progress as `completed/total`, neutral color. This is the normal state of an unfinished character.
- Any invalid: a red mark with the count and the label "needs fixing".

The Sheet shows a red banner with the count and a link to the Builder when the assessment has invalid nodes. **The Sheet stays usable.** Blocking it would contradict the existing "rules-invalid builds remain correctable" requirement and the project's stance that the Sheet is a tabletop aid; a player mid-session should not be locked out by a build conflict.

Computing assessment per lobby card needs the definition context the Builder already uses; it is derived, never stored.

### 7. Repair report on load

A file that fails structural validation is not rejected outright. A repair pass produces a repaired record plus a list of what it set aside. The Hub shows the list and asks **Import without these** or **Cancel**. A clean file imports immediately, as other resources do.

The repair pass handles only these cases:

| Found in the file | Repair | Report entry |
| --- | --- | --- |
| A field the record does not define | Removed | Field path |
| A card whose definition is not in the catalog | Card removed, slots that pointed to it emptied | Definition ID |
| Equipment whose definition is unknown | Item removed, slots emptied | Definition ID |
| A slot pointing to a card, item or Experience the record does not own | Slot emptied | Slot path |
| Card state that does not match the card's declared state | Reset to the card's initial state | Card name |
| A resource mark above its structural bound | Clamped | Mark and values |

Everything else (not JSON, not an object, unsupported version, missing or wrongly typed sections, duplicate instance IDs) is rejected with the typed error and its path. The Hub then suggests starting from the template.

Implementation: the repair pass is a fixed sequence on a copy of the upgraded value, not a loop driven by validation errors: remove undefined fields, remove entries with unknown definitions, empty dangling slots, reset mismatched card state, clamp marks. It runs only when validation fails and the record version is current.

The validator's inline key checks are left untouched; they are compound conditions that also check types, and rewriting them risked the existing behavior. The repair module holds its own table of allowed fields. Two tests keep them aligned: a fully populated valid record comes back with an empty report, and a record with an extra field at each level of nesting comes back equal to the original.

After repair the record goes through normal validation; if it still fails, the file is rejected.

This answers the two options discussed (drop extras unseen, or wipe everything): neither. Extras are dropped only after the player sees them and agrees, and the source file is untouched, so nothing is lost. The user approved this third option.

The report is built as data (kind, path, definition ID, original value), not as display text, so a later homebrew change can add a third action per entry, "keep as homebrew", without redoing detection. That action and its acceptance rules are not part of this change.

Rule conflicts are not repaired. A known card in a slot it is not eligible for imports as is and assessment marks it invalid (decision 6).

### 8. Resource Hub

- `detectResource` gains `{ kind: "character"; … }` for the envelope and the bare record. Detection stays a pure classification; the repair pass runs in import planning.
- The controller gains a confirmation state: `awaiting-confirmation` with the report, resolved by import or cancel. Only character files with a non-empty report use it.
- Export section lists stored characters with a download each.
- Templates section gains the character template: the envelope around `createEmptyPlayerCharacterRecord()`.
- Result messages name the character and, when repaired, how many entries were set aside.

The template limitation is documented in the Hub's info text: identity, Traits, text fields and marks are practical to edit by hand; cards require instance IDs and references, so choices are easier in the Builder.

### 9. Full backup

`BackupExport` gains optional `characters: unknown[]`, holding canonical records. `BACKUP_VERSION` stays 1: an older build ignores the field, and a backup without it restores as before. On restore each character is parsed strictly (no repair, no confirmation); one that fails is counted as failed and reported through the existing partial-failure result. Damaged stored entries are exported raw in the backup so a backup never loses them.

### 10. Delete

Lobby delete asks for confirmation naming the character. It is permanent; the confirmation offers the download first. Added because clone and load create copies that otherwise could never be removed.

## Risks / Trade-offs

- **The repair loop depends on error paths** → every repairable failure gets a path and a test that loads a file with that defect and checks the report.
- **Unknown-field removal could hide a typo in a real field name** (`"lvl"` instead of `"level"`) → the report lists the removed field, and a missing required field still rejects the file.
- **Clamping or resetting card state changes what the player wrote** → shown in the report before import; cancel leaves storage unchanged.
- **Assessment per lobby card costs time with many characters** → derive once per record with memoization keyed on the record; measure with 20 characters during implementation.
- **A damaged entry stays in storage indefinitely** → it is visible, downloadable and deletable; it is never silently removed.
- **Same-ID restore from backup overwrites a newer local character** → this is existing backup behavior for Workshop items; the restore result states how many characters were replaced.

## Migration Plan

No data migration. Existing storage is read by the new per-record path unchanged. Rollback is reverting the change; stored data keeps the same shape.

## Open Questions

None. Checked during implementation: a card owned by the record and referenced by no slot passes structural validation (the test fixture owns three such Domain Cards), except Transformations, which must be referenced. Such cards load unchanged. This matters for the later homebrew change: "an extra card the GM gave me" is already storable as an unreferenced card, with no marker that it is outside the rules.

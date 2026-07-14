## Context

`PlayerCharacterRecord` version 3 already stores nullable creation choices, a per-Level ledger, owned card instances, Equipment references, player-authored Experiences, and mutable Sheet state. The current `/personaje` page still supplies one reference record and an empty Equipment definition context, while `useCharacterRepository` reads an array from local storage and the Sheet implicitly uses the first record. There is no Builder route.

The source data is also incomplete for creation:

- Equipment resources contain mechanics and localized content but no stable IDs.
- Class Cards expose Class Items as one display string; the current single-line parser truncates multiline Druid and Wizard options.
- Trait and Equipment recommendations from the official character guides are not modeled.
- initial Trait, Tier-achievement, and Advancement rules are hard-coded inside assessment.

The SRD remains authoritative for mechanics. The official Character Sheets and Guides supply optional presets only. Character creation must remain partial, correctable, and freely navigable, and a Sheet must remain usable without a globally complete build.

## Goals / Non-Goals

**Goals:**

- Deliver the reference data and Level 1 Builder as one coherent feature.
- Give every character a database-ready UUIDv7 identity and nullable future owner UUID.
- Address exact characters in Builder and Sheet routes so separate tabs cannot collide.
- Persist every committed selection directly into the shared canonical record.
- Create and replace canonical card and Equipment references without duplicating definitions.
- Derive completion, invalidity, statistics, and available choices rather than persisting UI state.
- Keep the Builder accessible, mobile-first, keyboard-operable, and visually consistent with Dagacorazón.

**Non-Goals:**

- Authentication, authorization, database persistence, cloud synchronization, or assigning an authenticated owner.
- Level 2–10 progression UI, Mixed Ancestry composition, or Multiclass selection.
- Final Inventory and Gold state, portrait upload/storage, or a multi-character library screen.
- Redesigning the complete Character Sheet or automating narrative character-creation choices.

## Decisions

### 1. One change contains two dependency-ordered capabilities

`character-creation-reference-data` is implemented first and consumed directly by `player-character-initial-builder`. Keeping both in one change avoids a transient catalog with no product consumer and ensures the Builder never invents temporary IDs or repeats validation.

The implementation remains separated into catalog, pure Builder commands, persistence, routing, and presentation modules. The Builder UI does not parse SRD resources or mutate card collections directly.

### 2. Version 4 uses UUIDv7 character IDs and nullable owner UUIDs

`PlayerCharacterRecord` advances to schema version 4:

```ts
interface PlayerCharacterRecord {
  schemaVersion: 4;
  id: string;              // validated UUIDv7
  createdBy: string | null; // null or validated UUID of a future user
  // existing canonical fields
}
```

The existing `createId()` boundary already delegates to `uuid.v7()` and will generate character, card-instance, Equipment-reference, and Experience IDs. Character validation additionally checks that the character ID is specifically version 7. A non-null `createdBy` accepts a valid UUID without prescribing the future user table's UUID version.

Unauthenticated creation always writes `createdBy: null`. The field is absent from editable Builder commands. Future authenticated server persistence must assign and authorize it at a trusted boundary; its presence in local JSON is readiness metadata, not a current security claim.

Alternatives considered:

- Continue using opaque strings: rejected because routes and future database keys would require a later identity migration.
- Generate a placeholder user ID: rejected because it would falsely claim authenticated ownership.
- Require `createdBy` now: rejected because no login or authoritative user context exists.

### 3. Version-3 migration is pure, collection-atomic, and recoverable

A pure migration validates the complete version-3 shape before conversion. It:

1. preserves an existing ID only if it is already UUIDv7, otherwise generates one;
2. adds `createdBy: null`;
3. changes `schemaVersion` to 4;
4. validates the resulting version-4 record.

The repository migrates the entire stored array before writing anything. If any record is malformed, unsupported, or fails version-4 validation, the original raw value remains untouched and the current recovery path is shown. Before the first successful version-3 collection rewrite, the original raw payload is retained in a dedicated one-time recovery key. Migration never invents missing progression choices.

Version-4 import/export preserves `id` and `createdBy`. Legacy snapshots without the version-3 ledger and unknown future versions remain unsupported.

### 4. Equipment IDs are additive and English mechanics remain authoritative

Each existing Equipment entry receives an additive stable ID with the convention:

```text
equipment.<resource-group>.<english-name-slug>
```

The same ID is present in the aligned English, Spanish, and Brazilian Portuguese entries. Existing Workshop consumers may continue reading the current fields, while a new typed catalog resolves:

- mechanics exclusively from the English entry;
- localized name, feature text, and description by ID;
- English content as fallback.

Catalog verification asserts unique English IDs, cross-locale ID parity, known categories, and valid preset references. It reports localized mechanical drift instead of letting translated values become character mechanics.

Normalizing all existing Equipment resources into an entirely new definition/content tree was considered but rejected for this increment because it would expand into a Workshop resource migration. Additive IDs provide the required canonical boundary without duplicating another catalog.

### 5. Character-creation metadata has its own catalog

Creation-only metadata is stored separately from card mechanics:

```text
resources/character-creation/definitions.json
resources/character-creation/content/en.json
resources/character-creation/content/es.json
resources/character-creation/content/pt-br.json
lib/character-creation-catalog.ts
```

Definitions keyed by canonical Class ID contain Class Item option IDs, suggested Traits, and suggested Equipment IDs. Localized content contains Class Item labels and Builder guidance. The existing Class Card parser is also corrected to retain the full official Class Item text, but runtime selection never splits the display string.

Canonical English Class Item options are:

| Class | Option 1 | Option 2 |
| --- | --- | --- |
| Bard | romance novel | letter never opened |
| Druid | small bag of rocks and bones | strange pendant found in the dirt |
| Guardian | totem from your mentor | secret key |
| Ranger | trophy from your first kill | seemingly broken compass |
| Rogue | set of forgery tools | grappling hook |
| Seraph | bundle of offerings | sigil of your god |
| Sorcerer | whispering orb | family heirloom |
| Warrior | drawing of a lover | sharpening stone |
| Wizard | book you're trying to translate | tiny harmless elemental pet |

IDs use `class-item.<class>.<option-slug>`. Spell-carrying objects, basic supplies, torch, rope, and Gold remain visible SRD guidance until the general Inventory/Gold model exists.

### 6. Presets store references, never copied mechanics

The optional preset table is keyed by Class ID:

| Class | Agility | Strength | Finesse | Instinct | Presence | Knowledge | Primary | Secondary | Armor |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| Bard | 0 | -1 | 1 | 0 | 2 | 1 | Rapier | Small Dagger | Gambeson Armor |
| Druid | 1 | 0 | 1 | 2 | -1 | 0 | Shortstaff | Round Shield | Leather Armor |
| Guardian | 1 | 2 | -1 | 0 | 1 | 0 | Battleaxe | — | Chainmail Armor |
| Ranger | 2 | 0 | 1 | 1 | -1 | 0 | Shortbow | — | Leather Armor |
| Rogue | 1 | -1 | 2 | 0 | 1 | 0 | Dagger | Small Dagger | Gambeson Armor |
| Seraph | 0 | 2 | 0 | 1 | 1 | -1 | Hallowed Axe | Round Shield | Chainmail Armor |
| Sorcerer | 0 | -1 | 1 | 2 | 1 | 0 | Dualstaff | — | Gambeson Armor |
| Warrior | 2 | 1 | 0 | 1 | -1 | 0 | Longsword | — | Chainmail Armor |
| Wizard | -1 | 0 | 0 | 1 | 1 | 2 | Greatstaff | — | Leather Armor |

The table stores canonical IDs. It does not copy the guide's damage, burden, Armor, or threshold values, so current English SRD definitions win when an older guide differs. Applying a Trait or Equipment preset is one immutable command; every resulting field remains correctable.

### 7. Initial and progression rules share declarative definitions

A typed creation-rules module replaces duplicated constants in assessment. It declares:

- Tier bands `1`, `2–4`, `5–7`, and `8–10`;
- Experience and automatic Proficiency achievements at Levels `2`, `5`, and `8`;
- two Advancement slots and one normal Domain Card at every Level after 1;
- Advancement slot cost and minimum Tier;
- per-Tier mark limits;
- Trait and Experience within-Tier mark behavior;
- Subclass/Multiclass same-Tier exclusion;
- Multiclass once per character.

The current assessment and the future progression UI consume the same definitions. This change updates assessment and tests but does not add progression controls.

### 8. Pure Builder commands own canonical selection transactions

`lib/player-character-builder/` exposes pure commands such as:

- update identity or target Level;
- apply or edit Traits;
- select Class, Foundation, Ancestry, Community, Equipment, potion, or Class Item;
- create, replace, or clear an Experience;
- select or replace an initial Domain Card;
- apply a preset.

Each command receives the current record and catalogs, returns a new structurally valid record, and never mutates React state or local storage. Card commands use the existing card-instance factory and canonical location validation.

For a selection slot:

- first selection creates a UUIDv7 instance;
- reconfirming the same definition reuses its instance and state;
- replacing it removes only the outgoing instance owned by that exact slot;
- other creation and progression slots remain untouched;
- invalid downstream selections remain persisted and become assessment feedback.

An initial Domain Card enters the Loadout for a first acquisition. Replacing an initial Domain Card inherits the old instance's Loadout/Vault location when legal and never pays Recall. Class, Foundation, Ancestry, and Community use the always-active location.

### 9. Character-specific App Router pages wrap a small client boundary

Routes are:

```text
/personaje                         existing-character/reference entry
/personaje/nuevo                   create empty version-4 record
/personaje/[characterId]           Character Sheet
/personaje/[characterId]/crear     initial Builder
```

Pages remain Server Components for locale, metadata, static chrome, and UUID syntax validation. Dynamic `params` are awaited as required by the installed Next.js version. A focused Client Component loads the exact local record because local storage is a browser boundary.

`/personaje/nuevo` creates and saves one empty record, then replaces the URL with its UUIDv7 Builder route. `/personaje` resolves an existing record or the canonical reference experience and forwards to its character-specific Sheet; it is not a full character library.

Builder section selection may use a validated URL query so Back/Forward and direct section links work without persisting the section into the character. Sheet and Builder use `next/link` for reciprocal navigation.

### 10. Immediate save means committed domain edits

Mechanical selections save after the pure transaction succeeds and current structural validation passes. Narrative inputs use blur or a short bounded debounce so typing does not synchronously rewrite local storage on every keystroke. A visible localized save state distinguishes editing, saved, and recovery error.

The repository adds `getById`, `create`, and `save` semantics while retaining cross-tab storage events. It never falls back to the first record for an explicit route ID.

### 11. Builder presentation follows one responsive, accessible flow

The Builder uses a mobile-first single-column composition that expands to section navigation, editor, and guidance regions on larger screens. Its visual language reuses Dagacorazón's existing dark blue, parchment, gold, card art, typography, and shape vocabulary without copying Demiplane layout or assets.

Selection lists use semantic radio groups, checkboxes, buttons, fields, and headings. Status changes use accessible text and live regions rather than color alone. Keyboard focus remains visible, touch targets are at least 44 CSS pixels, and content wraps without horizontal page scrolling. Search and filtering never hide the official rule needed to understand a selection.

## Risks / Trade-offs

- **[Risk] Additive IDs can drift between locales.** → Validate ID parity and known references across every Equipment resource in `cards:check`.
- **[Risk] Official guide presets contain older Equipment statistics.** → Persist only IDs and always resolve mechanics from the English SRD catalog.
- **[Risk] UUID migration changes external references to old opaque IDs.** → No character-specific public routes or database foreign keys exist yet; retain a one-time raw version-3 backup and migrate collections atomically.
- **[Risk] `createdBy` in local JSON could be mistaken for authorization.** → Keep it nullable and non-editable, document it as metadata only, and defer ownership enforcement to authenticated server persistence.
- **[Risk] Editing an advanced character can invalidate later choices.** → Preserve downstream selections and show assessment conflicts; never cascade-delete them.
- **[Risk] A large Builder Client Component could repeat the old Sheet boundary problem.** → Keep catalogs and static route chrome server-safe, isolate repository access, and split section editors into focused components driven by pure commands.
- **[Trade-off] Automatic inventory staples and Gold are not persisted yet.** → Preserve their SRD guidance and defer canonical storage until the general Inventory/Gold model is designed.

## Migration Plan

1. Add and validate Equipment IDs and character-creation reference catalogs without changing the current page.
2. Add version-4 types, UUID validators, the pure version-3 migration, the one-time recovery backup, and round-trip tests.
3. Update the reference record to version 4 and migrate repository access to exact character IDs.
4. Replace hard-coded assessment rules with the declarative catalog and correct Tier 1 Equipment/Class Item validation.
5. Add pure Builder selection transactions and canonical card acquisition/replacement tests.
6. Add character-specific Sheet, new-character, and Builder routes with reciprocal navigation.
7. Implement Builder sections, save feedback, responsive states, localization, and accessibility coverage.
8. Run catalog generation/checks, focused suites, full tests, lint, TypeScript, build, and mobile/desktop visual verification.
9. Mark both README TODOs complete only after all behavior and verification pass.

Rollback can restore the one-time version-3 local-storage backup before reverting application code. Unsupported or failed migrations never overwrite the original payload.

## Open Questions

None blocking. Portrait upload and automatic Inventory/Gold persistence remain intentionally deferred rather than receiving provisional fields in this change.

## Context

The application currently has two overlapping character models:

- `PlayerCharacterRecord` persists canonical card references, Equipment references, mutable resources, Experiences, Companion state, and a complete `baseStats` snapshot.
- `PlayerCharacterSheet` is both the resolved display model and the mechanical context consumed by card, Equipment, Beastform, and Companion runtime functions.

`PlayerCharacterRecord` cannot represent a character being built because Class, Ancestry, Community, Subclass, all base statistics, and several collections are mandatory. Hydration also resolves those identities eagerly and throws when one is absent. The `/personaje` route hides that limitation by loading a hard-coded Level 8 preview and preview-only Equipment definitions; many tests import the same derived snapshot as a general fixture.

Daggerheart creation and progression require a different source of truth. A character may be created directly at an advanced Level and filled in out of order, but each advancement and Domain Card still belongs to a specific level and must be evaluated using that acquisition level. The Builder and Sheet must edit and project the same JSON record, while missing or rules-invalid selections remain visible and correctable.

The current project does not yet have the final Character Builder, structured class-item choices, stable top-level Equipment IDs, Mixed Ancestry composition, or the final Multiclass authoring UI. This change establishes the state boundary those features will consume without implementing their screens.

## Goals / Non-Goals

**Goals:**

- Make one versioned `PlayerCharacterRecord` the canonical JSON for both Builder and Sheet.
- Represent incomplete creation fields explicitly and store a current-choice progression ledger for every level from 2 through the character's current Level.
- Derive completion trees, counts, legality issues, statistics, Tier, available Spellcast traits, and mechanical readiness rather than persisting duplicate results.
- Preserve every structurally valid player selection during correction, including later choices made invalid by an earlier edit.
- Keep the Character Sheet accessible for partial and rules-invalid builds without fabricating values.
- Remove all preview/prototype character data and replace it with one canonical reference record plus focused test builders.
- Provide lossless canonical JSON serialization and validation for later import/export UI.

**Non-Goals:**

- Building the final Character Builder screens or reproducing Demiplane's visual design.
- Curating stable Equipment IDs, suggested Equipment, suggested Traits, or structured class-item choices.
- Implementing Mixed Ancestry composition or the complete Multiclass selection UI.
- Persisting an event-sourced audit trail of every edit; the ledger stores only the current selection assigned to each level.
- Automatically repairing an illegal build, deleting dependent selections, or inventing progression for an old snapshot.
- Changing card automation boundaries, adversary ownership, or narrative resolution.

## Decisions

### 1. Use a selection-first record and remove persisted derived `baseStats`

Canonical `schemaVersion: 3` will group four kinds of data:

1. identity and narrative text;
2. initial creation selections;
3. progression selections by level;
4. mutable play state such as resource marks, Equipment placement, card instances and states, Companion state, and explicit manual adjustments.

Initial and progression slots will reference canonical card, Equipment, or Experience instances by stable instance ID. The referenced instances retain their canonical `definitionId` and mutable state. A selection slot is therefore the provenance of an owned item and the record does not need a second copied definition name or rules payload.

Tier, class Domains, starting Evasion and Hit Points, maximum resources, Proficiency, traits, thresholds, available Spellcast traits, and card-derived modifiers will be recalculated from selections and canonical definitions. Explicit player-authored manual adjustments may remain because they are source data rather than a derived snapshot.

Persisting a final statistic snapshot was considered, but rejected because it cannot explain a Level, validate an acquisition, or react safely when an earlier selection changes.

### 2. Represent creation as explicit nullable slots

The record will remain structurally valid when any creation selection is absent. Its creation section will have explicit nullable fields for primary Class, Foundation Subclass, Heritage sources, Community, all six initial Traits, starting Equipment choices, two initial Experiences, and two initial Level 1 Domain Card instances. Narrative fields such as Background and Connections may be empty and never contribute blocking checklist items.

The exact Mixed Ancestry payload remains deferred, but the Ancestry selection boundary will be discriminated so a later `mixed` variant can be added without duplicating source feature definitions.

Arrays that represent an exact number of rule slots will use fixed tuple-like contracts or stable slot IDs. Empty fields remain `null`; the system will not use missing object keys as completion state.

### 3. Store a current-choice ledger, not completion booleans or an edit log

For every Level from 2 through the current Level, the record will contain one entry with:

- the Level number;
- the applicable Tier-achievement input, such as the new Experience at Levels 2, 5, and 8;
- structured Advancement selections whose derived slot costs total at most two;
- the normal Domain Card acquisition for that exact Level.

Two-slot Advancements such as Proficiency and Multiclass will be one selection with a derived cost of two, not duplicated objects. Advancements with subchoices keep those subchoices in the same selection, allowing assessment to report a selected Multiclass whose Class, Domain, or Foundation remains empty.

The ledger is normalized whenever Level changes: entries 2 through the current Level are present in ascending order. No `complete`, `incomplete`, checked-state, or `x/y` counter is persisted.

An event log was considered, but rejected because the product needs the current legal build and correction provenance, not every historical click.

### 4. Derive a stable requirement tree and build assessment

`assessPlayerCharacter(record, definitions)` will return stable, addressable requirement nodes for:

- initial mechanical creation choices;
- each Tier achievement;
- the two Advancement slots and any selected Advancement subchoices;
- each normal per-level Domain Card acquisition;
- known-reference, family, domain, level, tier, sequence, capacity, and dependency violations.

Each node has a stable ID, scope, status (`complete`, `pending`, or `invalid`), and localized-message key or machine-readable reason. Parent and global `completed/total` summaries are derived from leaf nodes. Background and Connections may appear as non-blocking recommendations but never add required pending leaves.

Assessment uses the ledger entry's level, not the character's final Level, when validating card eligibility. A Level 6 Domain Card in a Level 3 slot is invalid even on a Level 10 character. Multiclass Domain limits use half the acquisition level rounded up.

Rules-invalid selections remain structurally valid. If a player changes an earlier Class or Domain, the evaluator reports affected later selections and the record preserves them until the player explicitly replaces or removes them.

### 5. Separate structural validation, assessment, projection, and action readiness

The data flow will be:

```text
raw JSON
   │
   ▼
structural validation ── rejects malformed/version/reference corruption
   │
   ├──► build assessment ── pending and invalid rule choices
   │
   └──► partial projection ── authoritative values available to the Sheet
                                  │
                                  └──► per-operation readiness
```

Structural validation accepts `null` creation/progression selections and known-but-incompatible choices. It rejects malformed shapes, unsupported schema versions, duplicate IDs, dangling internal references, unknown canonical definitions, invalid mutable card state, and out-of-range persisted marks.

The projected sheet model distinguishes an unavailable value from the numeric value zero. Derived operations consume only the fields they require and return a recoverable missing-context reason when those fields are unavailable. The UI never substitutes a default Class, Trait, Spellcast trait, Equipment profile, or statistic to make an action work.

A single global `isComplete` gate was considered, but rejected because it would block valid sections and contradict the requirement that the Sheet remain useful during creation.

### 6. Derive Spellcast choices from Foundation Cards

The record stores acquired Foundation Card instances. The projection resolves zero, one, or multiple available Spellcast trait sources from those cards:

- a non-spellcasting character has no source;
- a single-class spellcaster has the Foundation's declared source;
- a multiclass character may choose among the declared sources for each Spellcast Roll.

No global selected Spellcast trait is persisted. Existing player-favorable highest-Spellcast handling for reviewed non-roll expressions remains a runtime rule and is not generalized.

### 7. Keep portable JSON canonical and locale-independent

Serialization will include only schema data, IDs, player-authored text, selections, and mutable state. It excludes localized names, official rules text, derived statistics, assessment results, completion counters, and rendered UI state.

Parsing an exported record runs structural validation and returns either the canonical record or a recoverable typed error. Import/export controls are deferred, but pure serialization and parsing functions will be covered now so later browser UI has one contract.

### 8. Remove prototypes and keep one reference record

`PLAYER_CHARACTER_PREVIEW`, `PLAYER_CHARACTER_PREVIEW_RECORD`, preview-only Equipment maps, preview fallback messages, and production imports of those symbols will be deleted. The repository will expose one deliberately partial Level 6 `PLAYER_CHARACTER_REFERENCE_RECORD` built with `schemaVersion: 3`, explicit initial selections, ledger entries for Levels 2–6, and no persisted derived statistics. This reference demonstrates that an advanced character can retain pending choices while remaining usable on the Character Sheet.

The `/personaje` route may use that record only when no saved character exists. Invalid saved data will produce a recoverable state and preserve the raw payload; it will not silently replace the invalid record with the reference and later overwrite it.

Tests that need a resolved character will use focused factories under test support. Those factories are not product records and must declare the exact context relevant to each test instead of becoming another shared prototype snapshot.

### 9. Treat the schema transition as intentionally breaking

The old snapshot cannot reveal which Level granted a Trait, Experience, Proficiency increase, subclass upgrade, Multiclass choice, or Domain Card. An automatic migration would either invent history or retain unexplained derived totals.

The new validator will recognize old versions and return an unsupported-version error without overwriting their raw storage. The hard-coded prototype and its fallback data will be removed rather than migrated. This is acceptable before the Character Builder becomes the production source of character data.

## Risks / Trade-offs

- **[Large internal type change]** Many runtime and UI tests depend on `PLAYER_CHARACTER_PREVIEW` or complete `PlayerCharacterSheet` values. → Introduce small explicit test factories, migrate callers by responsibility, and keep the projection boundary centralized.
- **[Partial values reach mechanics]** A missing Trait or capacity could be mistaken for zero. → Use explicit unavailable results and typed readiness checks; never coerce `undefined`/`null` to zero.
- **[Assessment logic duplicates future Builder UI]** Completion rules could drift if components count fields themselves. → Make the evaluator the only source of requirement nodes and counts; UI renders its output.
- **[Changing an early choice invalidates many later choices]** Automatically clearing them would destroy player work. → Preserve them and return dependency-linked invalid nodes with explicit correction actions.
- **[Old localStorage data cannot be completed faithfully]** Rejecting it is disruptive. → Preserve raw data, provide a typed recoverable error, and avoid any automatic write until a later explicit migration/import decision.
- **[Equipment references are not yet canonical enough]** A rich complete reference character would reintroduce preview-only definitions. → Permit empty Equipment selections in the reference record and defer stable Equipment IDs to `character-creation-reference-data`.
- **[Scope expands into the final Builder]** The ledger invites UI work. → Limit this change to state, assessment, projection resilience, serialization, reference replacement, and minimum Sheet unavailable states.

## Migration Plan

1. Add the new record, selection, progression, assessment, and projection contracts beside the current code.
2. Add structural validation and canonical JSON round-trip tests for complete, partial, rules-invalid, malformed, and unsupported records.
3. Introduce the one reference record and focused test factories.
4. Adapt storage and the Character Sheet boundary to the new record and partial projection.
5. Migrate card, Beastform, Companion, Equipment, and resource tests away from preview exports.
6. Delete the old record version, derived preview snapshot, preview Equipment map, preview fallback behavior, and their migrations.
7. Update backlog documentation and validate the complete suite.

Rollback consists of reverting the change before any new-schema records are treated as production data. Old raw records are never overwritten during failed validation, so rollback does not require a data rewrite.

## Open Questions

No blocking questions remain for this foundation. Stable Equipment definition IDs, official class recommendations, Mixed Ancestry composition, Multiclass authoring UI, and the final Builder flow are intentionally owned by the subsequent changes named in the proposal.

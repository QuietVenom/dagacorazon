## Why

`PlayerCharacterRecord` is already the correct shared boundary for the Character Builder and Character Sheet, but its current snapshot shape requires a complete character, persists derived statistics, and cannot explain which choices belong to each level. We need a partial, versioned record with a per-level progression ledger so a player can create or advance a character in any order, open the sheet at any time, and derive pending or invalid choices without fabricated completion flags.

## What Changes

- **BREAKING** Evolve `PlayerCharacterRecord` to canonical `schemaVersion: 3`, which stores player selections, canonical references, progression provenance, and mutable runtime state instead of requiring a completed identity and persisted derived `baseStats`.
- Add a level-by-level progression ledger from Level 2 through the character's current Level. Each entry represents the current Tier achievement inputs, two Advancement slots, their structured subchoices, and the normal Domain Card acquisition for that exact level.
- Derive requirement trees, per-level completion counts, total pending counts, invalid selections, available Spellcast traits, statistics, Tier, and action readiness from the record. Do not persist `complete`, `incomplete`, checklist booleans, or completion counters.
- Separate structural JSON validation from build assessment: a record with empty or rules-invalid choices remains loadable and correctable, while malformed JSON, unsupported versions, and unknown canonical references remain recoverable errors.
- Preserve later selections when an earlier correction makes them invalid; report the dependency problem instead of deleting or silently replacing player choices.
- Allow the Character Sheet to project every structurally valid partial record, display only authoritative resolved values, and disable mechanics that lack required context without blocking access to the sheet.
- Persist Foundation Card selections and derive the available Spellcast traits from them. Do not persist one global authoritative Spellcast trait.
- Define a portable JSON import/export round trip for the canonical record without localized rules text, derived totals, or UI-only state.
- Remove `PLAYER_CHARACTER_PREVIEW`, the Level 8 `PLAYER_CHARACTER_PREVIEW_RECORD`, preview-only Equipment definitions, preview fallback copy, and other product prototype data. Replace them with one deliberately partial Level 6 canonical reference record built through the new architecture; use focused factories for isolated tests rather than another parallel prototype.
- Update the character-creation backlog documentation to replace the obsolete global Spellcast selection TODO and make the canonical-state foundation explicit. Builder screens, structured class/equipment recommendations, Mixed Ancestry, and the complete Multiclass authoring flow remain later changes.

## Capabilities

### New Capabilities

- `player-character-canonical-state`: Defines the partial versioned character JSON, initial selections, per-level progression ledger, derived assessment and statistics boundary, canonical reference record, and import/export behavior shared by Builder and Sheet.

### Modified Capabilities

- `character-card-persistence`: Changes character persistence and hydration from a complete snapshot with preview fallback to a structurally validated partial canonical record with recoverable version/reference errors.
- `character-card-sheet-ui`: Requires the Character Sheet to remain accessible for partial characters, distinguish unavailable from zero-valued data, and expose recoverable missing-context reasons without fabricating selections or statistics.

## Impact

- Affects `lib/player-character-record.ts`, `lib/player-character.ts`, character storage, the character-state container, the `/personaje` route, derived-stat/runtime adapters, and their tests.
- Removes the current preview exports and all production/test coupling to the hard-coded Level 8 character.
- Introduces a breaking character-record schema version. Previous records without acquisition history cannot be treated as completed builds by inventing progression; unsupported raw data must remain recoverable and must not be overwritten.
- Adds no external dependency and does not implement the final Character Builder UI, reference-data curation, Mixed Ancestry composition, or Multiclass selection screens.

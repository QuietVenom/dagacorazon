## MODIFIED Requirements

### Requirement: Persist only canonical references and mutable state
The persisted character record SHALL store canonical definition and instance IDs, explicit initial and per-level acquisition selections, player-authored text, manual adjustments, and character-owned mutable values. It SHALL NOT duplicate official names, rules text, mechanics, localized labels, assessment output, completion counters, derived statistics, derived modifiers, or a global selected Spellcast trait.

#### Scenario: Save a partial character with cards
- **WHEN** a structurally valid partial character with owned cards is saved
- **THEN** each card record contains its instance ID, `definitionId`, location, and mutable state while creation and progression slots reference the applicable instance IDs

### Requirement: Hydration resolves official definitions
Loading a persisted character SHALL resolve every present canonical definition and localized content from the current catalogs, derive available values and mechanics, and preserve empty selections as unavailable context. Hydration SHALL NOT require a mechanically complete build and SHALL NOT fabricate missing definitions or choices.

#### Scenario: Language changes after save
- **WHEN** a character saved while using English is opened in Spanish or Brazilian Portuguese
- **THEN** the same canonical selections and mutable state are retained while visible resolved content uses the selected locale or English fallback

#### Scenario: Optional selection is empty
- **WHEN** a structurally valid record has not selected its Class or Equipment
- **THEN** hydration succeeds with those projected sections unavailable and retains access to the record

#### Scenario: Definition cannot be resolved
- **WHEN** a persisted non-empty selection or instance references a definition absent from the current catalog
- **THEN** loading reports the invalid reference and does not silently fabricate, delete, or duplicate a definition

### Requirement: Persisted records are versioned
The persisted character record SHALL include an internal schema version. The current canonical version SHALL reject unsupported snapshot versions with a recoverable error because their missing progression provenance cannot be inferred without inventing player choices. Failed validation SHALL preserve the raw stored data and SHALL NOT replace or overwrite it with the reference character.

#### Scenario: Previous snapshot version is loaded
- **WHEN** the application loads a previous complete-snapshot record that has no per-level acquisition ledger
- **THEN** it reports an unsupported-version recovery error, preserves the raw data, and performs no automatic save

#### Scenario: Unsupported future version is loaded
- **WHEN** the application loads a record with an unknown future schema version
- **THEN** it reports a recoverable version error without overwriting the saved data

## ADDED Requirements

### Requirement: Storage distinguishes no data from invalid data
The character repository SHALL use the canonical reference record only when storage has no saved character records. Invalid JSON, unsupported versions, and structurally invalid records SHALL remain recoverable error states and SHALL NOT be converted into the reference record for subsequent writes.

#### Scenario: Storage is empty
- **WHEN** the repository reads an absent or valid empty character collection
- **THEN** the application may present the single canonical reference record without reporting recovery

#### Scenario: Storage contains invalid data
- **WHEN** the repository cannot structurally validate the stored payload
- **THEN** it preserves the raw payload, reports the typed error, and does not expose the reference record as a replacement saved character

### Requirement: Persistence exposes canonical JSON round trips
Persistence SHALL provide one locale-independent parse and serialize contract for individual canonical character records. Parsing SHALL run structural validation, serialization SHALL emit only canonical record data, and neither operation SHALL append assessment or resolved-sheet output.

#### Scenario: Export and import a character record
- **WHEN** a canonical record is serialized and the resulting JSON is parsed
- **THEN** the imported record preserves its selections and mutable state and derives fresh official content and assessment

## REMOVED Requirements

### Requirement: Companion persistence migration is recoverable
**Reason**: The previous snapshot schema and its one-step Companion migration do not contain the per-level provenance required by the new canonical record and cannot be upgraded without inventing progression or unexplained totals.

**Migration**: Preserve unsupported raw records without overwriting them. New records use the current canonical schema and include Companion state only when their canonical Beastbound selections make it applicable.

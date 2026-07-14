## ADDED Requirements

### Requirement: Ranger Companion state round-trips by canonical references
The persisted character record SHALL store an optional Ranger Companion record containing player-authored identity and attack description, canonical Experience and Training selections, marked Stress, availability, uses, and other mutable player-owned values. It SHALL NOT store official Training rules text, duplicated base statistics, derived capacity, derived Evasion, derived attack values, or external target state.

#### Scenario: Save and reload a trained companion
- **WHEN** a Beastbound character with a trained, stressed Companion is saved and reloaded
- **THEN** canonical selections and mutable marks survive while official definitions and all derived totals resolve again from the current catalog

### Requirement: Companion persistence migration is recoverable
The character record schema SHALL migrate the previous supported record version to the Companion-capable version with no Companion by default. An invalid or unsupported Companion payload SHALL produce a recoverable validation error and SHALL NOT overwrite the saved raw record.

#### Scenario: Load a previous character record
- **WHEN** a valid previous-version character record is loaded
- **THEN** it migrates to the current version with no Companion and preserves cards, Equipment, resources, and unrelated character state


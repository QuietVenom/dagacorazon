## ADDED Requirements

### Requirement: Repository addresses records by canonical character ID
The character repository SHALL retrieve, create, replace, and save records by their UUIDv7 character ID. A character-specific read SHALL return the exact matching record or an explicit missing-record result and SHALL NOT silently select the first record or substitute the reference character.

#### Scenario: Requested character is absent
- **WHEN** storage is valid but contains no record matching the requested UUIDv7
- **THEN** the repository reports that character as missing and leaves all stored records unchanged

## MODIFIED Requirements

### Requirement: Persisted records are versioned
The persisted character record SHALL include an internal schema version. The current canonical version SHALL be version 4. A structurally valid version-3 canonical record that contains progression provenance SHALL migrate losslessly by receiving `createdBy: null`, retaining an existing UUIDv7 ID or receiving a new UUIDv7 ID, and then passing version-4 structural validation. Migration of a stored collection SHALL commit atomically only when every record is valid or successfully migrated. Earlier snapshots without progression provenance, malformed records, and unsupported future versions SHALL remain recoverable errors whose raw data is preserved and not overwritten.

#### Scenario: Version-3 canonical record is loaded
- **WHEN** storage contains a structurally valid schema-version-3 record with its creation and progression ledger
- **THEN** the repository exposes and atomically persists an equivalent version-4 record with a UUIDv7 ID and `createdBy: null`

#### Scenario: Legacy snapshot has no progression ledger
- **WHEN** the application loads an earlier complete-snapshot record whose progression provenance cannot be inferred
- **THEN** it reports an unsupported-version recovery error, preserves the raw data, and performs no automatic save

#### Scenario: One record prevents collection migration
- **WHEN** a stored collection contains one migratable version-3 record and one malformed record
- **THEN** no record is rewritten and the original collection remains available for recovery

#### Scenario: Unsupported future version is loaded
- **WHEN** the application loads a record with an unknown future schema version
- **THEN** it reports a recoverable version error without overwriting the saved data

### Requirement: Persistence exposes canonical JSON round trips
Persistence SHALL provide one locale-independent parse and serialize contract for individual canonical character records. Parsing SHALL run supported migration followed by current structural validation, serialization SHALL emit only canonical record data, and neither operation SHALL append assessment or resolved-sheet output. The UUIDv7 character ID and nullable `createdBy` UUID SHALL survive export and import unchanged.

#### Scenario: Export and import a character record
- **WHEN** a version-4 canonical record is serialized and the resulting JSON is parsed
- **THEN** the imported record preserves its ID, `createdBy`, selections, and mutable state and derives fresh official content and assessment


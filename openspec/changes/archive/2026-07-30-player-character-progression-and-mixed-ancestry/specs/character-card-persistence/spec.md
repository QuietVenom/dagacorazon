## MODIFIED Requirements

### Requirement: Persist only canonical references and mutable state
The persisted character record SHALL store canonical definition, feature, and instance IDs, explicit initial and per-level acquisition selections, composed Mixed Ancestry source provenance, player-authored text, manual adjustments, and character-owned mutable values. It SHALL NOT duplicate official names, rules text, mechanics, localized labels, assessment output, completion counters, derived statistics, derived modifiers, or a global selected Spellcast trait.

#### Scenario: Save a partial character with cards
- **WHEN** a structurally valid partial character with owned cards is saved
- **THEN** each ordinary card record contains its instance ID, `definitionId`, location, and mutable state while creation and progression slots reference the applicable instance IDs

#### Scenario: Save a Mixed Ancestry
- **WHEN** a character owns a composed ancestry instance
- **THEN** persistence stores the selected source definition and positioned feature IDs, player-authored identity, and mutable state without copying either source definition

### Requirement: Persisted records are versioned
The persisted character record SHALL include an internal schema version. The current canonical version SHALL be version 5. A structurally valid version-4 canonical record SHALL migrate losslessly by preserving its UUIDv7 ID, nullable `createdBy`, progression provenance, ownership, placement, and mutable state. An ordinary ancestry instance SHALL retain its identity. A structurally valid deferred version-4 Mixed Ancestry choice SHALL migrate to one composed always-active version-5 instance by resolving the canonical top and bottom feature IDs. Migration of a stored collection SHALL commit atomically only when every record is valid or successfully migrated. Earlier snapshots without progression provenance, malformed compositions, malformed records, and unsupported future versions SHALL remain recoverable errors whose raw data is preserved and not overwritten.

#### Scenario: Version-4 ordinary record is loaded
- **WHEN** storage contains a structurally valid schema-version-4 record with a single Ancestry
- **THEN** the repository exposes and atomically persists an equivalent version-5 record without changing its character or card instance IDs

#### Scenario: Version-4 Mixed Ancestry is loaded
- **WHEN** a structurally valid version-4 record contains different canonical top and bottom ancestry definition references
- **THEN** migration resolves their positioned feature IDs and creates one version-5 composed always-active instance

#### Scenario: Legacy snapshot has no progression ledger
- **WHEN** the application loads an earlier complete-snapshot record whose progression provenance cannot be inferred
- **THEN** it reports an unsupported-version recovery error, preserves the raw data, and performs no automatic save

#### Scenario: One record prevents collection migration
- **WHEN** a stored collection contains one migratable version-4 record and one malformed record
- **THEN** no record is rewritten and the original collection remains available for recovery

#### Scenario: Unsupported future version is loaded
- **WHEN** the application loads a record with an unknown future schema version
- **THEN** it reports a recoverable version error without overwriting the saved data

### Requirement: Persistence exposes canonical JSON round trips
Persistence SHALL provide one locale-independent parse and serialize contract for individual canonical character records. Parsing SHALL run supported migration followed by current structural validation, serialization SHALL emit only canonical record data, and neither operation SHALL append assessment or resolved-sheet output. The UUIDv7 character ID, nullable `createdBy` UUID, freely edited progression selections, composed ancestry provenance, player-authored identity, and mutable state SHALL survive export and import unchanged.

#### Scenario: Export and import a character record
- **WHEN** a version-5 canonical record is serialized and the resulting JSON is parsed
- **THEN** the imported record preserves its ID, `createdBy`, selections, composition, and mutable state and derives fresh official content and assessment

#### Scenario: Round-trip a downstream conflict
- **WHEN** a structurally valid version-5 record contains a progression choice made ineligible by a corrected earlier dependency
- **THEN** export and import preserve the exact choice and its acquisition Level while assessment derives the conflict again

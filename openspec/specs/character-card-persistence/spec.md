# Character Card Persistence

## Purpose

Define the canonical, versioned persistence and hydration boundary for character cards and mutable card state.
## Requirements
### Requirement: Persist only canonical references and mutable state
The persisted character record SHALL store canonical definition, feature, and instance IDs, explicit initial and per-level acquisition selections, composed Mixed Ancestry source provenance, player-authored text, manual adjustments, and character-owned mutable values. It SHALL NOT duplicate official names, rules text, mechanics, localized labels, assessment output, completion counters, derived statistics, derived modifiers, or a global selected Spellcast trait.

#### Scenario: Save a partial character with cards
- **WHEN** a structurally valid partial character with owned cards is saved
- **THEN** each ordinary card record contains its instance ID, `definitionId`, location, and mutable state while creation and progression slots reference the applicable instance IDs

#### Scenario: Save a Mixed Ancestry
- **WHEN** a character owns a composed ancestry instance
- **THEN** persistence stores the selected source definition and positioned feature IDs, player-authored identity, and mutable state without copying either source definition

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

### Requirement: Card state round-trips without loss
Usage counts, tokens, counters, toggles, modes, selected values, step dice, dice pools, stored results, and canonical auxiliary-definition selections present in a card instance SHALL survive a save and load round-trip, including states newly declared by curated Specialization features and player-corrected stored results. Hydration SHALL validate referenced auxiliary definitions and SHALL derive their official statistics and text from the current catalog rather than persisted copies. No record version change SHALL be required for Specialization state.

#### Scenario: Save and reload mutable card state
- **WHEN** a character card has non-default mutable state and the character is reloaded
- **THEN** the hydrated card instance contains the same validated mutable state

#### Scenario: Reload an active Hybrid Beastform
- **WHEN** a Druid with a valid Hybrid form, source forms, advantages, and features is saved and reloaded
- **THEN** the canonical selection survives and its resolved statistics are derived again from the Beastform catalog

#### Scenario: Reload corrected Prayer Dice and Specialization uses
- **WHEN** a character with player-corrected stored Prayer Dice and a consumed once-per-session Specialization use is saved and reloaded
- **THEN** the corrected values and use counts hydrate unchanged under the existing record version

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

### Requirement: Ranger Companion state round-trips by canonical references
The persisted character record SHALL store an optional Ranger Companion record containing player-authored identity and attack description, canonical Experience and Training selections, marked Stress, availability, uses, and other mutable player-owned values. It SHALL NOT store official Training rules text, duplicated base statistics, derived capacity, derived Evasion, derived attack values, or external target state.

#### Scenario: Save and reload a trained companion
- **WHEN** a Beastbound character with a trained, stressed Companion is saved and reloaded
- **THEN** canonical selections and mutable marks survive while official definitions and all derived totals resolve again from the current catalog

### Requirement: Storage distinguishes no data from invalid data
The character repository SHALL use the canonical reference record only when storage has no saved character records. A stored payload that is not valid JSON or is not a collection SHALL remain a recoverable error state for the whole collection and SHALL NOT be converted into the reference record for subsequent writes. Within a readable collection, each stored character SHALL be migrated and structurally validated on its own: a character that fails SHALL be reported as damaged with its typed error and path, and SHALL NOT prevent the other characters from being read, opened or saved. The raw value of a damaged character SHALL be preserved exactly, in its original position, through every later write, and SHALL NOT be migrated, rewritten or removed except by an explicit player delete.

#### Scenario: Storage is empty
- **WHEN** the repository reads an absent or valid empty character collection
- **THEN** the application may present the single canonical reference record without reporting recovery

#### Scenario: Storage contains invalid data
- **WHEN** the stored payload is not valid JSON or is not a collection
- **THEN** the repository preserves the raw payload, reports the typed error, and does not expose the reference record as a replacement saved character

#### Scenario: One stored character is damaged
- **WHEN** a collection of three characters contains one that fails structural validation
- **THEN** the repository returns the two valid characters and one damaged entry carrying its typed error, path and any readable name

#### Scenario: Save beside a damaged character
- **WHEN** the player saves a valid character while another stored entry is damaged
- **THEN** the save succeeds and the damaged entry's raw value is stored unchanged in its original position

### Requirement: Persistence exposes canonical JSON round trips
Persistence SHALL provide one locale-independent parse and serialize contract for individual canonical character records. Parsing SHALL run supported migration followed by current structural validation, serialization SHALL emit only canonical record data, and neither operation SHALL append assessment or resolved-sheet output. The UUIDv7 character ID, nullable `createdBy` UUID, freely edited progression selections, composed ancestry provenance, player-authored identity, and mutable state SHALL survive export and import unchanged.

#### Scenario: Export and import a character record
- **WHEN** a version-5 canonical record is serialized and the resulting JSON is parsed
- **THEN** the imported record preserves its ID, `createdBy`, selections, composition, and mutable state and derives fresh official content and assessment

#### Scenario: Round-trip a downstream conflict
- **WHEN** a structurally valid version-5 record contains a progression choice made ineligible by a corrected earlier dependency
- **THEN** export and import preserve the exact choice and its acquisition Level while assessment derives the conflict again

### Requirement: Repository addresses records by canonical character ID
The character repository SHALL retrieve, create, replace, and save records by their UUIDv7 character ID. A character-specific read SHALL return the exact matching record or an explicit missing-record result and SHALL NOT silently select the first record or substitute the reference character.

#### Scenario: Requested character is absent
- **WHEN** storage is valid but contains no record matching the requested UUIDv7
- **THEN** the repository reports that character as missing and leaves all stored records unchanged

### Requirement: Repository deletes records only on explicit request
The character repository SHALL remove a valid character by its UUIDv7 ID and a damaged entry by its stored position, and SHALL leave every other entry unchanged. No read, migration or save SHALL remove an entry.

#### Scenario: Delete one character
- **WHEN** the player confirms deleting one of three stored characters
- **THEN** storage holds the other two unchanged and the deleted ID reports as missing


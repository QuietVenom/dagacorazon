## MODIFIED Requirements

### Requirement: Canonical record accepts partial character creation
The system SHALL persist canonical `schemaVersion: 4` `PlayerCharacterRecord` values whose `id` is a UUIDv7, whose non-null `createdBy` is a valid user UUID, and whose initial mechanical choices are explicit nullable selections. `createdBy` SHALL be `null` while no authenticated owner exists and SHALL NOT be editable as character content. Class, Foundation Subclass, Ancestry, Community, all six initial Traits, starting Equipment, two initial Experiences, and two initial Level 1 Domain Cards SHALL be allowed to remain empty without making the record structurally invalid. Background and Connections SHALL remain editable narrative fields and SHALL NOT be required for mechanical completion.

#### Scenario: Save a character before choosing a Class
- **WHEN** a version-4 record has a UUIDv7 ID, nullable ownership metadata, valid Level and identity sections, and empty Class, Foundation, Heritage, Trait, Equipment, Experience, and Domain Card selections
- **THEN** structural validation succeeds and mechanical assessment reports the applicable missing choices

#### Scenario: Background remains empty
- **WHEN** every required mechanical creation choice is valid but Background and Connections are empty
- **THEN** mechanical assessment does not count either narrative field as pending

#### Scenario: Local character has no authenticated owner
- **WHEN** a character is created before login and its `createdBy` value is `null`
- **THEN** structural validation succeeds without fabricating a user identifier

#### Scenario: Ownership metadata is malformed
- **WHEN** a record has a valid UUIDv7 character ID but a non-null `createdBy` value that is not a UUID
- **THEN** structural validation returns a recoverable invalid-record error

### Requirement: Initial creation rules are derived from canonical selections
The system SHALL assess initial creation against the canonical creation reference data without persisting resolved totals. A legal initial Trait assignment SHALL contain exactly `+2, +1, +1, +0, +0, -1`; a character SHALL have two initial Experiences at `+2`, two distinct Level 1 Domain Cards from the selected primary Class Domains, and valid Tier 1 starting Equipment. A legal weapon selection SHALL contain either one eligible two-handed primary weapon and no secondary weapon or one eligible one-handed primary and one eligible one-handed secondary. The character SHALL also select one Tier 1 Armor, one allowed starting potion, and one Class Item option belonging to the primary Class. The selected Class SHALL supply its canonical Domains, starting Evasion, starting Hit Point capacity, Class Features, and Hope Feature. A newly initialized character SHALL start with 6 Stress slots, 2 Hope, and Proficiency 1. Class-specific suggested Traits and Equipment SHALL be optional presets rather than legality rules.

#### Scenario: Trait assignment has the wrong distribution
- **WHEN** all six Traits are present but their values do not form the required initial multiset
- **THEN** the record remains loadable and initial-creation assessment marks the Trait assignment invalid

#### Scenario: Advanced character still uses starting Equipment
- **WHEN** a character is created directly at Level 6 and selects initial Equipment
- **THEN** that creation selection is assessed against Tier 1 Equipment while later Equipment acquisition remains outside level progression

#### Scenario: Class has not been selected
- **WHEN** a partial character has no primary Class
- **THEN** universal starting values remain derivable while Class Domains, Evasion, Hit Point capacity, Class Features, Hope Feature, and Class Item eligibility remain unavailable

#### Scenario: Two-handed primary omits secondary
- **WHEN** an eligible Tier 1 two-handed primary, Tier 1 Armor, starting potion, and matching Class Item are selected with no secondary weapon
- **THEN** initial Equipment assessment treats the weapon selection as complete

### Requirement: One canonical reference record replaces prototypes
The application SHALL contain one deliberately partial Level 6 canonical reference `PlayerCharacterRecord` expressed only through `schemaVersion: 4`, a UUIDv7 character ID, `createdBy: null`, explicit creation selections, ledger entries for Levels 2–6, canonical instances, and mutable state. Production code SHALL NOT expose or depend on a parallel derived preview character, a Level 8 preview record, preview-only Equipment definitions, or preview fallback behavior. Tests MAY use focused builders that declare only their required context and SHALL NOT introduce another shared product prototype snapshot.

#### Scenario: Open the Character entry with no saved characters
- **WHEN** storage contains no character records
- **THEN** the application may route to the single current-schema reference record and all displayed values are projected from its canonical selections

#### Scenario: Search for obsolete preview exports
- **WHEN** the repository is checked after migration
- **THEN** no production or test module imports `PLAYER_CHARACTER_PREVIEW`, `PLAYER_CHARACTER_PREVIEW_RECORD`, or `PLAYER_CHARACTER_PREVIEW_EQUIPMENT`

### Requirement: Canonical records round-trip as portable JSON
The system SHALL serialize and parse the canonical character record without localized official text, duplicated definitions, derived values, assessment output, completion counters, or UI-only state. A successful parse/serialize/parse round trip SHALL preserve the UUIDv7 character ID, nullable `createdBy` UUID, canonical selections, and mutable state without shared object references.

#### Scenario: Round-trip a partial advanced character
- **WHEN** a structurally valid Level 6 record with UUIDv7 identity metadata and completed and empty ledger slots is serialized and parsed
- **THEN** its ID, `createdBy`, Level, nullable slots, canonical references, card states, resource marks, and player-authored text are preserved exactly


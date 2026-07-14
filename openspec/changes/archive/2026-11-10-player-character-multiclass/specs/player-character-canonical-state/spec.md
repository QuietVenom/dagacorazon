## ADDED Requirements

### Requirement: Version 5 progression migrates to source-Tier provenance
The canonical parser SHALL migrate a structurally valid version-5 record to version 6 by assigning every existing Advancement the source Tier containing its ledger Level. Migration SHALL preserve Level, slot, canonical references, partial Multiclass subchoices, card instance IDs, player-authored content, and mutable state. It SHALL NOT guess that an existing selection consumed an older unmarked Tier option or persist derived crossings, ranks, or completion.

#### Scenario: Migrate a Level 8 Proficiency selection
- **WHEN** a version-5 record contains Proficiency in a Level 8 Advancement slot
- **THEN** migration produces a version-6 Proficiency selection with `sourceTier: 4` and leaves the Tier 3 Proficiency option unmarked

#### Scenario: Migrate partial Multiclass
- **WHEN** a version-5 Multiclass selection contains a secondary Class and Domain but no Foundation
- **THEN** migration preserves those subchoices, assigns the ledger Level's Tier as `sourceTier`, and assessment continues to report the Foundation as pending

## MODIFIED Requirements

### Requirement: Canonical record accepts partial character creation
The system SHALL persist canonical `schemaVersion: 6` `PlayerCharacterRecord` values whose `id` is a UUIDv7, whose non-null `createdBy` is a valid user UUID, and whose initial mechanical choices are explicit nullable selections. `createdBy` SHALL be `null` while no authenticated owner exists and SHALL NOT be editable as character content. Class, Foundation Subclass, single or Mixed Ancestry, Community, all six initial Traits, starting Equipment, two initial Experiences, and two initial Level 1 Domain Cards SHALL be allowed to remain empty without making the record structurally invalid. A Mixed Ancestry choice SHALL reference one composed owned instance and MAY retain an empty player-authored name. Background and Connections SHALL remain editable narrative fields and SHALL NOT be required for mechanical completion.

#### Scenario: Save a character before choosing a Class
- **WHEN** a version-6 record has a UUIDv7 ID, nullable ownership metadata, valid Level and identity sections, and empty Class, Foundation, Heritage, Trait, Equipment, Experience, and Domain Card selections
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

#### Scenario: Mixed Ancestry name is empty
- **WHEN** a record references a structurally valid composed ancestry with an empty player-authored name
- **THEN** structural validation succeeds and presentation can derive a localized fallback

### Requirement: Canonical record has one progression ledger entry per attained level
For every Level from 2 through the character's current Level, the record SHALL contain exactly one ascending progression entry for that Level. Each entry SHALL represent the applicable Tier-achievement input, structured Advancement selections with a combined derived slot cost no greater than two, and the normal Domain Card acquisition for that exact Level. Every non-null Advancement SHALL store the source Tier whose printed option it consumes separately from the ledger Level where it was acquired. The ledger SHALL store current selections and their acquisition provenance, SHALL NOT store a history of prior edits, crossed-out flags, branch ranks, covered-slot flags, or completion, and SHALL allow every slot and source Tier to be replaced or cleared after completion.

#### Scenario: Create a character directly at Level 6
- **WHEN** the player sets a new character's Level to 6
- **THEN** the canonical ledger contains entries for Levels 2, 3, 4, 5, and 6 with empty selection fields available for later completion

#### Scenario: Multiclass consumes two Advancement slots
- **WHEN** a Level 5 entry contains one structurally valid Multiclass Advancement sourced from Tier 3
- **THEN** its derived slot cost is two and the entry does not require a duplicated second Multiclass object or covered-slot flag

#### Scenario: Later Level consumes an earlier Tier mark
- **WHEN** a Level 8 entry contains Proficiency with `sourceTier: 3`
- **THEN** the ledger preserves both the Level 8 acquisition location and the Tier 3 option provenance

#### Scenario: Replace a completed slot
- **WHEN** a completed Level 3 Advancement is replaced with another structurally valid selection
- **THEN** the Level 3 entry contains the replacement and no completion or historical flag is stored

### Requirement: Progression derives tier achievements and automatic level effects
Every ledger Level SHALL require exactly two Advancement points and one normal Domain Card acquisition. Levels 2, 5, and 8 SHALL additionally require one new Experience at `+2`; reaching each of those Levels SHALL automatically contribute one Proficiency increase without persisting a completion flag. Trait advancement marks SHALL be derived for their source Tier and treated as cleared at Levels 5 and 8. Every Advancement SHALL derive its one- or two-point cost, legal source Tiers, remaining source-Tier marks, once-per-character rule, and mutual exclusion from canonical reference data. Valid Experience Advancements SHALL add `+1` to two distinct selected Experiences. Tier, the cumulative `+1` damage-threshold increase per Level after Level 1, capacities, Traits, Evasion, Proficiency, Subclass branches, and all automatic achievement effects SHALL derive from the character's current Level and ledger selections.

#### Scenario: Level 5 tier Experience is still pending
- **WHEN** a Level 5 character has no Experience assigned to the Level 5 tier-achievement slot
- **THEN** assessment reports the Experience requirement as pending while the automatic Level 5 Proficiency increase remains derived

#### Scenario: Trait marks reset at a Tier boundary
- **WHEN** a Trait was increased using a Tier 2 option and is selected again for a valid Tier 3 Trait Advancement at Level 5
- **THEN** assessment treats the earlier Tier's Trait mark as cleared and evaluates the Tier 3 selection independently

#### Scenario: Experience Advancement projects its bonus
- **WHEN** a valid Advancement selects two distinct existing Experiences
- **THEN** each selected Experience receives one derived `+1` increase without changing its persisted base modifier

#### Scenario: One-point Level remains incomplete
- **WHEN** a Level contains one legal one-point Advancement and no second Advancement
- **THEN** the selection remains saved and correctable while that Level reports one Advancement point pending

#### Scenario: Two-point option fills the Level
- **WHEN** a legal Proficiency or Multiclass Advancement is present
- **THEN** it consumes the exact two-point budget and the Level accepts no additional Advancement

### Requirement: One canonical reference record replaces prototypes
The application SHALL contain one deliberately partial Level 6 canonical reference `PlayerCharacterRecord` expressed only through `schemaVersion: 6`, a UUIDv7 character ID, `createdBy: null`, explicit creation selections, source-Tier Advancement provenance, ledger entries for Levels 2–6, canonical instances, and mutable state. Production code SHALL NOT expose or depend on a parallel derived preview character, a Level 8 preview record, preview-only Equipment definitions, or preview fallback behavior. Tests MAY use focused builders that declare only their required context and SHALL NOT introduce another shared product prototype snapshot.

#### Scenario: Open the Character entry with no saved characters
- **WHEN** storage contains no character records
- **THEN** the application may route to the single current-schema reference record and all displayed values are projected from its canonical selections

#### Scenario: Search for obsolete preview exports
- **WHEN** the repository is checked after migration
- **THEN** no production or test module imports `PLAYER_CHARACTER_PREVIEW`, `PLAYER_CHARACTER_PREVIEW_RECORD`, or `PLAYER_CHARACTER_PREVIEW_EQUIPMENT`

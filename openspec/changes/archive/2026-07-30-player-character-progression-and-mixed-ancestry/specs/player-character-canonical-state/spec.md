## MODIFIED Requirements

### Requirement: Canonical record accepts partial character creation
The system SHALL persist canonical `schemaVersion: 5` `PlayerCharacterRecord` values whose `id` is a UUIDv7, whose non-null `createdBy` is a valid user UUID, and whose initial mechanical choices are explicit nullable selections. `createdBy` SHALL be `null` while no authenticated owner exists and SHALL NOT be editable as character content. Class, Foundation Subclass, single or Mixed Ancestry, Community, all six initial Traits, starting Equipment, two initial Experiences, and two initial Level 1 Domain Cards SHALL be allowed to remain empty without making the record structurally invalid. A Mixed Ancestry choice SHALL reference one composed owned instance and MAY retain an empty player-authored name. Background and Connections SHALL remain editable narrative fields and SHALL NOT be required for mechanical completion.

#### Scenario: Save a character before choosing a Class
- **WHEN** a version-5 record has a UUIDv7 ID, nullable ownership metadata, valid Level and identity sections, and empty Class, Foundation, Heritage, Trait, Equipment, Experience, and Domain Card selections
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
For every Level from 2 through the character's current Level, the record SHALL contain exactly one ascending progression entry for that Level. Each entry SHALL represent the applicable Tier-achievement input, structured Advancement selections with a combined derived slot cost no greater than two, and the normal Domain Card acquisition for that exact Level. The ledger SHALL store current selections and their acquisition provenance, SHALL NOT store a history of prior edits, and SHALL allow every slot to be replaced or cleared after completion.

#### Scenario: Create a character directly at Level 6
- **WHEN** the player sets a new character's Level to 6
- **THEN** the canonical ledger contains entries for Levels 2, 3, 4, 5, and 6 with empty selection fields available for later completion

#### Scenario: Multiclass consumes two Advancement slots
- **WHEN** a Level 5 entry contains one structurally valid Multiclass Advancement
- **THEN** its derived slot cost is two and the entry does not require a duplicated second Multiclass object

#### Scenario: Replace a completed slot
- **WHEN** a completed Level 3 Advancement is replaced with another structurally valid selection
- **THEN** the Level 3 entry contains the replacement and no completion or historical flag is stored

### Requirement: Progression derives tier achievements and automatic level effects
Every ledger Level SHALL require exactly two Advancement points and one normal Domain Card acquisition. Levels 2, 5, and 8 SHALL additionally require one new Experience at `+2`; reaching each of those Levels SHALL automatically contribute one Proficiency increase without persisting a completion flag. Trait advancement marks SHALL be derived within each Tier and treated as cleared at Levels 5 and 8. Every Advancement SHALL derive its one- or two-point cost, minimum Tier, per-Tier mark limit, once-per-character rule, and mutual exclusion from canonical reference data. Valid Experience Advancements SHALL add `+1` to two distinct selected Experiences. Tier, the cumulative `+1` damage-threshold increase per Level after Level 1, capacities, Traits, Evasion, Proficiency, Subclass sequence, and all automatic achievement effects SHALL derive from the character's current Level and ledger selections.

#### Scenario: Level 5 tier Experience is still pending
- **WHEN** a Level 5 character has no Experience assigned to the Level 5 tier-achievement slot
- **THEN** assessment reports the Experience requirement as pending while the automatic Level 5 Proficiency increase remains derived

#### Scenario: Trait marks reset at a Tier boundary
- **WHEN** a Trait was increased during Tier 2 and is selected again for a valid Trait advancement at Level 5
- **THEN** assessment treats the earlier Tier's mark as cleared and evaluates the new Tier 3 selection independently

#### Scenario: Experience Advancement projects its bonus
- **WHEN** a valid Advancement selects two distinct existing Experiences
- **THEN** each selected Experience receives one derived `+1` increase without changing its persisted base modifier

#### Scenario: One-point Level remains incomplete
- **WHEN** a Level contains one legal one-point Advancement and no second Advancement
- **THEN** the selection remains saved and correctable while that Level reports one Advancement point pending

#### Scenario: Two-point option fills the Level
- **WHEN** a legal Proficiency or Multiclass Advancement is present
- **THEN** it consumes the exact two-point budget and the Level accepts no additional Advancement

### Requirement: Progression assessment is bound to acquisition level
The system SHALL evaluate every Advancement and Domain Card using the ledger Level where that selection was acquired rather than the character's final Level. A normal Domain Card acquisition and an additional-Domain Advancement are rules-valid only when they use an eligible primary-Class Domain and a card at or below that ledger Level. After a valid Multiclass acquisition, either Domain Card opportunity MAY instead use the chosen Multiclass Domain and a card at or below half that ledger Level rounded up. Commands SHALL reject a direct acquisition outside those limits. A known selection that becomes invalid after changing an earlier dependency or arrives through recoverable persisted data SHALL remain assigned and correctable while assessment identifies the acquisition-level conflict.

#### Scenario: Level 6 card is assigned to Level 3
- **WHEN** a Level 10 character's Level 3 ledger entry references a Level 6 Domain Card
- **THEN** the record remains loadable, the card remains assigned, and assessment marks that Level 3 selection invalid

#### Scenario: Level 5 Multiclass Domain card exceeds its limit
- **WHEN** a Level 5 Multiclass acquisition references a Level 4 card from its selected Domain
- **THEN** assessment marks it invalid because the allowed card Level is at most 3

### Requirement: Rules-invalid builds remain correctable
Known canonical selections that become inconsistent because an earlier dependency was corrected, or that are loaded from recoverable canonical data, SHALL remain structurally valid and persisted. The player SHALL be able to replace or clear those selections without completing other sections first. New commands SHALL NOT confirm a choice that violates Class, Domain, Level, Tier, Advancement budget, per-Tier marks, Subclass sequence, Multiclass exclusivity, capacity, or Mixed Ancestry source distinctness. The system SHALL report preserved downstream conflicts through assessment and SHALL NOT silently delete, replace, move, or rewrite them.

#### Scenario: Change the primary Class after later Domain choices
- **WHEN** the player changes the primary Class and previously selected later Domain Cards no longer belong to an accessible Domain
- **THEN** those cards remain assigned to their ledger slots and assessment marks the affected choices invalid until the player corrects them

#### Scenario: Reject a directly illegal selection
- **WHEN** the player attempts to confirm a known card that is ineligible for its ledger slot
- **THEN** the command leaves the record unchanged and returns the applicable rule conflict

### Requirement: Spellcast sources derive from Foundation Cards
Projection SHALL derive available Spellcast trait sources from the character's acquired Foundation Card instances. It SHALL persist neither a global authoritative Spellcast trait, a preferred source, nor Foundation-order precedence. With one available source, a Spellcast Roll SHALL use it directly. With multiple sources, each Spellcast Roll SHALL transiently recommend the source whose resolved Trait value is highest and SHALL permit the player to choose another source before rolling. When the highest value is tied, the roll SHALL require an explicit source choice rather than silently preferring one Foundation. The confirmed roll SHALL preserve its selected Foundation and Trait provenance. Reviewed non-roll highest-Spellcast expressions SHALL continue to resolve the highest available value directly without invoking the per-roll selector.

#### Scenario: Multiclass Foundations declare different Traits
- **WHEN** two acquired Foundation Cards provide Spellcast Traits with resolved values `+1` and `+3`
- **THEN** both sources remain available, the `+3` source is recommended for that Spellcast Roll, and the player can select the `+1` source before rolling

#### Scenario: Highest Spellcast values are tied
- **WHEN** two available Spellcast sources have the same highest resolved value
- **THEN** neither Foundation is silently preferred and the player must select the source for that roll

#### Scenario: Character has no Spellcast Foundation
- **WHEN** no acquired Foundation Card declares a Spellcast trait
- **THEN** projection exposes no Spellcast source and does not invent Instinct or another Trait

### Requirement: One canonical reference record replaces prototypes
The application SHALL contain one deliberately partial Level 6 canonical reference `PlayerCharacterRecord` expressed only through `schemaVersion: 5`, a UUIDv7 character ID, `createdBy: null`, explicit creation selections, ledger entries for Levels 2–6, canonical instances, and mutable state. Production code SHALL NOT expose or depend on a parallel derived preview character, a Level 8 preview record, preview-only Equipment definitions, or preview fallback behavior. Tests MAY use focused builders that declare only their required context and SHALL NOT introduce another shared product prototype snapshot.

#### Scenario: Open the Character entry with no saved characters
- **WHEN** storage contains no character records
- **THEN** the application may route to the single current-schema reference record and all displayed values are projected from its canonical selections

#### Scenario: Search for obsolete preview exports
- **WHEN** the repository is checked after migration
- **THEN** no production or test module imports `PLAYER_CHARACTER_PREVIEW`, `PLAYER_CHARACTER_PREVIEW_RECORD`, or `PLAYER_CHARACTER_PREVIEW_EQUIPMENT`

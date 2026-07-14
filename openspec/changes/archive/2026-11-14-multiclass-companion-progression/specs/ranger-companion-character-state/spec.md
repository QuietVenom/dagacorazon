## ADDED Requirements

### Requirement: Companion progress counts from the Level at which it joined
A Companion SHALL progress only on level-ups after the Level at which it joined its owner. A Companion granted by a primary-Class Beastbound Foundation joins at Level 1. A Companion granted by a Beastbound Foundation taken through a Ranger Multiclass joins at the Level of that Multiclass Advancement. The joining Level SHALL be derived from the canonical record and SHALL NOT be stored. This is a project adjudication of a case the SRD leaves open.

#### Scenario: Multiclass Companion at the joining Level
- **WHEN** a Seraph takes a Ranger Multiclass with the Beastbound Foundation at Level 5 and is Level 5
- **THEN** the Companion has two starting Experiences, a training budget of zero, and no Companion step in Level Up for Levels 2 through 5

#### Scenario: Multiclass Companion at Level 10
- **WHEN** that Seraph reaches Level 10
- **THEN** the Companion has a base training budget of five, one for each of Levels 6 through 10, and may hold three Experiences, the third gained at Level 8

#### Scenario: Primary Ranger is unchanged
- **WHEN** a primary-Class Beastbound Ranger reaches Level 10
- **THEN** the Companion has a base training budget of nine and may hold five Experiences

#### Scenario: Only gained Experiences are listed
- **WHEN** the Level 10 Seraph's Companion is shown in the Builder or on the Character Sheet
- **THEN** exactly three Experience entries are offered and no unnamed placeholder appears for Levels 2 or 5

### Requirement: Progress that no longer fits is hidden, not deleted
When a change to the record lowers the Companion's allowance, the system SHALL keep the training and Experiences that fit, in order, and SHALL save the rest in the hidden progression store. Raising the Level SHALL restore hidden progress while room exists. Lowering the Level below the joining Level SHALL hide all training and all additional Experiences.

#### Scenario: Multiclass moved to a later Level
- **WHEN** a Level 10 character with five Companion trainings clears a Level 5 Beastbound Multiclass and takes it again at Level 8
- **THEN** the choice is accepted, two trainings remain active and three are saved hidden

#### Scenario: Lower below the joining Level and raise again
- **WHEN** the Level 10 Seraph is set to Level 4 and then back to Level 10
- **THEN** the Companion's five trainings and third Experience reappear unchanged

## MODIFIED Requirements

### Requirement: Companion Training selections are bounded and derived
The system SHALL validate one base Training selection for each character level gained after the Level at which the Companion joined, SHALL add one additional selection to the budget while the Beastbound Specialization card's Expert Training feature is active, and SHALL add two further selections while the Beastbound Mastery card's Advanced Training feature is active, each with source provenance. `Intelligent`, `Vicious`, `Resilient`, and `Aware` SHALL each allow at most three selections; `Light in the Dark`, `Creature Comfort`, `Armored`, and `Bonded` SHALL each allow at most one. Each selection SHALL store only its canonical option ID and required canonical target or branch.

#### Scenario: Level 4 companion exceeds base training allowance
- **WHEN** a Level 4 Beastbound character attempts to store more than three base Training selections
- **THEN** validation rejects the update and preserves the previous companion state

#### Scenario: Repeated Intelligent training
- **WHEN** Intelligent is selected for a valid Companion Experience
- **THEN** that Experience gains a sourced permanent +1 modifier per selection up to the three-selection limit

#### Scenario: Expert Training extends the budget
- **WHEN** a Level 4 Beastbound character has the Expert Training Specialization card active
- **THEN** a fourth Training selection validates, and removing the card makes the stored fourth selection fail validation without corrupting the record

#### Scenario: Advanced Training stacks on Expert Training
- **WHEN** a Level 4 Beastbound character has both the Specialization and Mastery Beastbound cards active
- **THEN** the resolved budget is six selections (three base, one Expert Training, two Advanced Training), each amplification carrying its own source provenance

#### Scenario: Multiclass Companion exceeds its allowance
- **WHEN** a Level 6 character whose Companion joined at Level 5 attempts to store a second base Training selection
- **THEN** validation rejects the update and preserves the previous companion state

### Requirement: Companion gains an Experience with each Tier Achievement
A Ranger Companion SHALL be allowed two starting Experiences plus one additional player-authored Experience for each Tier Achievement Level (2, 5, and 8) the owner has attained after the Level at which the Companion joined. Each additional Experience SHALL start at +2. The system SHALL reject more Companion Experiences than the current Level allows. Removing an additional Experience that an Intelligent training selects SHALL be refused with a reason until that training is removed.

#### Scenario: Gain a Companion Experience at Level 2
- **WHEN** a Beastbound Ranger at Level 2 names a new Companion Experience
- **THEN** the Companion has three Experiences and the new one resolves at +2

#### Scenario: Reject an Experience the Level does not allow
- **WHEN** a Level 4 Companion already has three Experiences and a fourth is added
- **THEN** the addition is refused and the Companion is unchanged

#### Scenario: Remove an Experience targeted by Intelligent
- **WHEN** the player clears a Companion Experience selected by an Intelligent training
- **THEN** the removal is refused with a reason and both remain

#### Scenario: Tier Achievement at the joining Level grants none
- **WHEN** a Companion joined at Level 5 and its owner is Level 7
- **THEN** a third Companion Experience is refused

### Requirement: Companion level-up choices are made in the Builder
For a character with a Beastbound Companion, Level Up SHALL offer at each attained Level after the Level at which the Companion joined the Companion training options with their official text and remaining uses, the additional options from Expert Training and Advanced Training at the Level where they are gained, and the Companion Experience at those of Levels 2, 5, and 8 that come after the joining Level, with the SRD's example Companion Experiences as inspiration. Choices made in the Builder and on the Character Sheet SHALL edit the same Companion record under the same validation, and each SHALL remain correctable from either place.

#### Scenario: Choose training in Level Up
- **WHEN** a Beastbound Ranger selects Resilient in the Level 2 Companion step
- **THEN** the Companion gains one Stress slot, the Level 2 Companion training is complete, and the Character Sheet shows the same training

#### Scenario: Training limit reached
- **WHEN** Armored has already been taken
- **THEN** Armored is shown with 1 of 1 used and cannot be selected again

#### Scenario: Correct from the Sheet
- **WHEN** the player removes a training on the Character Sheet
- **THEN** Level Up reports one more Companion training pending

#### Scenario: Multiclass Level shows no Companion step
- **WHEN** a character takes a Beastbound Multiclass at Level 5 and opens Level 5 and Level 6 in Level Up
- **THEN** Level 5 shows no Companion training or Companion Experience step and Level 6 shows one Companion training step

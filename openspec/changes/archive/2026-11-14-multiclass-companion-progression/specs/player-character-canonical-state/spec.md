## ADDED Requirements

### Requirement: Version 13 records migrate to the joining-Level Companion allowance
A version 13 record SHALL migrate to version 14 with no change unless its Companion was gained through Multiclass and holds more training or Experiences than its joining Level allows. In that case the allowed progress SHALL stay active, in order, and the remainder SHALL move to the hidden progression store. No stored choice SHALL be deleted.

#### Scenario: Primary Ranger record
- **WHEN** a version 13 Level 6 Beastbound Ranger record is loaded
- **THEN** it becomes version 14 with the same Companion training and Experiences

#### Scenario: Multiclass Companion trained retroactively
- **WHEN** a version 13 Level 6 record whose Companion joined at Level 5 holds five trainings and four Experiences
- **THEN** it loads as version 14 with one active training and two Experiences, and four trainings and two Experiences saved hidden

## MODIFIED Requirements

### Requirement: Assessment includes Companion level-up choices for a Beastbound Ranger
While a Beastbound Foundation is owned, the requirement tree of each attained Level after the Level at which the Companion joined SHALL include one Companion training choice, the additional training choices granted by an owned Beastbound Specialization or Mastery at the Level where that card was acquired, and a Companion Experience choice at those of Levels 2, 5, and 8 that come after the joining Level. Completion SHALL be derived from the Companion's ordered training and Experiences without storing a Level on each selection. Without a Beastbound Foundation these requirements SHALL be absent.

#### Scenario: Beastbound Level 2
- **WHEN** a Beastbound Ranger reaches Level 2 and has made no Level 2 choice
- **THEN** the Level 2 scope totals six requirements with none complete

#### Scenario: Beastbound Level 3 after one training
- **WHEN** that Ranger at Level 3 has taken exactly one Companion training
- **THEN** the Level 2 Companion training is complete and the Level 3 Companion training is pending

#### Scenario: Change to Wayfinder
- **WHEN** the Ranger replaces Beastbound with Wayfinder
- **THEN** no Level reports a Companion requirement

#### Scenario: Companion gained through Multiclass at Level 5
- **WHEN** a Level 8 character took a Beastbound Multiclass at Level 5
- **THEN** Levels 2 through 5 report no Companion requirement, Levels 6 through 8 each report one Companion training, and only Level 8 reports a Companion Experience

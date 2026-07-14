## ADDED Requirements

### Requirement: Assessment counts only player choices for a Level
The requirement tree for a Level SHALL contain only choices the player makes. Gains applied automatically by a Level, including the Tier Achievement Proficiency increase, SHALL NOT appear as requirement leaves and SHALL NOT affect per-Level or overall completed and total counters. Their effects SHALL remain derived by projection.

#### Scenario: Level 2 without choices
- **WHEN** a character with no owned Companion reaches Level 2 and has made no Level 2 choice
- **THEN** the Level 2 scope totals four requirements with none complete, and the projected Proficiency still includes the Level 2 increase

### Requirement: Assessment includes Companion level-up choices for a Beastbound Ranger
While a Beastbound Foundation is owned, each attained Level's requirement tree SHALL include one Companion training choice, the additional training choices granted by an owned Beastbound Specialization or Mastery at the Level where that card was acquired, and a Companion Experience choice at Levels 2, 5, and 8. Completion SHALL be derived from the Companion's ordered training and Experiences without storing a Level on each selection. Without a Beastbound Foundation these requirements SHALL be absent.

#### Scenario: Beastbound Level 2
- **WHEN** a Beastbound Ranger reaches Level 2 and has made no Level 2 choice
- **THEN** the Level 2 scope totals six requirements with none complete

#### Scenario: Beastbound Level 3 after one training
- **WHEN** that Ranger at Level 3 has taken exactly one Companion training
- **THEN** the Level 2 Companion training is complete and the Level 3 Companion training is pending

#### Scenario: Change to Wayfinder
- **WHEN** the Ranger replaces Beastbound with Wayfinder
- **THEN** no Level reports a Companion requirement

## ADDED Requirements

### Requirement: Companion gains an Experience with each Tier Achievement
A Ranger Companion SHALL be allowed two starting Experiences plus one additional player-authored Experience for each Tier Achievement Level (2, 5, and 8) the owner has attained. Each additional Experience SHALL start at +2. The system SHALL reject more Companion Experiences than the current Level allows. Removing an additional Experience that an Intelligent training selects SHALL be refused with a reason until that training is removed.

#### Scenario: Gain a Companion Experience at Level 2
- **WHEN** a Beastbound Ranger at Level 2 names a new Companion Experience
- **THEN** the Companion has three Experiences and the new one resolves at +2

#### Scenario: Reject an Experience the Level does not allow
- **WHEN** a Level 4 Companion already has three Experiences and a fourth is added
- **THEN** the addition is refused and the Companion is unchanged

#### Scenario: Remove an Experience targeted by Intelligent
- **WHEN** the player clears a Companion Experience selected by an Intelligent training
- **THEN** the removal is refused with a reason and both remain

### Requirement: Companion level-up choices are made in the Builder
For a Beastbound Ranger, Level Up SHALL offer at each attained Level the Companion training options with their official text and remaining uses, the additional options from Expert Training and Advanced Training at the Level where they are gained, and the Companion Experience at Levels 2, 5, and 8 with the SRD's example Companion Experiences as inspiration. Choices made in the Builder and on the Character Sheet SHALL edit the same Companion record under the same validation, and each SHALL remain correctable from either place.

#### Scenario: Choose training in Level Up
- **WHEN** a Beastbound Ranger selects Resilient in the Level 2 Companion step
- **THEN** the Companion gains one Stress slot, the Level 2 Companion training is complete, and the Character Sheet shows the same training

#### Scenario: Training limit reached
- **WHEN** Armored has already been taken
- **THEN** Armored is shown with 1 of 1 used and cannot be selected again

#### Scenario: Correct from the Sheet
- **WHEN** the player removes a training on the Character Sheet
- **THEN** Level Up reports one more Companion training pending

### Requirement: Hidden Levels keep the Companion's extra Experiences
Lowering the Level SHALL hide Companion Experiences beyond the lower Level's allowance, together with any Intelligent training that selects them, and save them with the hidden Levels. Raising the Level SHALL restore them. Older records SHALL migrate with no hidden Companion Experiences and no other change.

#### Scenario: Lower below a Tier Achievement
- **WHEN** a Level 5 Beastbound Ranger with four Companion Experiences is set to Level 4
- **THEN** the Companion shows three Experiences and the fourth is saved hidden

#### Scenario: Raise again
- **WHEN** that Ranger is set back to Level 5
- **THEN** the fourth Companion Experience reappears with its name unchanged

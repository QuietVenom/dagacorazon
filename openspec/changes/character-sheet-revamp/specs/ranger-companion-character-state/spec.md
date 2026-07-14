## MODIFIED Requirements

### Requirement: Builder and Character Sheet share one Companion profile
The Beastbound Builder step SHALL edit the existing `PlayerCharacterRecord.companion` profile and SHALL use the canonical Ranger Companion initializer and validation. The Character Sheet SHALL display, read-only, the same saved name, animal kind, two starting Experiences at +2, attack description and damage type, Evasion 10, three Stress slots, d6 damage die, and Melee range, including when the profile is still incomplete. The Sheet SHALL provide an obvious route to the Builder to edit missing information, and the existing Companion runtime SHALL remain the sole owner of rolls, Training, Stress, and later progression.

#### Scenario: Configure in Builder and open Sheet
- **WHEN** a Beastbound player fills the five required text fields and selects magic damage in the Builder
- **THEN** the Sheet shows those exact authored values alongside the canonical starting profile without a second companion record

#### Scenario: Edit an existing companion in Builder
- **WHEN** a Beastbound character already has a Companion with Training and marked Stress
- **THEN** opening the Builder shows that same profile, preserving its Training and marked Stress while editing creation fields

#### Scenario: Open Sheet with incomplete companion
- **WHEN** a Beastbound character has only a partially authored Companion profile
- **THEN** the Sheet shows the partial profile as text and a link to complete it in the Builder, without inventing names, Experiences, or an attack and without an editable field

### Requirement: Companion level-up choices are made in the Builder
For a character with a Beastbound Companion, Level Up SHALL offer at each attained Level after the Level at which the Companion joined the Companion training options with their official text and remaining uses, the additional options from Expert Training and Advanced Training at the Level where they are gained, and the Companion Experience at those of Levels 2, 5, and 8 that come after the joining Level, with the SRD's example Companion Experiences as inspiration. These choices SHALL be made and corrected only in the Builder; the Character Sheet SHALL display the resulting Companion record read-only.

#### Scenario: Choose training in Level Up
- **WHEN** a Beastbound Ranger selects Resilient in the Level 2 Companion step
- **THEN** the Companion gains one Stress slot, the Level 2 Companion training is complete, and the Character Sheet shows the same training

#### Scenario: Training limit reached
- **WHEN** Armored has already been taken
- **THEN** Armored is shown with 1 of 1 used and cannot be selected again

#### Scenario: Correct a training
- **WHEN** the player removes a training in the Builder
- **THEN** Level Up reports one more Companion training pending and the Character Sheet no longer lists it

#### Scenario: Sheet offers no training control
- **WHEN** the player opens the Companion on the Character Sheet
- **THEN** training is listed as text and cannot be added or removed there

#### Scenario: Multiclass Level shows no Companion step
- **WHEN** a character takes a Beastbound Multiclass at Level 5 and opens Level 5 and Level 6 in Level Up
- **THEN** Level 5 shows no Companion training or Companion Experience step and Level 6 shows one Companion training step

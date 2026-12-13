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

### Requirement: Companion rolls never imply external resolution
The system SHALL support a player-initiated Companion Spellcast Roll, optional confirmed Hope spend for one applicable Companion Experience, and the companion's derived attack using the owner's Proficiency. A Companion's command roll and attack roll are Spellcast Rolls: they SHALL offer the character's Spellcast sources through the shared dice interface, exactly as a spell's Spellcast Roll does, and SHALL NOT add a source selector to the Companion controls. With one source the roll is prepared with it; with several the roll is prepared with none and the dice interface asks which. A character with no Spellcast source SHALL be told that specific reason. The dice interface SHALL name the roll by the Companion's name. A roll result SHALL NOT automatically gain Hope, activate a feature, grant follow-up advantage, mutate an adversary, or record external damage. A roll SHALL NOT raise a notice that only says what the Sheet does not do (that it applies no damage, or no follow-up advantage): no other roll carries one. The official rule stays in the feature's text.

#### Scenario: Companion attacks an adversary
- **WHEN** the player rolls the companion's derived attack and damage
- **THEN** the result identifies the Companion source and owner Proficiency without storing an adversary or applying adversary damage, Stress, or conditions

#### Scenario: Companion command succeeds with Hope
- **WHEN** a player-initiated Companion Spellcast Roll succeeds with Hope
- **THEN** no resource or follow-up advantage changes automatically and no notice is raised about it

#### Scenario: Multiclass character commands the Companion
- **WHEN** a character whose Foundations name Instinct +2 and Agility +1 presses the Companion's Command or Attack roll
- **THEN** the dice interface opens with both Foundations offered, Instinct recommended and already chosen at +2, and the roll's modifier follows another one if the player picks it

#### Scenario: No Spellcast source
- **WHEN** a character with a Companion and no Spellcast source presses Command
- **THEN** no roll is prepared and the Sheet says the character has no Spellcast trait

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

## ADDED Requirements

### Requirement: Loyal Friend's use is the mark of its card
Loyal Friend's once-per-Long-Rest use SHALL be a declared limited use of the Beastbound Mastery card, shown as that card's "Per long rest" check box and cleared by a Long Rest like any other limited use. The Companion module SHALL show the same mark beside its two controls, and SHALL NOT keep a second copy or a "restore use" control. Confirming who takes the damage SHALL mark the chosen Hit Point or Companion Stress and that use together; with the use spent, both controls SHALL be unavailable and name that reason. The player SHALL be able to tick and untick the mark from either place.

#### Scenario: The owner takes the hit
- **WHEN** a Beastbound Ranger with the Mastery card and an unspent use presses "I take the hit"
- **THEN** one Hit Point is marked, the check box on the Mastery card and in the Companion module is ticked, and both controls are unavailable

#### Scenario: Correct the mark on the card
- **WHEN** the player unticks the "Per long rest" box on the Mastery card
- **THEN** the Companion module shows the use as available and its two controls can be pressed

#### Scenario: A Long Rest clears it
- **WHEN** a Long Rest is completed with the use spent
- **THEN** the use is available again, and a Short Rest leaves it spent

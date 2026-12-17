## MODIFIED Requirements

### Requirement: Companion rolls never imply external resolution
The system SHALL support a player-initiated Companion Spellcast Roll, optional confirmed Hope spend for one applicable Companion Experience, and the companion's derived attack using the owner's Proficiency. A Companion's command roll and attack roll are Spellcast Rolls: they SHALL offer the character's Spellcast sources through the shared dice interface, exactly as a spell's Spellcast Roll does, and SHALL NOT add a source selector to the Companion controls. With one source the roll is prepared with it; with several the roll is prepared with none and the dice interface asks which. A character with no Spellcast source SHALL be told that specific reason. The dice interface SHALL name the roll by the Companion's name. Both rolls SHALL add the bonuses the Sheet adds to a spell's Spellcast Roll (the bonus to every action and reaction roll, and the bonus to Spellcast Rolls), each once; the attack roll is a Spellcast Roll that is an attack and SHALL also add the bonus to attack rolls. The companion's damage SHALL be prepared as the character's own damage of the companion's damage type: it SHALL add the bonus to damage rolls, the bonus to physical damage rolls when that type is physical, and SHALL use the resolved Proficiency with every bonus to Proficiency for damage. The Companion's controls SHALL show each roll's number and SHALL name each bonus with its source, as a weapon's plates do. A roll result SHALL NOT automatically gain Hope, activate a feature, grant follow-up advantage, mutate an adversary, or record external damage. A roll SHALL NOT raise a notice that only says what the Sheet does not do (that it applies no damage, or no follow-up advantage): no other roll carries one. The official rule stays in the feature's text.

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

#### Scenario: A bonus to every roll reaches the Companion
- **WHEN** a character with +1 to every action and reaction roll and a Spellcast trait of +2 presses the Companion's Command or Attack roll
- **THEN** the roll is prepared with +3

#### Scenario: Attack with a bonus to attack rolls
- **WHEN** a Ranger with No Mercy on presses the Companion's Attack
- **THEN** the roll carries No Mercy's +1

#### Scenario: Damage with the owner's bonuses
- **WHEN** a level 6 Warrior and Ranger with Proficiency 2 and +1 to damage rolls, whose Companion deals physical damage with a d6, presses the Companion's damage
- **THEN** the dice interface opens with 2d6+7, and with 2d6+1 when the Companion deals magic damage

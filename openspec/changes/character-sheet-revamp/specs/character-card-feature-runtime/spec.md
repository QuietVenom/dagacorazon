## MODIFIED Requirements

### Requirement: Runtime processes qualifying character-owned events
The character-state boundary SHALL pass supported resource, rest, scene, and session events through pure card runtime processing so declared automatic expirations and reactions apply exactly once after their qualifying event. Rejected or unrelated events SHALL preserve current card state. The runtime SHALL NOT define an event for the severity of incoming damage: whether a hit was Minor, Major, or Severe is a table fact the Sheet does not hold. A state whose rule ends it on a kind of damage SHALL be cleared by the player with that state's own control, and no declaration SHALL name such an event.

#### Scenario: Severe damage ends a declared mode
- **WHEN** a character with an active mode whose rule ends on Severe damage marks three Hit Points
- **THEN** the mode stays as it is until the player clears it or a declared rest clears it

## ADDED Requirements

### Requirement: A feature that works as a weapon offers its Damage Roll
A card feature whose rule deals a stated die of damage using the character's Proficiency SHALL declare that damage as a Damage Roll of the card, with the die, modifier, and damage type the rule states, and the Sheet SHALL offer it on the card. The card SHALL NOT offer the attack of such a feature: it is rolled from the Traits, or from the spell's own Spellcast Roll. The Damage Roll SHALL take the bonuses the Sheet adds to damage of its type, SHALL be named in the dice interface by the card and the feature as written on the card, and SHALL NOT establish a hit, choose a target, or apply damage. The catalog SHALL fail verification when a feature declares a fixed-damage attack profile without a Damage Roll.

#### Scenario: Roll the damage of Fangs
- **WHEN** a Level 10 Warrior with the Vampire transformation and Proficiency 4 uses the Damage Roll of Fangs
- **THEN** the dice interface opens named "Vampire · Fangs" with 4d6 and the Level added by Combat Training, and no mark on the Sheet changes

#### Scenario: Roll the damage of Elemental Breath
- **WHEN** a Drakona with Proficiency 2 uses the Damage Roll of Elemental Breath
- **THEN** the dice interface opens with 2d8 magic damage and no bonus that applies only to physical damage

## ADDED Requirements

### Requirement: The same module decides the advantage or disadvantage a roll arrives with
The module that decides what a prepared roll receives SHALL also return the sources of advantage and disadvantage of a Duality Roll, from declarations whose condition reads state the Sheet holds. A declaration SHALL be a stat modifier that names what it gives (advantage, disadvantage, or ignoring disadvantage) and the rolls it reaches (every Duality Roll, attack rolls, or rolls made with Agility); a tracker that declares disadvantage while empty SHALL count as one. A source that reaches rolls made with a trait SHALL follow the trait or the Spellcast source the player picks in the dice interface. Every producer of a Duality Roll, including the Ranger Companion's rolls, SHALL take them from that module; no other file SHALL read such a declaration and no code SHALL name a card to decide it. A declaration that ignores disadvantage SHALL remove the disadvantages of a roll it reaches. Nothing SHALL be decided from a roll's result, and the player SHALL always be able to change what arrived.

#### Scenario: Vampire with no Feed tokens
- **WHEN** a Vampire with 0 Feed tokens presses a trait, an attack, or a Spellcast Roll
- **THEN** the roll arrives with disadvantage, named with Feed

#### Scenario: Vampire with a Feed token
- **WHEN** the Vampire holds 1 Feed token
- **THEN** the roll arrives with no disadvantage

#### Scenario: Galapa in the shell
- **WHEN** Retract's switch is on and the player presses any Duality Roll
- **THEN** the roll arrives with disadvantage, named with Retract, and the player may remove it for a reaction roll

#### Scenario: Shadowhunter in the dark
- **WHEN** Shadowhunter's switch is on
- **THEN** an Attack Roll and a Spellcast Roll (Attack) arrive with advantage, and a Trait Roll and a Spellcast Roll that is not an attack do not

#### Scenario: Air is channeled
- **WHEN** Elemental Incarnation's Channeling is on Air and the player presses Agility
- **THEN** the roll arrives with advantage, and a Strength roll does not

#### Scenario: An attack made with Agility
- **WHEN** Channeling is on Air and the player presses the attack of a weapon whose trait is Agility
- **THEN** the attack arrives with advantage

#### Scenario: Surefooted Vampire
- **WHEN** a Goblin Vampire with 0 Feed tokens presses Agility
- **THEN** the roll arrives with no disadvantage, and their Strength roll arrives with it

#### Scenario: A card in the Vault
- **WHEN** Shadowhunter is in the Vault with its switch on
- **THEN** no roll arrives with its advantage

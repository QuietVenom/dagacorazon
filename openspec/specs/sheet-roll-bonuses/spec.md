# sheet-roll-bonuses Specification

## Purpose
TBD - created by archiving change unified-roll-bonuses. Update Purpose after archive.
## Requirements
### Requirement: One place decides what a prepared roll receives
The bonuses a character's resolved stats give a roll SHALL be resolved by one shared module from what the roll declares, and every roll the Sheet prepares SHALL take its bonuses from it: a Trait, a weapon's attack and damage, an active Beastform's attack and damage, the unarmed damage, a card's Spellcast, attack, trait, and Damage Rolls, and the Ranger Companion's Command, Attack, and damage. The module SHALL return the total and its parts, each part with its value and its source, and every display of a roll before it is made SHALL be built from those parts. No runtime, projection, or component SHALL read a roll bonus stat to build or show a roll outside that module. A roll the player assembles by hand in the dice interface SHALL receive nothing from it.

#### Scenario: Every roll of one character
- **WHEN** a character holds one source of +1 for each kind of bonus (every roll, attack rolls, Spellcast Rolls, damage rolls, physical damage, Proficiency, Proficiency for damage)
- **THEN** each roll the Sheet prepares carries each bonus of its kind once, and none of another kind

#### Scenario: A producer written without the module
- **WHEN** code outside the module and the stat projection reads the bonus to every roll, to attack rolls, to Spellcast Rolls, to damage rolls, or to physical damage rolls
- **THEN** the project's checks fail and name the file

### Requirement: A Duality Roll receives the bonuses of its kind, each once
A prepared Duality Roll SHALL add the bonus to every action and reaction roll. It SHALL add the bonus to attack rolls when it is an Attack Roll and the bonus to Spellcast Rolls when it is a Spellcast Roll; a Spellcast Roll (Attack) SHALL add both. No bonus SHALL be added twice to one roll.

#### Scenario: A weapon attack
- **WHEN** a character with Strength +5 and +1 to every roll rolls a Strength weapon's attack
- **THEN** the roll is prepared with +6

#### Scenario: A Spellcast attack with every bonus
- **WHEN** a character with a Spellcast trait of +3, +1 to every roll, +1 to attack rolls, and +1 to Spellcast Rolls presses Bolt Beacon's Spellcast Roll
- **THEN** the roll is prepared with +6

### Requirement: A Spellcast Roll declares whether it is an attack
Every Spellcast Roll a card declares SHALL state whether it is a Spellcast Roll or a Spellcast Roll (Attack), and a definition without that statement SHALL be invalid. It SHALL be a Spellcast Roll (Attack) when, by the official text, the roll can itself damage a target; a roll that only forces Stress, a condition, or death SHALL NOT be. A Spellcast Roll (Attack) is an Attack Roll made with the Spellcast trait and SHALL receive what an Attack Roll and a Spellcast Roll receive. The kind SHALL NOT be derived from another declaration or decided by a branch on a card, and SHALL NOT decide whether the feature has a Damage Roll or what that roll receives. The card's control and the dice interface SHALL name the roll "Spellcast Roll (Attack)" in the player's language. A feature whose text makes two different Spellcast Rolls SHALL declare both.

#### Scenario: Bolt Beacon with a bonus to attack rolls
- **WHEN** a character with Blade-Touched's +2 to attack rolls active presses Bolt Beacon's Spellcast Roll (Attack)
- **THEN** the roll carries the +2

#### Scenario: A spell that creates a hazard
- **WHEN** the same character with +1 to damage rolls uses Wall of Flame
- **THEN** its Spellcast Roll does not carry the bonus to attack rolls, and its Damage Roll opens with 4d10+4

#### Scenario: A spell that damages without dice of its own
- **WHEN** the same character presses Encore's Spellcast Roll (Attack)
- **THEN** the roll carries the +2, and the card offers no Damage Roll

#### Scenario: Telekinesis
- **WHEN** the same character opens Telekinesis
- **THEN** the card offers a Spellcast Roll that moves the target without the bonus, and a Spellcast Roll (Attack) that throws it with the bonus

#### Scenario: A new card without the statement
- **WHEN** a card definition declares a Spellcast Roll without stating its kind
- **THEN** the definition fails validation

### Requirement: A Damage Roll receives the damage bonuses and a Feature Roll receives none
A Damage Roll SHALL add the bonus to damage rolls and, when its damage is physical, the bonus to physical damage rolls. A Damage Roll whose dice use the character's Proficiency SHALL use the resolved Proficiency, with every active card, equipment, and Beastform effect, plus every active bonus to Proficiency for damage; the same Proficiency a weapon's damage uses. A Feature Roll SHALL receive no bonus. Dice a rule adds to another roll, and damage dealt by a creature a feature creates, SHALL be declared as a Feature Roll; damage a spell leaves in place and damage dealt with no attack roll SHALL be declared as a Damage Roll. A feature whose official text adds dice to another damage roll SHALL NOT declare those dice as a Damage Roll.

#### Scenario: Proficiency raised by a card
- **WHEN** a character with Proficiency 2 turns Deadly Focus on and presses Bolt Beacon's Damage Roll
- **THEN** the dice interface opens with 3d8+2, as a weapon rolls three dice

#### Scenario: Dice added to another roll
- **WHEN** a character with +1 to damage rolls presses Chokehold's Feature Roll
- **THEN** the dice interface opens with 2d6 and no bonus

#### Scenario: Damage of a construct
- **WHEN** a level 5 Warrior with +1 to damage rolls presses Create Construct's Feature Roll
- **THEN** the dice interface opens with 2d10+3

#### Scenario: Physical damage with Combat Training
- **WHEN** a level 5 Warrior rolls a card's physical Damage Roll
- **THEN** the roll adds 5, and a card's magic Damage Roll does not

### Requirement: Resolved stats are the same for every roll and never fail to resolve
A value a card derives from the character's Level, Proficiency, tier, or a trait SHALL be read from the same resolved stats the Sheet shows. Stat resolution SHALL complete for every card with any of its declared states, including a stat set from the Spellcast trait.

#### Scenario: Overwhelming Aura
- **WHEN** a character with a Spellcast trait of +3 turns Overwhelming Aura on
- **THEN** the Sheet shows Presence at the value the card sets and every roll is prepared as before

#### Scenario: Every catalog card
- **WHEN** each card of the catalog is active with each of its toggles and modes on, one at a time
- **THEN** the character's stats resolve

### Requirement: A Beastform's bonus to damage rolls applies to the character's damage
While a Beastform that grants a bonus to damage rolls is active, that bonus SHALL be a damage bonus of the character, named with the form as its source: the form's attack and every other own damage roll the character can make SHALL add it once.

#### Scenario: A Legendary Beast with an ancestry attack
- **WHEN** a Drakona in a Legendary Beast form presses Elemental Breath's Damage Roll
- **THEN** the roll adds 6, and the form's own damage plate shows the same total as before with the 6 named

### Requirement: A card may give a bonus to a weapon's damage
A card's always-on bonus to the damage of a weapon SHALL be declared with a weapon scope, an optional range, and a value that may be a trait of the character or the higher of several, as an equipment effect is. A range SHALL be read against the weapon's own range. The bonus SHALL be added to that weapon's damage plate and named under it, SHALL NOT be added to other damage, and SHALL add nothing when its value is 0 or less.

#### Scenario: Body Basher
- **WHEN** a character with Strength +3 holds Body Basher in the Loadout and a Melee weapon
- **THEN** the weapon's damage adds 3 and names Body Basher, and a Far weapon's damage does not

#### Scenario: Cruel Precision
- **WHEN** a character with Finesse +1 and Agility +2 holds Cruel Precision in the Loadout
- **THEN** each equipped weapon's damage adds 2 and names Cruel Precision, and the unarmed damage does not

### Requirement: A bonus may be the current value of a card's own die
A stat modifier SHALL be able to take its value from the current value of a step die of its own feature, conditioned on that feature's switch. The Sheet SHALL NOT move the die because a roll was prepared or made; the player advances it with its own controls and every roll prepared afterwards uses the new value. Turning the switch off, or the die passing its maximum, SHALL remove the bonus.

#### Scenario: Unstoppable
- **WHEN** a Guardian with Unstoppable on and its die at 2 presses a weapon's damage
- **THEN** the roll adds 2 and names Unstoppable, and adds 3 after the player advances the die

#### Scenario: Wild Surge
- **WHEN** a character turns Wild Surge on
- **THEN** 1 Stress and the once-per-Long-Rest use are marked, the die shows 1, and every Duality Roll the Sheet prepares adds 1 and names Wild Surge

#### Scenario: Force of Nature
- **WHEN** a character with Force of Nature's transformation on presses any Damage Roll
- **THEN** the roll adds 10, and adds nothing once the switch is off

### Requirement: An attack the Sheet knows offers its Attack Roll
The unarmed attack, a card feature that works as a weapon, and a card feature whose trait roll can damage its targets SHALL offer an Attack Roll beside their damage, prepared as an attack. The trait SHALL be the one the official text states. Where the text leaves the trait to the player, the trait SHALL be chosen at each roll in the shared dice interface and SHALL NOT be stored: the unarmed attack arrives with the higher of Strength and Finesse chosen, a feature with a free choice arrives with the character's highest trait chosen, a tie asks for the choice, and any of the six traits may be picked. The six Trait buttons SHALL stay Trait Rolls and SHALL NOT add the bonus to attack rolls.

#### Scenario: Unarmed with a bonus to attack rolls
- **WHEN** a character with Strength +2, Finesse +1, and No Mercy on presses the unarmed Attack Roll
- **THEN** the dice interface opens with Strength chosen at +3 and lets the player pick another trait

#### Scenario: A trait the card states
- **WHEN** a Drakona with Instinct +2 presses Elemental Breath's Attack Roll
- **THEN** the roll is prepared with Instinct and no trait choice is offered

#### Scenario: Ground Pound
- **WHEN** a character with Strength +3 and +1 to attack rolls presses Ground Pound's Attack Roll
- **THEN** the roll is prepared with +4

### Requirement: A card shows the roll it will prepare
Where a card states a roll before the player confirms it, it SHALL show the dice and the modifier the dice interface will receive, taken from the same preparation as the roll. With several Spellcast sources it SHALL use the source the dice interface will recommend, and SHALL leave the trait out only when the highest value is tied, saying that the source is chosen in the dice interface. An action the player cannot use now SHALL still show its roll. A component SHALL NOT compute a roll's dice or modifier.

#### Scenario: A Spellcast Roll
- **WHEN** a character with a Spellcast trait of +5 and +1 to every roll opens Bolt Beacon's Spellcast Roll
- **THEN** the card shows 2d12 + 6, and pressing it opens the dice interface with the same

#### Scenario: Two sources, one higher
- **WHEN** a character whose Foundations name Instinct +1 and Presence +3 opens the same roll
- **THEN** the card shows the roll with Presence, which the dice interface opens already chosen

#### Scenario: Without Hope
- **WHEN** a character with no Hope opens a roll whose action costs Hope
- **THEN** the card shows the roll and names the missing Hope

### Requirement: A bonus may be a multiple of a card's own tokens
A stat modifier SHALL be able to take its value from the current count of a token tracker of its own feature, times a declared amount. While the tracker holds tokens the bonus SHALL be added to every roll of its kind the Sheet prepares or shows and named with the card as its source; with no token nothing SHALL be added or shown. The Sheet SHALL NOT remove tokens because a roll was prepared or made: the player clears them with the tracker's own controls.

#### Scenario: Never Upstaged
- **WHEN** a character with 2 Never Upstaged tokens presses a weapon's damage or a card's Damage Roll
- **THEN** the roll adds 10 and names Never Upstaged, and the tokens stay at 2

#### Scenario: No tokens
- **WHEN** Never Upstaged holds no token
- **THEN** damage rolls are prepared as without the card and nothing names it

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


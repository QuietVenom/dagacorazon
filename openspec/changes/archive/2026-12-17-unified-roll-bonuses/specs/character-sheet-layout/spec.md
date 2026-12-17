## MODIFIED Requirements

### Requirement: Every derived number can show where it comes from
The Sheet SHALL offer a breakdown, usable by pointer, touch, and keyboard, as one floating module with a section for each group of derived numbers (defense, resources, Traits, rolls, Experiences), every number listed with the parts of its base value and each source with its value: Evasion, Armor Score, Armor Slots, the damage thresholds, Hit Points, Stress, Hope, Proficiency, the six Traits, for each kind of roll (action and reaction, attack, Spellcast, damage, physical damage) every bonus a roll of that kind receives, each equipped weapon's or active Beastform's attack and damage, the unarmed attack and damage, the Ranger Companion's Command, Attack, and damage, and the Experiences. A bonus to every action and reaction roll SHALL therefore be listed under attack rolls and under Spellcast Rolls, and a bonus to every damage roll under physical damage rolls; the Spellcast row SHALL say what a Spellcast Roll that is an attack adds; the damage rows SHALL name a bonus to Proficiency for damage. Every roll row SHALL be built from the same parts the roll is prepared with, and a bonus a piece of equipment or a card gives one weapon SHALL be named by that source under that weapon only. The base value SHALL be itemized by where it comes from: the starting or class value, the creation choice, each level-up with its Level, the equipped armor or the unarmored rule, and scars. Evasion, the Armor Score, each damage threshold, Proficiency, and the labels of Hit Points, Stress, Hope, and Armor Slots SHALL each open the module at their own section with their row marked; the Traits module SHALL carry an information control that opens the Traits section, because a Trait itself prepares a roll; a general Breakdown control SHALL open the first section. Once open, the player SHALL be free to move between sections. The module is informative: the only mark it changes is the scars count. A source that is a card SHALL be named by the card's and the feature's localized names. When a source sets a value instead of adding to it, the row SHALL start at that source and SHALL NOT list what it replaced.

#### Scenario: Open from a number
- **WHEN** the player activates the Major threshold
- **THEN** the breakdown opens at the defense section with the Major threshold row marked, and the other sections can be chosen

#### Scenario: Evasion with two sources
- **WHEN** a card and an armor both change Evasion and the player opens the breakdown
- **THEN** Evasion lists its base value, the card and feature by name with its value, and the armor with its value

#### Scenario: A bonus to every roll
- **WHEN** a Demigod opens the breakdown's rolls section
- **THEN** Gifted's +1 is listed under action and reaction rolls, attack rolls, Spellcast Rolls, damage rolls, and physical damage rolls, and each of those rows totals +1

#### Scenario: Unarmed
- **WHEN** the same character with Proficiency 6 has no weapon in the Primary slot and no active Beastform
- **THEN** a row for the unarmed damage shows 6d4+1 with the dice and Gifted's +1 as its parts

### Requirement: Roll bonuses are declared once and named where they apply
The Sheet SHALL add a declared bonus to every action and reaction roll (the `actionRolls` stat) once to each Duality Roll it prepares, and SHALL add a damage-only Proficiency bonus to every damage it shows without changing the Proficiency stat. Each SHALL be named with its source beside the control it changes. The unarmed attack SHALL have an attack plate beside its damage plate. A Trait button prepares a Trait Roll and SHALL NOT add the bonus to attack rolls. The Builder SHALL name each card that gives a bonus to Experiences and say that the choice is made on that card in the Sheet.

#### Scenario: A bonus to action and reaction rolls reaches the Trait buttons
- **WHEN** the character holds a card that declares `actionRolls` +1
- **THEN** each Trait button prepares its roll with the Trait plus 1
- **AND** the Traits module names the bonus and its source
- **AND** an attack or a Spellcast Roll includes the bonus exactly once

#### Scenario: A damage-only Proficiency bonus reaches a weapon
- **WHEN** an active card gives +1 Proficiency for damage
- **THEN** each weapon damage plate rolls one more die and names the source
- **AND** the Proficiency track shows the unchanged Proficiency

#### Scenario: The Builder points to the Sheet for an Experience bonus
- **WHEN** the character holds a card with an Experience bonus to choose
- **THEN** the Builder's Experiences section names that card and says the choice is made in the Character Sheet

#### Scenario: Unarmed with a bonus to attack rolls
- **WHEN** a character with No Mercy on has no weapon in the Primary slot
- **THEN** the unarmed attack plate prepares its roll with No Mercy's +1, and a Trait button prepares the Trait plus the bonus to every roll only

## ADDED Requirements

### Requirement: A Duality Roll offers advantage and disadvantage
The dice interface SHALL offer one control with three positions (none, advantage, disadvantage) for the Duality Roll being prepared, for the Duality Roll its own button makes, and for two d12 the player puts in the pool by hand, which SHALL be rolled as a Duality Roll. It SHALL NOT offer the control while a damage or feature roll is prepared or while the pool holds any other dice. The control SHALL return to none after each roll. The player SHALL be able to change it at any time before rolling, whatever prepared the roll. With advantage the roll SHALL include one d6 added to the total; with disadvantage, one d6 subtracted from it. The roll SHALL never include more than one such die.

#### Scenario: Player sets advantage by hand
- **WHEN** the player prepares an Agility roll and sets the control to advantage
- **THEN** the roll is the two Duality Dice and one d6, and the total is the Duality Dice plus the modifier plus the d6

#### Scenario: Player sets disadvantage by hand
- **WHEN** the player sets the control to disadvantage and the d6 shows 4
- **THEN** the total is 4 lower than the Duality Dice plus the modifier

#### Scenario: A damage roll is prepared
- **WHEN** the roll being prepared is a Damage Roll or a Feature Roll
- **THEN** the control is not shown

#### Scenario: The prepared dice are edited
- **WHEN** the player removes a Duality Die from a prepared roll that had advantage
- **THEN** the roll becomes manual and the control returns to none

#### Scenario: The same roll is made again
- **WHEN** a prepared Duality Roll has been made and its two d12 are still in the pool
- **THEN** the control is offered, and rolling with advantage adds the d6 and reads Hope and Fear

#### Scenario: Other dice by hand
- **WHEN** the player adds a d8 to the pool
- **THEN** the control is not offered and returns to none

#### Scenario: The roll is made
- **WHEN** a roll with disadvantage is made
- **THEN** the control is on none for the next roll

### Requirement: The advantage die never decides Hope, Fear, or a critical
The d6 of advantage or disadvantage SHALL be told apart from the Duality Dice in the throw and in the result. Hope, Fear, and a critical success SHALL be read from the two Duality Dice alone. The result SHALL show the die, its value, and whether it was added or subtracted.

#### Scenario: Result with advantage
- **WHEN** a roll with advantage shows Hope 8, Fear 5, and 3 on the d6 with a modifier of +2
- **THEN** the result is 18 with Hope and its breakdown names the d6 as added

#### Scenario: Matching Duality Dice with disadvantage
- **WHEN** both Duality Dice show 7 on a roll with disadvantage
- **THEN** the roll is a critical success

### Requirement: A prepared roll names what gave it advantage or disadvantage
A roll request SHALL be able to carry named sources of advantage and of disadvantage. The control SHALL arrive on their sum: each advantage cancels one disadvantage, more advantages than disadvantages is advantage, fewer is disadvantage, and an equal number is none. The interface SHALL name each source under the control. A position the player sets SHALL replace the sum for that roll and SHALL keep the sources listed.

#### Scenario: One source of each
- **WHEN** a roll arrives with one source of advantage and one of disadvantage
- **THEN** the control is on none, both sources are named, and no d6 is rolled

#### Scenario: Player overrides a prepared disadvantage
- **WHEN** a roll arrives with disadvantage and the player sets the control to none
- **THEN** the roll has no d6 and the source stays named

#### Scenario: Reduced motion
- **WHEN** a roll with advantage is made with reduced motion or after the visual throw fails
- **THEN** the d6 is rolled and counted as in the visual throw

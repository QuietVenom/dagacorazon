# damage-calculator Specification

## Purpose
The Sheet's damage calculator: the SRD rule that turns a damage number the player enters into Armor Slot and Hit Point marks, the floating module that shows it, and what Apply changes.

## Requirements
### Requirement: A damage number becomes marks by the SRD's rule
The calculator SHALL turn the damage the player enters into an outcome in this order: with resistance on, halve the damage, rounding up; compare the result with the character's resolved Major and Severe thresholds (below Major is Minor, 1 Hit Point; at or above Major and below Severe is Major, 2 Hit Points; at or above Severe is Severe, 3 Hit Points; 0 or less is no damage); with the Armor Slot on, step the severity down once and mark 1 Armor Slot. With no damage, no Armor Slot SHALL be marked. One function SHALL hold this rule.

#### Scenario: Damage between the thresholds
- **WHEN** the thresholds are 16 and 31 and the player enters 27
- **THEN** the outcome is Major and 2 Hit Points

#### Scenario: Resistance
- **WHEN** the thresholds are 16 and 31, the player enters 27, and resistance is on
- **THEN** the damage after resistance is 14 and the outcome is Minor and 1 Hit Point

#### Scenario: An Armor Slot
- **WHEN** the thresholds are 16 and 31, the player enters 27, and the Armor Slot is on
- **THEN** the outcome is Minor, 1 Hit Point, and 1 Armor Slot

#### Scenario: Resistance and an Armor Slot
- **WHEN** the thresholds are 16 and 31, the player enters 27, and both are on
- **THEN** the outcome is no damage, no Hit Point, and 1 Armor Slot

#### Scenario: Damage at a threshold
- **WHEN** the thresholds are 16 and 31 and the player enters 31
- **THEN** the outcome is Severe and 3 Hit Points

#### Scenario: No damage
- **WHEN** the player enters 0 with the Armor Slot on
- **THEN** the outcome is no damage and no Armor Slot is marked

### Requirement: The calculator is a floating module opened from the thresholds bar
The Sheet SHALL offer a "Calculate damage" control in the thresholds bar, in the desktop layout and in the phone layout, that opens a floating module with a field for the damage, a Resistance switch, an Armor Slot switch, the outcome, and Apply and Clear. The outcome SHALL follow what the player enters and SHALL name the damage after resistance while resistance is on, the threshold reached, and the marks. The module SHALL NOT ask for a damage type and the Sheet SHALL NOT turn either switch on for the player. Closing the module SHALL return focus to the control.

#### Scenario: The outcome follows the field
- **WHEN** the player types 27 and then turns resistance on
- **THEN** the module shows Major and 2 Hit Points, and then 14 after resistance, Minor, and 1 Hit Point

#### Scenario: No free Armor Slot
- **WHEN** every Armor Slot of the character is marked
- **THEN** the Armor Slot switch is unavailable and says that no Armor Slot is free

#### Scenario: An empty field
- **WHEN** the field is empty
- **THEN** no outcome is shown and Apply is unavailable

### Requirement: Apply marks the Armor Slot and the Hit Points and nothing else
Apply SHALL mark the outcome's Armor Slot and Hit Points as one change, through the same path as the Sheet's own mark controls, so that every event of a mark runs, and SHALL close the module and report what was marked. It SHALL NOT mark past a resolved maximum: when fewer Hit Points are free than the outcome asks, it SHALL mark the free ones and say how many. It SHALL NOT change Stress, Hope, a condition, a mode, or a form because of the severity. The marks SHALL remain correctable with their own controls.

#### Scenario: Applying an outcome
- **WHEN** the outcome is 1 Hit Point and 1 Armor Slot and the player presses Apply
- **THEN** 1 Hit Point and 1 Armor Slot are marked, the module closes, and a message says so

#### Scenario: The last Armor Slot of a Reinforced armor
- **WHEN** Apply marks the last free Armor Slot of an armor with a switch that turns on at that mark
- **THEN** the switch turns on, as it does when the slot is marked with its own control

#### Scenario: More Hit Points than are free
- **WHEN** the outcome is 3 Hit Points and 2 are free
- **THEN** Apply marks 2 and the message says that 2 were marked

#### Scenario: Severe damage while a mode lasts until Severe damage
- **WHEN** the outcome is Severe and Elemental Incarnation is channeling
- **THEN** Apply marks 3 Hit Points and the channeling stays as it was

### Requirement: The calculator stores nothing about the hit
The damage, the switches, and the outcome SHALL exist only while the module is open. The character record SHALL gain no field for them, and no rule of the Sheet SHALL read the severity of a hit.

#### Scenario: The module is opened again
- **WHEN** the player applies an outcome and opens the calculator again
- **THEN** the field is empty and both switches are off

#### Scenario: The stored character
- **WHEN** an outcome is applied
- **THEN** the stored character differs from the one before only in its Hit Point and Armor Slot marks and in what those marks' own events change


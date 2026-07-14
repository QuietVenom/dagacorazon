## MODIFIED Requirements

### Requirement: Runtime manages declared advanced card state
The card runtime SHALL support typed operations required by curated features to set, clear, increment, decrement, spend, roll, and store declared counters, tokens, stored results, dice pools, step dice, toggles, modes, selected values, usages, and validated canonical auxiliary-definition selections. Operations SHALL address a card instance and declared state key rather than an arbitrary object path, and auxiliary selections SHALL resolve against their catalog before mutation. Usage limits and owned die sizes SHALL be evaluated from active cards so a sourced Specialization or Mastery amplification (such as Devout raising Sparing Touch to 2 uses per Long Rest, Reliable Backup raising Contacts Everywhere to 3 uses per session, or Epic Poetry raising the Rally Die to a d10) applies while its card is active and never produces negative remaining uses when deactivated. Stored-result states SHALL accept bounded player corrections: each corrected value SHALL stay within the declared die's face range.

#### Scenario: Prayer Dice are generated
- **WHEN** a session-start operation rolls the declared Prayer Dice pool
- **THEN** each result is stored on the Seraph card instance under its declared state key

#### Scenario: Undeclared state is targeted
- **WHEN** a command targets a state key or operation not declared by the feature definition
- **THEN** the runtime rejects the command without modifying the card instance

#### Scenario: Unknown Beastform is selected
- **WHEN** a command stores a Beastform ID absent from the auxiliary catalog
- **THEN** the runtime rejects the command without spending resources or changing active state

#### Scenario: Player corrects a stored Prayer Die
- **WHEN** the player replaces a stored Prayer Die value with another value within the d4 face range
- **THEN** the stored results update, and a value outside the face range is rejected without changes

#### Scenario: Amplified usage limit deactivates safely
- **WHEN** Sparing Touch has 2 marked uses and the Devout card becomes inactive
- **THEN** the resolved limit returns to 1 and consumption is rejected without producing negative availability

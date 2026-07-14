## MODIFIED Requirements

### Requirement: Character Sheet renders declared advanced state controls
The Character Sheet SHALL render accessible controls for declared stored dice, dice pools, step dice, modes, selected values, counters, and usage counts required by active curated features. Every declared state on an active card SHALL be player-correctable — including mechanic-managed states, stored results, Beastform action uses, and Companion Stress and availability — so an accidental or exploratory activation can be undone and manual dice rules (such as Devout) can be applied by hand, within the bounds validated by the runtime. States SHALL render read-only only on inactive Vault cards. Controls SHALL be omitted when state is not declared and SHALL submit mutations through the card runtime.

#### Scenario: Guardian inspects Unstoppable on mobile
- **WHEN** Unstoppable is active on a narrow viewport
- **THEN** its current die value, maximum, benefits, and available end action are operable without horizontal page scrolling

#### Scenario: Player corrects a consumed use
- **WHEN** a usage count shows 1/1 used
- **THEN** an accessible decrease control restores the use through the runtime and disables at 0

#### Scenario: Seraph edits stored Prayer Dice
- **WHEN** a Seraph with stored Prayer Dice opens the Prayer Dice state control
- **THEN** each stored value can be corrected within the die's face range and the change persists through the character-state boundary

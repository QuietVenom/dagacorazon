## ADDED Requirements

### Requirement: Share The Burden is bounded by Stress capacity
Share The Burden SHALL let the player take any number of Stress up to the character's free Stress slots. The Hope gained SHALL stop at the Hope maximum and SHALL NOT limit the Stress taken or make the action unavailable.

#### Scenario: Full Hope
- **WHEN** a character with full Hope and three free Stress slots uses Share The Burden for 2 Stress
- **THEN** 2 Stress are marked, the use is marked, and Hope stays at its maximum

#### Scenario: No free Stress slot
- **WHEN** the character has no free Stress slot
- **THEN** the action is unavailable and names the Stress as the reason

### Requirement: Reviewed Domain controls are named for what they do
Wild Surge's die SHALL carry a name distinct from its limited use. Stunning Sunlight's two Damage Rolls SHALL be named by the outcome of the targets' Reaction Roll they serve, in every language, and SHALL NOT state a number of targets.

#### Scenario: Wild Surge shows two different names
- **WHEN** Wild Surge is in the Loadout
- **THEN** its die and its use are shown under different names

#### Scenario: Stunning Sunlight names the outcome
- **WHEN** the player opens Stunning Sunlight's controls
- **THEN** one Damage Roll is named for targets who succeed (3d20+3) and the other for targets who fail (4d20+5)

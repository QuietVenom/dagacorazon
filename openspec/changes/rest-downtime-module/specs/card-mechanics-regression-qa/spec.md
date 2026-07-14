## MODIFIED Requirements

### Requirement: Reusable card controls have behavioral UI regressions
Every reusable active-card state control, bounded action input, usage
correction, lifecycle command, roll-purpose presentation, placement control,
permanent Vault choice, and disabled action state required by the curated
catalog SHALL have DOM-level behavioral coverage. Tests SHALL exercise
accessible names, keyboard operation, runtime-derived bounds, recoverable
disabled reasons, and correction paths without depending on complete-page
markup, CSS positioning, or the final Character Sheet composition.

#### Scenario: A player corrects active card state by keyboard
- **WHEN** the player focuses a runtime-valid correction control and activates it from the keyboard
- **THEN** the UI submits the canonical card command and preserves the accessible label, displayed bound, and remaining correction paths

#### Scenario: An action is unavailable
- **WHEN** current resources, usage, or Sheet-owned state make a card action invalid
- **THEN** the UI prevents activation and exposes a visible, specific, recoverable reason

#### Scenario: A triggered action with no game context
- **WHEN** an action whose rule applies on a roll, an attack, or damage is rendered with no such event in the app
- **THEN** the UI allows activation and shows no text asking the player to confirm the trigger

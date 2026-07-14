## MODIFIED Requirements

### Requirement: Card actions are context-aware
The UI SHALL enable a card action whenever the runtime reports that its player-owned requirements can be satisfied: activation on Sheet-owned state, usage, selection, entered values, and resources. It SHALL NOT disable an action for a missing roll, attack, damage, or other trigger context. When an action is unavailable, the UI SHALL state the specific player-owned reason (the cost that cannot be paid, the use that is spent, the Loadout count, the mode that is off, the choice that is missing); it SHALL NOT show a generic "activation condition is not met" message and SHALL NOT show a "trigger confirmed" statement. The runtime SHALL remain the authority when an action is submitted.

#### Scenario: Execute a Touched action
- **WHEN** the player confirms an enabled Touched action, entering any value the action asks for
- **THEN** the UI submits one runtime command and renders the returned character, card, roll, damage, or external-target result

#### Scenario: Runtime rejects stale UI state
- **WHEN** state changes after an action was displayed as available and the runtime rejects submission
- **THEN** the UI preserves current state and presents a localized recoverable explanation

#### Scenario: A triggered action with nothing rolled in the app
- **WHEN** the player opens an action whose rule applies on a roll, an attack, or damage, and no such event exists in the app
- **THEN** the action's control is enabled and no text asks the player to confirm the trigger

#### Scenario: The reason is specific
- **WHEN** an action is unavailable because the character has too little Hope
- **THEN** the UI names the Hope cost in the active language

#### Scenario: A roll change the player applies
- **WHEN** an action reports a roll change that was not applied to a linked roll
- **THEN** the UI shows that instruction with the action's result in the active language

### Requirement: Card UI does not fabricate trigger context
The Character Sheet SHALL NOT invent placeholder ranges, outcomes, damage, targets, or attack results, and SHALL NOT need them: a card action is submitted without trigger context unless a roll made in the app is linked to it or the action defines a value for the player to enter. A missing trigger context SHALL NOT make an action unavailable.

#### Scenario: Action applies on a successful attack
- **WHEN** no completed attack exists in the app and the player confirms the action
- **THEN** the action is submitted with no attack context and applies its player-owned effect

### Requirement: Character Sheet presents corrected Class controls
The Character Sheet SHALL expose the Bard's single level/card-upgraded Rally Die with a correctable once-per-session use, preserve Rally destinations and outcomes as official guidance, expose Prayer Dice as an editable pool of stored dice with no per-destination actions, enforce the Long Rest change window for Strange Patterns, and offer corrected Class actions without asking the player to confirm their trigger. Generic card controls SHALL be reused when they can express the behavior accessibly.

#### Scenario: Change Strange Patterns during play
- **WHEN** the player attempts to change the selected number outside the Long Rest window
- **THEN** the control is disabled with an accessible explanation and the prior value remains selected

### Requirement: Card controls are accessible
Card actions, alternatives, Loadout movements, rest controls, and state controls SHALL be keyboard operable, have accessible names, expose disabled reasons in text, and meet the existing minimum touch-target convention.

#### Scenario: Choose an alternative by keyboard
- **WHEN** a keyboard user opens Strange Patterns and selects Gain Hope or Clear Stress
- **THEN** focus order, selected state, confirmation, and resulting resource changes are available without pointer input

### Requirement: Character Sheet omits duplicate Trait and weapon rolls from cards
The Character Sheet SHALL NOT render a card action for an ordinary Agility, Strength, Finesse, Instinct, Presence, or Knowledge Roll or for an ordinary equipped-weapon attack mentioned by a feature. It SHALL keep the complete rules text visible and present only the feature's independently confirmed costs, uses, unique rolls, or owned state. A feature whose rule changes how a Trait Roll is built MAY prepare that roll from its card when the owner has approved it; Sage-Touched's doubled Agility or Instinct is the reviewed case.

#### Scenario: Ground Pound is displayed
- **WHEN** the player inspects Ground Pound
- **THEN** the feature shows its Hope-cost and unique damage controls but no Strength Roll button

#### Scenario: Sage-Touched prepares its doubled roll
- **WHEN** the player inspects Sage-Touched with four Sage cards in the Loadout
- **THEN** the card offers Agility and Instinct, and confirming one opens the dice interface with a Duality Roll prepared at double that trait

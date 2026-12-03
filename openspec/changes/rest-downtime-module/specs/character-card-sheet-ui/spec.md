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

## ADDED Requirements

### Requirement: A two-position state is one switch on its card
A card SHALL show a state with two positions (a Boolean toggle, or a mode with exactly two options) as one switch with the state's label, and SHALL NOT also offer a button or a selector that moves the same state. The controls SHALL be derived from the feature's declarations by one shared rule and SHALL NOT depend on the card's identity:

- When exactly one action sets the switch on and also applies a cost, a limited use, or another owned state, and it needs no amount, choice, alternative, or dice, turning the switch on SHALL run that action atomically. The switch SHALL show the action's fixed cost while it is off, and when the action is unavailable it SHALL be marked unavailable and name the specific reason as text. The card SHALL NOT offer that action as a separate control.
- An action whose only effect is to move the switch, alone or with table guidance that changes no state the Sheet holds, SHALL NOT be offered: the switch replaces it.
- When turning the switch on for free is itself a declared action, when more than one action turns it on, or when no action does, turning it on SHALL be a plain change of the state, and any other action keeps its own control.
- Turning the switch off SHALL always be a plain change of the state and SHALL NOT restore a use or refund a cost. A limited use spent by turning a switch on SHALL keep its own editable mark.

#### Scenario: Switch with a cost
- **WHEN** a Galapa character's Retracted switch is off
- **THEN** the switch shows 1 Stress, turning it on marks 1 Stress and sets Retracted, and the card offers no separate Retract control

#### Scenario: Switch with a limited use
- **WHEN** a Guardian turns the Unstoppable switch on with its use available
- **THEN** the mode is on, the die is 1, and the once-per-Long-Rest use is marked; the card shows the switch, the die, and the use mark, and no Become Unstoppable control

#### Scenario: Use already spent
- **WHEN** the Unstoppable use is marked and the switch is off
- **THEN** the switch is unavailable and names the spent use; after the player clears the use mark the switch can be turned on

#### Scenario: Turning a switch off
- **WHEN** the player turns a switch off whose activation spent Hope or a use
- **THEN** only the state changes; the Hope and the use mark are unchanged

#### Scenario: Action that only moves the switch
- **WHEN** a Rogue card with the Cloaked mode is shown
- **THEN** the card shows the Cloaked switch and offers no Become Cloaked or Reveal control

#### Scenario: More than one way to turn it on
- **WHEN** a Primal Origin Mastery card is shown
- **THEN** the Charged switch is a plain change, and charging with Hope keeps its own control

#### Scenario: Restriction named on the switch
- **WHEN** a Druid in Beastform has a Domain spell whose switch runs an action
- **THEN** the switch is unavailable and names the Beastform restriction

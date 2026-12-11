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

### Requirement: Card UI submits actions without trigger context
The Character Sheet SHALL NOT invent placeholder ranges, outcomes, damage, targets, or attack results, and SHALL NOT need them: a card action is submitted without trigger context unless a roll made in the app is linked to it or the action defines a value for the player to enter. A missing trigger context SHALL NOT make an action unavailable.

#### Scenario: Action applies on a successful attack
- **WHEN** no completed attack exists in the app and the player confirms the action
- **THEN** the action is submitted with no attack context and applies its player-owned effect

### Requirement: A two-position state is one switch on its card
A card SHALL show a state with two positions (a Boolean toggle, or a mode with exactly two options) as one switch with the state's label, and SHALL NOT also offer a button or a selector that moves the same state. The controls SHALL be derived from the feature's declarations by one shared rule and SHALL NOT depend on the card's identity:

- When exactly one action sets the switch on and also applies a cost, a limited use, or another owned state, and it needs no amount, choice, alternative, or dice, turning the switch on SHALL run that action atomically. The switch SHALL show the action's fixed cost while it is off, and when the action is unavailable it SHALL be marked unavailable and name the specific reason as text. The card SHALL NOT offer that action as a separate control.
- An action whose only effect is to move the switch, alone or with table guidance that changes no state the Sheet holds, SHALL NOT be offered: the switch replaces it.
- When turning the switch on for free is itself a declared action, when more than one action turns it on, or when no action does, turning it on SHALL be a plain change of the state, and any other action keeps its own control.
- Turning the switch off SHALL always be a plain change of the state and SHALL NOT restore a use or refund a cost. A limited use spent by turning a switch on SHALL keep its own editable mark.

The same shared rule SHALL decide which of a feature's other actions a card offers:

- An action whose only owned effect is to move a counter, a pool, or a step die by one SHALL NOT be offered: that state's own `−/+` performs it.
- An action that changes no state the Sheet holds SHALL NOT be offered, and an action whose only owned effect is to mark its limited use SHALL NOT be offered: the use's own check box performs it.
- Actions of one feature with the same owned effect SHALL be offered as one control named after the feature.
- A step that changes dice (a reroll, an added or doubled die, a Duality Dice swap) SHALL count as owned only while a roll made in the app is linked; an action removed only for lack of a linked roll SHALL be offered again while one is linked.
- An action that applies a player-owned cost SHALL keep its control even when the rest of its rule is applied by hand.

#### Scenario: Action that repeats a pool's control
- **WHEN** a Call of the Slayer card is shown with no roll linked
- **THEN** it shows the Slayer Dice pool with its `−/+` and Convert Slayer Dice To Hope, and no Store or Spend Slayer Die control

#### Scenario: Action that only marks its use
- **WHEN** a card's action changes nothing but its once-per-rest use
- **THEN** the card shows the use as a check box and offers no button for it

#### Scenario: Same cost, several cases
- **WHEN** a Wordsmith card with Heart of a Poet is shown
- **THEN** it offers one control that spends 1 Hope, named after the feature, instead of one per kind of roll

#### Scenario: Dice-changing action with a linked roll
- **WHEN** a damage roll made in the app is linked and the character has Not Good Enough
- **THEN** its reroll action is offered and lists the eligible dice

#### Scenario: Cost-only action
- **WHEN** a Stalwart card with Iron Will is shown
- **THEN** it keeps its control that marks 1 Armor Slot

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

### Requirement: Uses that are options of one feature are one choice
When a feature declares two or more manual actions that each spend their own limited use and need no amount, selection, alternative, or dice, the card SHALL offer them as one control named after the feature. That control SHALL open a floating module listing every option, including one whose only owned effect is its use, mark an option whose use is spent, and apply the chosen option on confirmation. Limited uses of one card that share a refresh window SHALL state that window once above their check boxes.

#### Scenario: Three songs, one control
- **WHEN** a Troubadour Foundation card is shown
- **THEN** it offers one Gifted Performer control and no button per song, and its three uses read under one "per long rest" heading

#### Scenario: Applying an option
- **WHEN** the player opens that control, picks Heartbreaking Song, and confirms
- **THEN** one Hope is gained and only the Heartbreaking Song use is marked

### Requirement: A card selection shows the card and what it yields
An action that asks the player to select a Domain Card SHALL list each card by its name and Level. When a step of the action depends on the selected card's Level, the module SHALL show the resulting amount as soon as a card is selected and before the action is applied.

#### Scenario: Channel Raw Power
- **WHEN** a Sorcerer opens Channel For Hope and selects a Level 8 card
- **THEN** the selector reads the card's name with "Level 8" and the module shows "+8 Hope" before Execute

### Requirement: The manager's Vault is ordered and filterable
The Loadout and Vault manager SHALL list Vault cards by Domain, then Level, then name, wherever it is opened from, and SHALL offer a Domain filter and a Level filter built from the cards the Vault holds. A filter SHALL only hide rows; it SHALL NOT change what a move does.

#### Scenario: Filtering the Vault
- **WHEN** the player sets Domain to Arcana and Level to 2
- **THEN** only the Arcana Level 2 cards of the Vault are listed

## REMOVED Requirements

### Requirement: Card UI does not fabricate trigger context
**Reason**: Its scenario made an action unavailable when no completed attack existed in the app. A card action is never blocked by context the Sheet cannot know.
**Migration**: Replaced by "Card UI submits actions without trigger context": the Sheet still invents no context, and a missing context no longer makes an action unavailable.

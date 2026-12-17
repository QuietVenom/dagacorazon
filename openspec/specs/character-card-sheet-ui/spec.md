# Character Card Sheet UI

## Purpose

Define the mobile-first Character Sheet presentation and interaction boundary for resolved card content and runtime actions.
## Requirements
### Requirement: Character Sheet displays derived Tier
The Character Sheet SHALL derive Tier from the resolved character Level using the canonical SRD bands: Level 1 is Tier 1, Levels 2–4 are Tier 2, Levels 5–7 are Tier 3, and Levels 8–10 are Tier 4. It SHALL display that Tier beside the Level on mobile and desktop without persisting a duplicate Tier value.

#### Scenario: Character reaches Level 5
- **WHEN** the Character Sheet resolves a character at Level 5
- **THEN** the Level badge displays Tier 3 and all Tier-based rules resolve from the same derived value

### Requirement: Character Sheet resolves cards from character state
The Character Sheet SHALL receive or load a structurally valid canonical character record, including a partial or rules-invalid build, and SHALL project only the official card content, active modifiers, resources, statistics, and actions supported by its current authoritative selections. It SHALL derive those values from catalogs, the character assessment, and card runtime rather than duplicated text, persisted totals, or fabricated defaults.

#### Scenario: Active passive modifier changes a displayed stat
- **WHEN** a qualifying Touched card enters or leaves the Loadout on a character with the required resolved statistic
- **THEN** the affected Character Sheet stat updates from runtime-derived modifiers without persisting that modifier on the character

#### Scenario: Card dependency is missing
- **WHEN** a partial character owns a card whose action requires a Trait or resource capacity that is not yet authoritative
- **THEN** the Sheet preserves the card and official rules text while presenting the action as unavailable with a recoverable missing-context reason

### Requirement: Character Sheet remains accessible for incomplete builds
The Character Sheet SHALL render every structurally valid record regardless of pending or rules-invalid creation and progression choices. It SHALL present available identity, level, cards, Equipment, resources, and statistics; represent unavailable values distinctly from zero; and SHALL NOT redirect the player back to the Builder or require a completed level checklist.

#### Scenario: Open a Level 6 character with pending levels
- **WHEN** a structurally valid Level 6 record has empty Advancement and Domain Card slots in earlier ledger entries
- **THEN** the Character Sheet opens, projects every currently authoritative value, and leaves the pending choices to the derived build assessment

#### Scenario: Class has not been selected
- **WHEN** a structurally valid record has no Class selection
- **THEN** the Character Sheet opens with Class-dependent values explicitly unavailable and does not display invented Evasion, Hit Points, Domains, features, or Spellcast trait

### Requirement: Character Sheet uses granular mechanical readiness
The Character Sheet SHALL determine availability for each action from the exact authoritative inputs required by that action rather than from a global character-complete flag. Missing context SHALL disable only dependent mechanics and SHALL expose an accessible reason. Rules-invalid build choices SHALL not be interpreted as successful game events.

#### Scenario: Weapon attack lacks its Trait
- **WHEN** an equipped weapon is present but its required Trait has not been assigned
- **THEN** that attack is unavailable with a missing-Trait reason while unrelated readable and operable sections remain accessible

#### Scenario: Explicit Trait is zero
- **WHEN** an action's required Trait is authoritatively assigned `0`
- **THEN** the action treats zero as a valid modifier and does not disable it as missing

### Requirement: Character Sheet presents Loadout and Vault
The Character Sheet SHALL present the Loadout in the Domain view of its Domain & Features tab and the Vault in its own Vault tab, each as a carousel of full cards that identify card name, domain, type, level, Recall Cost, location, complete official text, and position. Loadout cards SHALL show their current state and available actions on the card. Vault cards SHALL be inactive and SHALL show no action controls. The control that opens the Loadout and Vault manager SHALL be placed in the Vault tab.

#### Scenario: Inspect cards on a narrow viewport
- **WHEN** the sheet is displayed at a mobile viewport
- **THEN** Loadout and Vault remain readable and operable without horizontal page scrolling

#### Scenario: Read a Loadout card
- **WHEN** the player looks at a Loadout card
- **THEN** the card shows its complete official text, its Recall Cost, and every available action without opening anything

#### Scenario: Move a card
- **WHEN** the player opens the manager from the Vault tab and recalls a card
- **THEN** the card leaves the Vault carousel and appears in the Loadout carousel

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

### Requirement: Automation coverage is visible
Every rendered feature SHALL identify whether it is structured, partial, or manual. Partial and manual features SHALL preserve official rules text and SHALL not imply that unverified narrative or external-target consequences were applied automatically.

#### Scenario: Grace target substitution is displayed
- **WHEN** Grace-Touched describes replacing an external target's Hit Point mark with Stress
- **THEN** the UI preserves the official rule as player-managed guidance and offers no executable target mutation

### Requirement: Card controls are accessible
Card actions, alternatives, Loadout movements, rest controls, and state controls SHALL be keyboard operable, have accessible names, expose disabled reasons in text, and meet the existing minimum touch-target convention.

#### Scenario: Choose an alternative by keyboard
- **WHEN** a keyboard user opens Strange Patterns and selects Gain Hope or Clear Stress
- **THEN** focus order, selected state, confirmation, and resulting resource changes are available without pointer input

### Requirement: Character state persists after interaction
Successful card actions, movements, rest transitions, and state-control changes SHALL update the persisted character record through one character-state boundary.

#### Scenario: Reload after using a per-rest action
- **WHEN** the player uses a per-rest Touched action and reloads the page
- **THEN** the action remains consumed until the appropriate rest completion event refreshes it

### Requirement: Character Sheet coordinates card actions with dice rolls
The Character Sheet SHALL submit typed roll requests from card features to the existing dice interface and SHALL return immutable completed results to the runtime without requiring the player to re-enter die values. An unchanged sourced request SHALL preserve its request ID, character, roll type, ordered dice and tones, modifier, Difficulty, summary, damage type, and complete feature source through completion. If the player edits its dice, modifier, or roll purpose, the UI SHALL visibly detach the old source and SHALL treat the replacement as a manual roll rather than returning it to the feature. The sheet SHALL distinguish an unresolved sourced request, an in-flight identified attempt, a completed result, and an available post-roll action; completing a roll SHALL NOT invoke that post-roll action or mutate authoritative game state by itself.

#### Scenario: Resolve Minor Illusion from its feature
- **WHEN** the player activates Minor Illusion and completes its unchanged requested Spellcast Roll
- **THEN** exactly one immutable result is returned to that character and feature with its ordered Hope/Fear dice, source, modifier, and Difficulty intact

#### Scenario: Player replaces Minor Illusion dice
- **WHEN** the player changes the dice or modifier after Minor Illusion's sourced request reaches the dice interface
- **THEN** the UI removes the Minor Illusion source association before rolling and returns no completed result from the replacement roll to that feature

#### Scenario: Completed roll awaits player action
- **WHEN** a sourced roll completes with a value that could qualify for another card operation
- **THEN** the Character Sheet presents the immutable result as available context and changes no resource, usage, card state, target, or narrative outcome until the player explicitly invokes the applicable action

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

### Requirement: Character Sheet explains derived card effects
The Character Sheet SHALL expose the source card, feature, value, condition, and expiration for derived modifiers and temporary effects. It SHALL visually distinguish automatically applied mutations from partial external instructions and manual rules.

#### Scenario: Inspect Rogue Evasion provenance
- **WHEN** Rogue's Dodge contributes +2 Evasion
- **THEN** the Evasion breakdown identifies Rogue's Dodge and explains that it expires after the next successful incoming attack or next rest

### Requirement: Character Sheet confirms partial external results
The Character Sheet MAY present typed unresolved instructions for allies, GM-owned resources, position, visibility, or other non-adversary table state. It SHALL NOT present an adversary as an executable target or imply that adversary Hit Points, Stress, Difficulty, conditions, position, attacks, or damage were changed. Adversary consequences remain readable in official feature text for the player to report to the GM.

#### Scenario: Life Support targets an ally
- **WHEN** Life Support spends its Hope cost successfully
- **THEN** the sheet displays the ally Hit Point clear instruction as partial and does not report the ally as already updated

#### Scenario: Make a Scene affects an adversary
- **WHEN** Make a Scene spends its player-owned Hope cost
- **THEN** no adversary result panel or target record is created and the feature text remains available for communication with the GM

### Requirement: Character Sheet presents Beastform selection and active projection
The Character Sheet SHALL present only tier-eligible Beastforms, collect required Evolved or Hybrid selections, preview costs and derived statistics, and submit one atomic entry command. While active, it SHALL display the form's trait, Evasion, attack, advantages, features, restrictions, source, and leave action without horizontal scrolling on a narrow viewport.

#### Scenario: Enter Beastform on mobile
- **WHEN** a Druid selects an eligible standard form on a 390 px viewport
- **THEN** the entry cost and resulting statistics are readable, keyboard operable, and applied through one runtime command without horizontal page overflow

### Requirement: Character Sheet distinguishes form attacks and restricted actions
The Character Sheet SHALL present the active Beastform attack as the available derived attack and SHALL visibly disable weapon attacks and Domain spell actions with an accessible reason. Non-spell Domain features and other eligible card actions SHALL remain operable.

#### Scenario: Inspect a restricted Domain spell
- **WHEN** the transformed Druid views a Domain spell action
- **THEN** the action identifies Beastform as the disabled reason and does not appear consumed or applied

### Requirement: Character Sheet renders curated Foundation behavior
The Character Sheet SHALL render declared state, actions, roll handoffs, alternatives, usage, lifecycle, automation badges, manual rationales, and partial external instructions for every Foundation feature using the existing generic card controls whenever possible.

#### Scenario: Inspect Slayer Dice
- **WHEN** a Call of the Slayer Warrior has stored Slayer Dice
- **THEN** the Foundation card displays capacity, stored count, spend controls, session cleanup behavior, and source provenance accessibly

### Requirement: Character Sheet presents Ranger Companion state mobile-first
The Character Sheet SHALL render a Companion tab in its Cards area only for an eligible Beastbound character, as one small sheet with the same shape as the player's, drawn with the same frames, trackers, cards, and controls. It SHALL present a state module with the profile (name, animal, Evasion, availability), Stress as a visible tracker of marked and total slots with its own mark and clear controls, and the Experiences with their modifiers; an action module with the Command roll and the derived attack with its attack and damage rolls; and the Training as cards in a carousel, each with the training's name, official description, and count, without horizontal page scrolling at a 390 px viewport. A Beastbound Mastery feature that acts on the Companion SHALL be one more card. Name, animal, attack description, damage type, Experiences, and Training selections SHALL be read-only on the Sheet. A control SHALL appear only with the module, row, or card whose mechanic it performs: trainings without a mechanic SHALL show text only, and controls SHALL NOT be gathered into one undifferentiated group. A control that cannot be used at the moment SHALL be shown disabled with its reason.

#### Scenario: Inspect Companion on mobile
- **WHEN** an eligible Beastbound character opens the Companion tab at 390 px
- **THEN** its profile, marked Stress, attack, Experiences, Training, and available actions are readable and keyboard operable without horizontal overflow

#### Scenario: Training is read-only
- **WHEN** the Companion has four Training selections
- **THEN** the Companion tab shows each as a card with its description and count and offers no control to add, remove, or retarget them

#### Scenario: Only trainings with a mechanic have a control
- **WHEN** the Companion has Armored, Aware, and Creature Comfort
- **THEN** Armored shows its Armor Slot control, Creature Comfort shows its Hope and Stress controls with its per-rest use, and Aware shows only its text

#### Scenario: Stress is visible
- **WHEN** the Companion has 2 of 5 Stress marked
- **THEN** the tracker shows two marked slots of five and can mark or clear one from the tracker itself

### Requirement: Companion controls use the character-state boundary
Confirmed Companion resource actions, Stress, availability, rest transitions, and roll handoffs on the Character Sheet SHALL submit typed commands through the existing character-state container. Companion configuration and Training SHALL be submitted only from the Builder, through the same container and validation. UI controls SHALL not directly calculate derived statistics, duplicate resource bounds, or persist state independently.

#### Scenario: Stale Companion action is rejected
- **WHEN** a Companion action was displayed as available but current owner or Companion state makes it invalid at submission
- **THEN** the UI preserves current state and presents the runtime's recoverable disabled reason

#### Scenario: Sheet does not submit configuration
- **WHEN** the player uses every control of the Companion tab
- **THEN** no command that changes the Companion's name, animal, attack, Experiences, or Training is submitted

### Requirement: Companion UI distinguishes automation from guidance
The Companion section SHALL label deterministic projections and confirmed player-owned mutations separately from narrative, positional, ally, adversary, and GM-resolved guidance. Attack and command results SHALL never claim that an adversary was damaged or that a contextual follow-up occurred automatically.

#### Scenario: Companion rolls damage
- **WHEN** the player completes Companion attack damage
- **THEN** the UI displays the sourced result for reporting to the GM and creates no adversary health, condition, or damage record

### Requirement: Character Sheet presents corrected Class controls
The Character Sheet SHALL expose the Bard's single level/card-upgraded Rally Die as a roll that is free and available whether or not the once-per-session use is marked, show that use as its own correctable check box which the player marks when giving out the dice, preserve Rally destinations and outcomes as official guidance, expose Prayer Dice as an editable pool of stored dice with no per-destination actions, enforce the Long Rest change window for Strange Patterns, and offer corrected Class actions without asking the player to confirm their trigger. Generic card controls SHALL be reused when they can express the behavior accessibly.

#### Scenario: Change Strange Patterns during play
- **WHEN** the player attempts to change the selected number outside the Long Rest window
- **THEN** the control is disabled with an accessible explanation and the prior value remains selected

#### Scenario: Roll the Rally Die after giving out the dice
- **WHEN** the Bard has marked the once-per-session Rally check box and presses the Rally Die
- **THEN** the die is rolled and the check box stays marked

### Requirement: Character Sheet presents feature-owned spell controls
The Character Sheet SHALL render a Spell card's sourced Spellcast controls within its spell feature and SHALL render each Grimoire spell's controls within that individual feature. An attack-style spell SHALL present its resolved Spellcast modifier and canonical damage expression with source provenance analogous to Equipment attack and damage controls, without reporting a hit or applied damage.

#### Scenario: Grimoire attack spells are active
- **WHEN** the player inspects two attack spells within the same active Grimoire
- **THEN** each spell displays its own Spellcast and damage controls and neither control applies movement, summons an object, or mutates a target

### Requirement: Character Sheet omits duplicate Trait and weapon rolls from cards
The Character Sheet SHALL NOT render a card action for an ordinary Agility, Strength, Finesse, Instinct, Presence, or Knowledge Roll or for an ordinary equipped-weapon attack mentioned by a feature. It SHALL keep the complete rules text visible and present only the feature's independently confirmed costs, uses, unique rolls, or owned state. A feature's own attack made with a stated trait is an Attack Roll of the card and MAY be offered beside its damage. A feature whose rule changes how a Trait Roll is built MAY prepare that roll from its card when the owner has approved it; Sage-Touched's doubled Agility or Instinct is the reviewed case.

#### Scenario: Ground Pound is displayed
- **WHEN** the player inspects Ground Pound
- **THEN** the feature shows its Hope-cost control, its Attack Roll with Strength, and its `4d10+8` physical Damage Roll, and no Reaction Roll button

#### Scenario: Sage-Touched prepares its doubled roll
- **WHEN** the player inspects Sage-Touched with four Sage cards in the Loadout
- **THEN** the card offers Agility and Instinct, and confirming one opens the dice interface with a Duality Roll prepared at double that trait

### Requirement: Generic card state controls expose resolved bounds
The Character Sheet SHALL use shared accessible controls for equivalent card state kinds and SHALL display their current value and resolved minimum, maximum, capacity, die size, or usage limit as applicable. A control SHALL disable an unavailable mutation with an accessible reason while retaining every runtime-valid correction path on an active card.

#### Scenario: Domain token pool is full
- **WHEN** an active Domain token state equals its resolved capacity
- **THEN** its add control is disabled, its remove control remains available, and the displayed capacity matches runtime validation

### Requirement: Character Sheet labels spell roll purposes accurately
The Character Sheet SHALL visibly distinguish Spellcast Roll, Feature Roll, and Damage Roll controls within a spell feature. A Feature Roll SHALL show its resolved dice expression and relevant derived result without presenting it as a Duality, attack, or damage roll.

#### Scenario: Banish has two roll controls
- **WHEN** Banish is available to a character whose selected Spellcast trait value is 5
- **THEN** the card presents its sourced Spellcast Roll and a separate `5d20` Feature Roll, then permits player correction of the displayed Difficulty and `Banished` reminder

### Requirement: Character Sheet supports spend-to-roll token flows
The Character Sheet SHALL use a shared control flow for a feature that spends a selected number of bounded tokens to prepare a Feature Roll. It SHALL display Current Tokens, a transient Tokens Spent selector bounded by the current amount, an explicit spend confirmation, and the resulting sourced `NdX` Feature Roll without applying the roll's narrative or external consequence. A confirmed spend SHALL reset Tokens Spent to 0 so another spend requires a fresh selection.

#### Scenario: Thorn Skin prepares three dice
- **WHEN** Thorn Skin has 3 Current Tokens and the player selects and confirms 3 Tokens Spent
- **THEN** Current Tokens becomes 0 and a sourced `3d6` Feature Roll control becomes available while damage reduction and reflected damage remain rules text

#### Scenario: Thorn Skin token and usage correction remains visible
- **WHEN** Thorn Skin is active after Spend 1 Hope
- **THEN** Current Tokens exposes bounded `−/+` controls and the once-per-rest check remains visible and correctable independently of the transient Tokens Spent selector

### Requirement: Character Sheet supports transient amount actions
The Character Sheet SHALL collect an explicitly bounded amount when a feature's current player-owned cost depends on a table choice and display the resulting cost before confirmation. The runtime SHALL treat the value as transient and SHALL NOT persist it, target identities, or external selections in the character record. Confirmed token spends SHALL reset their selector to 0; broader resetting or re-clamping after unrelated persisted-state changes is deferred to the integrated gameplay Character Sheet.

#### Scenario: Disintegration Wave previews Stress
- **WHEN** the player changes its target count to 3
- **THEN** the card previews 3 Stress, confirms that cost through the shared resource action, and does not persist three targets

### Requirement: Reminder toggles remain non-authoritative and future-ready
The Character Sheet SHALL render feature-owned reminder toggles as correctable player aids and SHALL NOT imply that their narrative or external state has been validated. A reminder reserved for an incomplete future flow SHALL persist only the toggle and SHALL perform no speculative downstream mechanics.

#### Scenario: Safe Haven resting reminder is enabled
- **WHEN** the player enables `Resting` before downtime moves are implemented
- **THEN** the toggle remains correctable and no additional downtime choice is created

### Requirement: Character Sheet renders bounded reminder notes
The Character Sheet SHALL render a declared feature-owned text note as a labeled, bounded, editable, and clearable player reminder. It SHALL distinguish the note from canonical rules content and SHALL NOT interpret its text as a card selection or executable mechanic.

#### Scenario: Copycat records a mimicked name
- **WHEN** the player enters a copied card or feature name within the configured bound
- **THEN** the note persists on Copycat and remains editable without importing another card's controls

### Requirement: Character Sheet keeps narrative Feature Roll outcomes manual
The Character Sheet SHALL render a feature-owned dice control without adding a result-resolution workflow when the official outcome can be applied through shared correctable sheet controls or table narration. A narrative trigger SHALL remain visible official text and SHALL NOT hide or disable the dice control solely because an intermediate mark is absent.

#### Scenario: Honed Expertise is visible
- **WHEN** a Wizard has Honed Expertise
- **THEN** the card displays a `1d6` Feature Roll without pending state, success/failure controls, or Hope processing

#### Scenario: Bonded is visible
- **WHEN** a Ranger Companion has Bonded and at least one unmarked Stress slot
- **THEN** the Companion panel displays its `Nd6` Feature Roll even if the owner's final Hit Point is not recorded as marked, and displays no result-processing control

#### Scenario: Rally is visible
- **WHEN** a Bard's card is shown, with the once-per-session Rally use marked or not
- **THEN** the card displays one Rally Die at its resolved `d6`, `d8`, or `d10` size, available either way and leaving the use untouched when rolled, plus the correctable session-use check box, without destination or Stress-clearing controls

### Requirement: Character Sheet presents audited Arcana controls without spell simulation
The Character Sheet SHALL present Arcana's sourced Spellcast, Feature, and Damage Rolls, explicit Hope/Stress operations, correctable tokens/usages/reminders, and resolved bounds through shared controls. It SHALL keep locations, targets, movement, visibility, structures, conditions, reactions, chained adversaries, and external damage in the complete official text.

#### Scenario: Player inspects Unleash Chaos
- **WHEN** Unleash Chaos has 3 tokens
- **THEN** the sheet displays its Spellcast Roll, bounded Current Tokens, refill cost, selected token spend, and resulting Damage Roll without a target selector or adversary result

#### Scenario: Player inspects Counterspell
- **WHEN** Counterspell is active on the Character Sheet
- **THEN** the card displays one sourced Spellcast Roll control and complete official text, with no separate Reaction Roll, success control, or automatic Vault action

### Requirement: Character Sheet presents audited Blade controls with explicit context boundaries
The Character Sheet SHALL present Blade's confirmed resource/use controls, eligible completed-damage dice, persistent equipped-Armor effects, a correctable Frenzy mode toggle, and permanent-Vault choices through generic controls. It SHALL display the toggle's accessible active state, accessible reasons for ineligible reroll dice and Frenzy's Armor restriction, and SHALL NOT fabricate criticals, failed attacks, defeated enemies, allies, or weapon targets.

#### Scenario: Player selects Not Good Enough dice
- **WHEN** a completed Damage Roll contains results 1, 2, and 5
- **THEN** the UI permits selection of 1 and 2, identifies 5 as ineligible, and submits no reroll until the player explicitly confirms

#### Scenario: Player controls Frenzy
- **WHEN** Frenzy is available on the active Character Sheet
- **THEN** the UI presents an accessible on/off toggle for the Frenzied mode and a separate correctable once-per-Long-Rest usage mark, and changing the toggle visibly refreshes the applicable modifiers and Armor Slot availability without silently changing the usage mark

#### Scenario: Player configures Vitality
- **WHEN** owned Vitality is unconfigured in the Vault
- **THEN** the UI labels it as permanent in the Vault, offers three accessible checkboxes, prevents selecting a third option, enables confirmation only with exactly two selected options, and offers no Recall or Loadout action

#### Scenario: Player corrects Vitality
- **WHEN** the player chooses to edit a confirmed Vitality selection
- **THEN** the UI starts a draft from the current pair, leaves applied benefits unchanged until a valid pair is confirmed, and permits cancelling without changing persisted state

### Requirement: Character Sheet presents audited Bone controls without duplicate combat rolls
The Character Sheet SHALL present Bone's derived persistent statistics, Long Rest tokens, sourced Feature Rolls, explicit resources, usages, and valid resource alternatives. It SHALL NOT add card buttons for ordinary Agility, Instinct, weapon, Help an Ally, or Tag Team Rolls and SHALL leave contextual advantage and added damage dice in official guidance.

#### Scenario: Player inspects Wrangle
- **WHEN** Wrangle is active
- **THEN** the card displays its Spend 1 Hope control and complete Agility Roll instruction but no card-owned Agility Roll button or target movement state

#### Scenario: Player inspects Untouchable
- **WHEN** Untouchable is equipped in the active domain Loadout
- **THEN** the sheet reflects its derived Evasion contribution automatically and presents no toggle, activation action, usage mark, or editable active state on the card

### Requirement: Character Sheet presents audited Codex spells at feature scope
The Character Sheet SHALL render every approved Codex Grimoire spell and standalone Spell through shared feature-scoped Spellcast, Feature, Damage, resource, usage, tracker, reminder, and mode controls. A feature SHALL display at most one control for each distinct approved operation. Separate Grimoire spells SHALL retain independent provenance and controls. The sheet SHALL preserve separate SRD decision windows and SHALL NOT display executable targets, Reaction Rolls, locations, structures, summoned entities, external conditions, external damage application, or inferred success.

#### Scenario: Player inspects Book of Illiat
- **WHEN** Book of Illiat is active
- **THEN** Arcane Barrage presents one selected Spend Hope and Damage Roll action, Telepathy presents one generic Spend 1 Hope action, and neither feature duplicates a resource control

#### Scenario: Player casts Teleport
- **WHEN** Teleport is available
- **THEN** the UI presents one sourced Spellcast Roll (16), complete familiarity modifier text, and an independently correctable Long Rest use without a familiarity or destination input

#### Scenario: Player inspects Book of Ronin
- **WHEN** Book of Ronin is active
- **THEN** Transform presents one Spellcast Roll (15) and Eternal Enervation presents one separate Spellcast Roll with no fixed Difficulty plus its Long Rest use

#### Scenario: Player activates Magic Immunity
- **WHEN** Magic Immunity is active after Spend 5 Hope
- **THEN** the UI presents a correctable active magic-immunity warning and its next-rest lifecycle without claiming that generic marks or a typed damage event were automatically blocked

### Requirement: Character Sheet presents audited Grace controls without cross-character mutation
The Character Sheet SHALL present Grace's explicit current-character costs, recovery, usages, tokens, sourced rolls, Duality rerolls, placement rules, and permanent-Vault disposition through generic controls. Ally and target effects SHALL remain complete official text and SHALL NOT be represented as mutations of another character, adversary, or card collection.

#### Scenario: Player inspects Master of The Craft
- **WHEN** the character owns Master of The Craft
- **THEN** the card remains permanently in the Vault with complete canonical Experience benefit text, no Recall or Loadout action, and the chosen Experiences with the bonus each receives

#### Scenario: Player chooses the Experiences of Master of The Craft
- **WHEN** the player opens the card's choice from the Vault
- **THEN** a bounded choice lists the character's Experiences by name, states what the current selection grants, applies nothing until confirmed, allows cancelling, and after confirmation the Sheet's Experiences show the new modifiers

The Experience choice SHALL use the same bounded-choice control as other permanent multi-choice benefits; this UI requirement SHALL NOT define a second selection model.

#### Scenario: Player uses Never Upstaged
- **WHEN** Never Upstaged has 4 current tokens
- **THEN** the tracker shows 4 with its `−/+` and no maximum, every damage the Sheet shows adds 20 named with Never Upstaged, and the card offers no control that spends tokens

#### Scenario: Never Upstaged holds no token
- **WHEN** Never Upstaged has no token
- **THEN** no damage on the Sheet adds or names anything for the card

#### Scenario: Player invokes Share The Burden
- **WHEN** the player selects 2 transferred Stress and confirms the action
- **THEN** the UI previews Mark 2 own Stress and Gain 2 own Hope, submits one atomic resource action, and creates no ally selector or ally resource record

#### Scenario: Player views Notorious
- **WHEN** the character owns Notorious
- **THEN** its text and Mark 1 Stress action appear in always-active Features rather than Domain Effects, with no duplicate character feature record

### Requirement: Character Sheet presents audited Midnight controls without scene simulation
The Character Sheet SHALL present Midnight's approved Hope/Stress operations, Spellcast, Feature, and Damage Rolls, correctable tokens, selected token spending, Duality transformation, usages, charged reminders, and persistent current-character immunity declarations. It SHALL NOT automate low light, darkness, Hidden, Vulnerable, Restrained, Silenced, positions, GM Countdowns, GM Fear, targets, or external damage application.

#### Scenario: Player uses Spellcharge
- **WHEN** Spellcharge has 4 current tokens and 3 spend tokens are selected
- **THEN** one `Spend Tokens and Roll` control previews `3d6`, produces that sourced Feature Roll with no bonus on confirmation, leaves 1 current token, and resets the selection to zero without presenting a Damage Roll

#### Scenario: Player uses Twilight Toll
- **WHEN** Twilight Toll has 4 current tokens and 3 spend tokens are selected
- **THEN** one `Spend Tokens and Roll` control previews `3d12`, produces that sourced Feature Roll with no bonus on confirmation, leaves 1 current token, and resets the selection to zero

#### Scenario: Player rolls Night Terror damage
- **WHEN** the player selects a stolen-Fear dice count from 1 through 12
- **THEN** the UI offers a sourced `Nd6` Damage Roll and keeps its correctable Long Rest use independent from that roll

#### Scenario: Player controls Spectral mode
- **WHEN** Specter of The Dark is active
- **THEN** the UI shows the correctable Spectral toggle and physical-immunity warning while leaving floating, passage, visibility, targets, the ending action, and typed damage enforcement outside this increment

### Requirement: Character Sheet presents audited Sage controls without entity simulation
The Character Sheet SHALL present Sage's approved Spellcast, Feature, and Damage Rolls; explicit Hope, Stress, Hit Point, and Armor Slot operations; correctable usages, tokens, counters, and transformation reminders; and owned-domain-derived state through shared controls. It SHALL NOT create tracked creatures, familiars, steeds, sprites, stalks, barriers, structures, positions, targets, conditions, external damage, or inferred success.

#### Scenario: Player inspects Corrosive Projectile
- **WHEN** current Proficiency is 4
- **THEN** the UI labels its sourced Damage Roll `4d6+4`, offers a bounded selected Stress cost with minimum 2, and creates no Corroded target record

#### Scenario: Player transforms with Force of Nature
- **WHEN** the player turns the Transformed switch on
- **THEN** the switch showed its 1 Stress cost and marks it, Spend 1 Hope and Clear 1 Armor Slot controls become available, every damage the Sheet shows adds 10 named with Force of Nature, and Restrained immunity and ending remain complete official guidance

#### Scenario: Player conjures Armored Beetles
- **WHEN** Conjure Swarm is shown with its Armored Beetles Active switch off
- **THEN** the switch shows 1 Stress, turning it on marks it, and the card offers no separate Mark 1 Stress button

#### Scenario: Player turns a Sage switch off
- **WHEN** the player turns Transformed or Armored Beetles Active off
- **THEN** only the switch changes and no Stress is cleared

#### Scenario: Player adjusts Fane tokens
- **WHEN** Fane of The Wilds is active after a Long Rest
- **THEN** its unbounded nonnegative Current Tokens expose accessible correction and spend controls without displaying a fabricated maximum

### Requirement: Character Sheet presents audited Splendor controls without cross-character mutation
The Character Sheet SHALL present Splendor's approved Spellcast, Feature, and Damage Rolls; explicit current-character resources and recovery; correctable usages, tokens, step dice, charged modes, and targetless reminders; and deterministic sourced statistics through shared controls. It SHALL NOT select or mutate allies, corpses, external Hit Points or Stress, conditions, incoming severity, GM answers, or roll outcomes.

#### Scenario: Player charges Smite
- **WHEN** Smite is available
- **THEN** the UI presents Spend 3 Hope, a correctable once-per-rest use, and a correctable Charged toggle without claiming that a later weapon attack succeeded or its damage was doubled

#### Scenario: Player maintains Life Ward
- **WHEN** Ward Active is enabled
- **THEN** the UI displays a targetless correctable reminder and complete ending guidance without an ally selector or Death Move mutation

#### Scenario: Voice of Reason is active
- **WHEN** all resolved Stress slots are marked
- **THEN** the derived-effects explanation identifies Voice of Reason's +1 Damage Roll Proficiency and does not display a global Proficiency increase

### Requirement: Character Sheet presents audited Valor controls without duplicate combat rolls
The Character Sheet SHALL present Valor's current-character resources and recovery, correctable usages and modes, equipment-conditioned statistics, and approved Feature and Damage Rolls through generic controls. It SHALL preserve ordinary Trait Rolls and weapon attacks in their shared Character Sheet surfaces and SHALL NOT automate allies, adversaries, movement, conditions, incoming severity, successful-hit interpretation, or result-driven Vault movement. A placement in the Vault that a card's text states without condition is part of the confirmed action and not result-driven.

#### Scenario: Player equips Armor with Bare Bones
- **WHEN** Armor becomes equipped
- **THEN** the Bare Bones derived-stat explanation disappears and the card shows no manual unarmored toggle

#### Scenario: Player activates Full Surge
- **WHEN** Full Surge is confirmed
- **THEN** the UI presents the 3 Stress cost, independently correctable Long Rest use and active toggle, and sourced +2 modifiers for all six traits

#### Scenario: Player corrects Full Surge after a rest
- **WHEN** the active toggle has cleared at the next rest
- **THEN** the six trait modifiers are absent while the use control reflects whether a Long Rest actually refreshed it

#### Scenario: Player rolls Unbreakable
- **WHEN** Unbreakable is active
- **THEN** the UI presents one `1d6` Feature Roll with no final-Hit-Point gate or result-processing control; pressing it opens the dice interface and the card is then shown in the Vault, with no Hit Point cleared

### Requirement: Character Sheet UI preserves stable composition facades
The Character Sheet UI SHALL preserve `CharacterCardsPanel` and
`PlayerCharacterSheet` as supported component facades while their internal
presentation and interaction responsibilities are divided into cohesive
modules. `PlayerCharacterSheet` SHALL preserve its controlled and uncontrolled
usage and its `cardsContent` composition slot. Existing consumers SHALL NOT be
required to import internal section or control modules.

#### Scenario: Existing page composes the card panel
- **WHEN** an existing page supplies the Character Sheet data, optional update callback, and `CharacterCardsPanel` through `cardsContent`
- **THEN** it renders the same Character Sheet and card workspace through the supported facade imports without adopting internal module paths

#### Scenario: Character Sheet is rendered without a mutation callback
- **WHEN** a preview consumer renders `PlayerCharacterSheet` in uncontrolled mode
- **THEN** its local equipment and marked-resource interactions remain available without creating an independent persisted character record

### Requirement: Character Sheet modules retain explicit state and command boundaries
The Character Sheet UI SHALL pass immutable view data, transient feedback,
lifecycle state, and typed mutation commands through focused explicit
interfaces. Extracted card, sheet, Beastform, and Ranger Companion components
SHALL NOT read or write browser persistence, introduce global Character Sheet
state, or persist independent copies of canonical character data. All committed
changes SHALL continue through the single character-state container.

#### Scenario: Card state correction is confirmed
- **WHEN** the player corrects an active card token, usage, mode, or stored result from an extracted state control
- **THEN** the control submits a typed command through the character-state container and renders only the runtime-validated persisted result

#### Scenario: Ranger Companion panel is composed
- **WHEN** an eligible character renders the extracted Ranger Companion panel
- **THEN** the panel receives its explicit view model and commands without gaining direct storage access or expanding generic card article dependencies

### Requirement: Extracted controls use authoritative runtime decisions
Extracted Character Sheet UI modules SHALL use the supported card-runtime
facades for action availability, resolved bounds, numeric expressions, resource
capacity, derived statistics, lifecycle behavior, Beastform rules, and Ranger
Companion rules. Presentation helpers SHALL NOT duplicate or approximate those
decisions. Runtime validation SHALL remain authoritative when any command is
submitted.

#### Scenario: Persisted state changes while an action form is open
- **WHEN** an action appeared available before an unrelated character-state update but the submitted command is no longer valid
- **THEN** the extracted control reports the runtime's recoverable rejection and commits no partial character, card, resource, roll, or lifecycle mutation

#### Scenario: Shared bounded state is displayed
- **WHEN** an extracted state control renders a token pool whose capacity is derived from current character and card state
- **THEN** its displayed bounds and enabled correction paths come from the same runtime rule used to validate the submitted mutation

### Requirement: Interactive Character Sheet behavior has DOM and keyboard regressions
Every reusable interactive card or Character Sheet control SHALL have
behavior-focused DOM coverage for its player-visible state changes and keyboard
operation. Static server-rendered markup assertions MAY provide presentation
smoke coverage but SHALL NOT be the only regression for actions, selections,
state correction, lifecycle controls, Recall, Beastform, or Ranger Companion.
Interaction tests SHALL exercise the supported component facades or focused
public control contract rather than private hook state.

#### Scenario: Keyboard user executes a bounded token action
- **WHEN** a keyboard user focuses the spend selector, chooses a runtime-valid amount, and confirms the action
- **THEN** the test observes the accessible control state, submitted typed command, resulting persisted value, and selector reset through rendered DOM behavior

#### Scenario: Disabled action explains its state
- **WHEN** an action is unavailable because its runtime requirements are not satisfied
- **THEN** the DOM regression verifies that the action cannot be activated by keyboard and that its recoverable reason is visible and programmatically associated where required

### Requirement: Character Sheet refactor preserves responsive and visual behavior
The Character Sheet SHALL preserve player-visible content, accessible names, minimum touch targets, and mobile-first responsive behavior within the organization defined by the character-sheet-layout capability, which replaces the previous section order. The sheet's modules, tabs, card carousels, floating modules, Beastform, and Ranger Companion SHALL remain operable without horizontal page overflow at the established narrow viewport. Component extraction SHALL NOT introduce an additional loading state or speculative lazy boundary.

#### Scenario: Complete Character Sheet is inspected after extraction
- **WHEN** representative mobile and desktop Character Sheets are compared before and after a refactor that does not change the layout capability
- **THEN** identity, statistics, resources, attacks, equipment, cards, controls, and special panels preserve their content and interaction hierarchy without unintended visual or mechanical changes

#### Scenario: Special panel appears on mobile
- **WHEN** Beastform or Ranger Companion content is applicable at a 390 px viewport
- **THEN** the composed panel remains readable and keyboard operable without horizontal page scrolling or a new asynchronous loading transition

### Requirement: Character Sheet and Builder share character-specific navigation
The Character Sheet SHALL be addressable at `/personaje/[characterId]` and its initial Builder SHALL be addressable at `/personaje/[characterId]/crear`, where `characterId` is the record's UUIDv7. Both views SHALL expose reciprocal navigation for the same character, and the Sheet link SHALL remain usable regardless of pending or rules-invalid assessment. The `/personaje` entry SHALL resolve an existing record or the canonical reference experience without causing a character-specific route to fall back to a different record.

#### Scenario: Move from Builder to Sheet
- **WHEN** a partial character with pending Class and Equipment choices follows the Character Sheet link
- **THEN** navigation opens `/personaje/[that-characterId]` and renders the same partial record

#### Scenario: Move from Sheet to Builder
- **WHEN** the player follows the edit or Builder link from a character-specific Sheet
- **THEN** navigation opens `/personaje/[that-characterId]/crear` without changing the record

#### Scenario: Character ID is valid but missing locally
- **WHEN** a character-specific Sheet or Builder route names a valid UUIDv7 absent from the repository
- **THEN** the view presents a recoverable missing-character state and does not render the first stored or reference character

### Requirement: Builder and Sheet expose non-blocking Level Up navigation
The character-specific Builder SHALL expose a Level Up section for the same `PlayerCharacterRecord`, and the selected attained Level SHALL be addressable through URL state without becoming persisted character data. Every Level, Builder section, and reciprocal Character Sheet link SHALL remain operable while the build is pending or contains a preserved downstream conflict.

#### Scenario: Deep-link to an incomplete Level
- **WHEN** a Level 7 character opens its Builder Level Up URL for Level 5
- **THEN** Level 5 requirements and current choices render for that exact character without requiring Levels 2 through 4 to be complete

#### Scenario: Open the Sheet from an invalid Level
- **WHEN** an earlier Class correction leaves the selected Level with an ineligible preserved Domain Card and the player follows the Character Sheet link
- **THEN** the same character Sheet opens and retains access to the rule-conflict explanation

### Requirement: Progression UI keeps every current choice editable
Each Level panel SHALL expose its applicable Tier achievement, Advancement choices and subchoices, and normal Domain Card slot with current values and explicit replace or clear controls. Complete panels SHALL remain editable. Selectors SHALL expose legal choices for the exact Level and explain why unavailable options fail their minimum Tier, per-Tier mark, point-budget, sequence, mutual-exclusion, Domain, or card-Level rule. Confirmation SHALL revalidate the choice and SHALL NOT disable unrelated controls when it is rejected.

#### Scenario: Reject an unavailable Advancement
- **WHEN** the player attempts to confirm an option that conflicts with the Level's Tier or remaining point budget
- **THEN** the prior value remains unchanged, an accessible rule message is announced, and navigation remains available

### Requirement: Mixed Ancestry renders as one actionable card
The Character Sheet SHALL render one ancestry presentation for a composed Mixed Ancestry, including its player-authored or fallback identity, both canonical source labels, top or bottom position, localized official text, coverage status, and standard controls for exactly the selected features. The UI SHALL NOT render the two source definitions as separate owned cards or expose controls from unselected source features.

#### Scenario: Mixed feature has a correctable use
- **WHEN** a selected ancestry feature declares an editable use tracker
- **THEN** the composed card renders the standard accessible use control and persists changes to the composed instance

### Requirement: Spellcast source choice uses one contextual dice selector
Invoking a sourced Spellcast Roll SHALL delegate source choice to the shared dice interface rather than adding a Character Sheet toggle or duplicating selectors inside spell cards. With one source, the interface SHALL identify and use it directly. With multiple sources, it SHALL present a per-roll radio-group or equivalent single-choice control containing each Trait, resolved modifier, and Foundation provenance; the unique highest value SHALL be preselected and labeled as the recommendation, while a highest-value tie SHALL require explicit choice. Confirmation SHALL launch the roll with the selected provenance, and cancellation SHALL launch no roll and mutate no character or card state.

#### Scenario: Unique highest source is recommended
- **WHEN** a Spellcast Roll is invoked with `Strength +3` and `Instinct +1` sources
- **THEN** the shared selector opens with `Strength +3` recommended and selected while keeping `Instinct +1` available before confirmation

#### Scenario: Tied highest sources require choice
- **WHEN** a Spellcast Roll is invoked with two highest sources at `+2`
- **THEN** the selector gives neither Foundation silent precedence and requires the player to choose one before enabling roll confirmation

#### Scenario: Next roll resolves sources again
- **WHEN** the player used a lower source on the prior Spellcast Roll and invokes another Spellcast Roll
- **THEN** the interface derives current sources again and does not persist the prior per-roll selection as a global or per-card preference

### Requirement: Progression and Mixed Ancestry remain responsive and accessible
The Level Up workspace and Mixed Ancestry authoring and presentation SHALL use semantic controls, associated labels, visible keyboard focus, announced status changes, touch targets of at least 44 by 44 CSS pixels, and layouts without horizontal page scrolling at the established mobile viewport. Choice summaries and rule conflicts SHALL remain understandable without color alone.

#### Scenario: Edit Mixed Ancestry on mobile
- **WHEN** the Heritage section is used at a 390 px viewport
- **THEN** both positioned source selectors, custom name, source details, validation, and confirmation remain readable and keyboard operable without horizontal page scrolling

### Requirement: Card controls stay usable when a derived value is unresolved
When a card state's bound, a displayed roll's dice count or modifier, an action amount, or an input range depends on a Trait or Spellcast trait that the character has not resolved, the Character Sheet SHALL still render. The affected control SHALL show the stored value, SHALL state in the interface language that Traits must be assigned, SHALL link to the Builder's Traits section, and SHALL NOT display an invented bound or count. Mutations that need the unresolved value SHALL be disabled with that reason, while decrement and clear corrections that validation allows SHALL remain available. Other controls and cards SHALL be unaffected, and the control SHALL resolve normally once the Traits are assigned.

#### Scenario: Seraph without Traits
- **WHEN** a Seraph whose Traits are unassigned opens the Character Sheet
- **THEN** the Sheet renders, Prayer Dice shows its stored dice with a notice to assign Traits, and its refill is disabled with that reason

#### Scenario: Token pool with a Trait-derived maximum
- **WHEN** a character without Traits has Thorn Skin in the Loadout with tokens stored
- **THEN** the stored tokens are shown, removing a token remains possible, adding one is disabled with the notice, and no maximum is displayed

#### Scenario: Roll with a Trait-derived dice count
- **WHEN** a character without Traits views Banish
- **THEN** the Feature Roll is shown as unavailable with the notice instead of a dice expression, and the rest of the card is usable

#### Scenario: Traits are assigned afterwards
- **WHEN** the player assigns Traits and returns to the Sheet
- **THEN** the same controls show their resolved bounds and are enabled

### Requirement: A render failure is contained
A card that fails to render SHALL be replaced by a localized notice naming the card while every other card and Sheet section remains usable. A failure outside a card SHALL show a Character Sheet error screen in the interface language with a retry control and a link to the character's Builder, instead of the framework's generic error page.

#### Scenario: One card fails
- **WHEN** one card in the Loadout throws while rendering
- **THEN** that card shows the notice and the remaining cards, resources, and statistics stay interactive

#### Scenario: The Sheet itself fails
- **WHEN** the Character Sheet route throws while rendering
- **THEN** the player sees the localized error screen with retry and the Builder link

### Requirement: Character Sheet manages the Shapeshifter form in a floating module
The Shapeshifter card on the Character Sheet SHALL state the form in effect: the original form with the birth Ancestry's name, or the assumed Ancestry and feature. It SHALL offer one Change Shape control that opens an accessible floating module instead of an inline selector. The module SHALL list every canonical Ancestry, SHALL show the complete rules text of each feature of the Ancestry being inspected, SHALL require exactly one feature to be chosen before the confirm control is enabled, and SHALL keep the official rest and downtime-move wording visible. While a form is assumed, the module SHALL additionally offer returning to the original form. Inspecting Ancestries or features SHALL NOT change the record; confirming SHALL apply atomically and close the module; Cancel, the close control, and Escape SHALL leave the record unchanged; and focus SHALL return to the Change Shape control. While a form is assumed, the birth Ancestry card SHALL keep showing its features marked as suspended, and the character's Heritage SHALL keep naming the birth Ancestry alongside the assumed one. The module SHALL be usable by keyboard and touch with at least 44-pixel targets and SHALL NOT overflow horizontally at a 390-pixel viewport.

#### Scenario: Open the module in original form
- **WHEN** a Shapeshifter in original form activates Change Shape
- **THEN** the module opens with no Ancestry feature preselected, the confirm control disabled, and no option to return to the original form

#### Scenario: Inspect before confirming
- **WHEN** the player selects different Ancestries and features in the module without confirming
- **THEN** each selection shows its complete feature text and the sheet behind it keeps its saved form

#### Scenario: Confirm an assumed form
- **WHEN** the player chooses an Ancestry feature and confirms
- **THEN** the module closes, focus returns to Change Shape, the Shapeshifter card names the assumed Ancestry and feature, and the birth Ancestry card marks its features as suspended

#### Scenario: Cancel the module
- **WHEN** the player presses Escape with a different feature highlighted
- **THEN** the module closes and the form in effect is unchanged

#### Scenario: Return from the module
- **WHEN** a Shapeshifter in an assumed form chooses to return to the original form
- **THEN** the card states the original form and the birth Ancestry's features are no longer marked as suspended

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

### Requirement: Card controls are labelled in the language the card is served in
The Sheet SHALL name every control of a card (action, state, option, input, alternative, external result, feature) from the card's labels in the language the card is served in, and SHALL NOT derive a label from an internal identifier in a component. Shared terms shown with a card's controls (roll types, damage types, traits, Difficulty, Evasion, the party an external result is for) SHALL come from one vocabulary that follows the localization glossary, in that same language. A card served in English, including one that falls back, SHALL show English labels and English shared terms. The same SHALL hold for the Beastform module per form and for the Companion module's Loyal Friend, found by its identifier.

#### Scenario: Translated card
- **WHEN** a card is served in Spanish
- **THEN** its buttons, switches, check boxes, option boxes, inputs, use marks, error messages that name a state, and rest summary read the Spanish labels

#### Scenario: Untranslated card in a Spanish interface
- **WHEN** the interface is in Spanish and a card has no Spanish version
- **THEN** every label and shared term of that card reads in English, as before this change

#### Scenario: Composed card
- **WHEN** a card holds a feature of another card (the bottom feature of a Mixed Ancestry, the feature of an assumed Shapeshifter form)
- **THEN** that feature's name and control labels are read from the card that owns the feature

#### Scenario: English is unchanged
- **WHEN** the interface is in English
- **THEN** every label reads as it did before this change, except that an external result for the GM reads "GM"

### Requirement: A translated card shows its English name
A card shown in a language other than English SHALL show its English name as smaller secondary text with the translated name: under it on the card template and in detail views, and after it in rows and plain lists. A picker's search SHALL match either name. A card shown in English SHALL show one name, and so SHALL a Mixed Ancestry, whose name is the player's own. A subclass card's English name SHALL be shortened the way its translated name is.

#### Scenario: Card on the Sheet
- **WHEN** a card is served in Spanish
- **THEN** its title shows the Spanish name and, under it, the English name marked as English text

#### Scenario: Search by the English name
- **WHEN** a player types the English name of a translated card in the extra card picker
- **THEN** the card is listed

#### Scenario: English card
- **WHEN** a card is served in English
- **THEN** it shows its name once

### Requirement: The Vault's Domain filter is shown in the interface language
The Vault's Domain filter SHALL show each Domain's name in the interface language while keeping the stored English value.

#### Scenario: Spanish interface
- **WHEN** the interface is in Spanish and the character holds Midnight cards
- **THEN** the filter offers "Medianoche" and filtering by it shows the Midnight cards

### Requirement: Rules text on the Sheet is rendered
A card's rules text on the Sheet SHALL render its lists, emphasis, and notes. It SHALL NOT show Markdown source characters.

#### Scenario: A card with a list of options
- **WHEN** a card whose rules text holds a bulleted list with emphasised option names is shown on the Sheet
- **THEN** the options appear as a list with emphasised names and no leading hyphens or asterisks

### Requirement: An action with several options is one module of check boxes
When an action declares that it takes several of its alternatives, the card SHALL offer one control that opens a floating module listing every alternative as a check box. The player SHALL be able to pick any number of distinct alternatives from one to all of them, and applying SHALL submit them as one action. With none picked, or when the character cannot pay for the pick, the module SHALL NOT apply and SHALL name the reason as text. The control SHALL be derived from the action's declaration and SHALL NOT depend on the card's identity.

#### Scenario: Champion's Edge
- **WHEN** the player opens Champion's Edge
- **THEN** the module shows three check boxes (clear a Hit Point, clear an Armor Slot, the target marks an additional Hit Point), and applying it with two picked spends 2 Hope

#### Scenario: More picked than the character can pay
- **WHEN** a character with 1 Hope picks two boxes
- **THEN** the module cannot be applied and names the Hope as the reason

#### Scenario: Nothing picked
- **WHEN** no box is picked
- **THEN** the module cannot be applied

### Requirement: An action that asks for an Experience lists the character's Experiences
When an action declares a choice of Experience, its control SHALL list the character's Experiences by name and modifier and SHALL NOT apply until one is chosen. Adept is the reviewed case: the control shows no number to enter.

#### Scenario: Adept
- **WHEN** a Wizard with the Experiences "Scholar +2" and "Traveler +2" opens Adept
- **THEN** the control lists both, and applying it with Scholar chosen marks 1 Stress and adds Scholar at +4 to the roll being prepared in the dice interface

### Requirement: Dice a rule adds to another roll are shown as a Feature Roll
The Character Sheet SHALL show dice that a card's rule adds to another roll as a Feature Roll of the card, with no bonus, and SHALL NOT show them as a Damage Roll or claim that they are the qualifying attack's complete damage: the player rolls them and adds them. A damage of the card's own SHALL stay a Damage Roll.

#### Scenario: Compare Confusing Aura and Spellcharge
- **WHEN** Confusing Aura has 3 layers and Spellcharge spends 3 tokens
- **THEN** Confusing Aura presents a `3d6` Feature Roll and Spellcharge presents one `Spend Tokens and Roll` control that previews and requests a sourced `3d6` Feature Roll

#### Scenario: A character with a bonus to damage rolls
- **WHEN** a character with +1 to damage rolls spends 2 Twilight Toll tokens
- **THEN** the dice interface opens with `2d12` and no bonus


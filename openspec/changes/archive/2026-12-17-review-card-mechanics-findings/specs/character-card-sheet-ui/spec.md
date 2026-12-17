## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Character Sheet presents corrected Class controls
The Character Sheet SHALL expose the Bard's single level/card-upgraded Rally Die as a roll that is free and available whether or not the once-per-session use is marked, show that use as its own correctable check box which the player marks when giving out the dice, preserve Rally destinations and outcomes as official guidance, expose Prayer Dice as an editable pool of stored dice with no per-destination actions, enforce the Long Rest change window for Strange Patterns, and offer corrected Class actions without asking the player to confirm their trigger. Generic card controls SHALL be reused when they can express the behavior accessibly.

#### Scenario: Change Strange Patterns during play
- **WHEN** the player attempts to change the selected number outside the Long Rest window
- **THEN** the control is disabled with an accessible explanation and the prior value remains selected

#### Scenario: Roll the Rally Die after giving out the dice
- **WHEN** the Bard has marked the once-per-session Rally check box and presses the Rally Die
- **THEN** the die is rolled and the check box stays marked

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

### Requirement: Character Sheet omits duplicate Trait and weapon rolls from cards
The Character Sheet SHALL NOT render a card action for an ordinary Agility, Strength, Finesse, Instinct, Presence, or Knowledge Roll or for an ordinary equipped-weapon attack mentioned by a feature. It SHALL keep the complete rules text visible and present only the feature's independently confirmed costs, uses, unique rolls, or owned state. A feature's own attack made with a stated trait is an Attack Roll of the card and MAY be offered beside its damage. A feature whose rule changes how a Trait Roll is built MAY prepare that roll from its card when the owner has approved it; Sage-Touched's doubled Agility or Instinct is the reviewed case.

#### Scenario: Ground Pound is displayed
- **WHEN** the player inspects Ground Pound
- **THEN** the feature shows its Hope-cost control, its Attack Roll with Strength, and its `4d10+8` physical Damage Roll, and no Reaction Roll button

#### Scenario: Sage-Touched prepares its doubled roll
- **WHEN** the player inspects Sage-Touched with four Sage cards in the Loadout
- **THEN** the card offers Agility and Instinct, and confirming one opens the dice interface with a Duality Roll prepared at double that trait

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

## REMOVED Requirements

### Requirement: Character Sheet distinguishes Feature Rolls from added damage guidance
**Reason**: It required dice added to an existing Damage Roll to be an "added-damage Damage Roll". The owner decided on 2026-12-16 that dice a rule adds to another roll are a Feature Roll and take no bonus (Chokehold, Spellcharge, Twilight Toll).
**Migration**: Replaced by "Dice a rule adds to another roll are shown as a Feature Roll" in this capability.

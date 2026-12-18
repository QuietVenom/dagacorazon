# character-sheet-layout Specification

## Purpose
Define how the Character Sheet is laid out and what its own controls do: the fixed desktop shell and the phone layout, the State, Traits, and Action modules, the tabs, the roll buttons that prepare a roll and resolve nothing, the Conditions block, the breakdown of every number with its sources, Scars, the inventory with its manager and custom objects, the unarmed attack, declared equipment bonuses and switches, and the lists of the character desk. It is the reference implementation of the app's visual language.
## Requirements
### Requirement: The Character Sheet records play and never edits the build
The Character Sheet SHALL render as controls only state that records what happened at the table: Hit Points, Stress, Hope, Armor Slots, feature uses, tokens, counters, stored dice, modes and toggles, Companion Stress and availability, equipping, gold, starting supplies, the Shapeshifter and Beastform state, reminder notes, and choices that belong to a single roll. Every such control SHALL remain correctable within its runtime bounds. Decisions that define the character SHALL be displayed read-only on the Sheet and SHALL be editable only in the Builder: character and Companion Experiences, the Companion's name, animal, attack description and damage type, Companion training and its targets or branches, identity, Heritage, Class, Subclass, Domains, narrative text, and every level-up choice. A value SHALL NOT be both editable on the Sheet and linked to the Builder for editing.

#### Scenario: Build value shown on the Sheet
- **WHEN** a Beastbound character opens the Companion on the Sheet
- **THEN** the Companion's name, animal, attack, Experiences, and training are shown as text with no input, select, add, or remove control

#### Scenario: Play mark stays correctable
- **WHEN** the player marks a Stress by mistake
- **THEN** the Sheet lets the player clear it again within the resolved bounds

#### Scenario: Accidental tap cannot change a level-up choice
- **WHEN** the player taps any element of the Sheet during play
- **THEN** no Companion training, Experience, or other level-up choice is added, removed, or changed

### Requirement: The Sheet follows the layout prototype
The Sheet SHALL follow the layout, proportions, typography, and colors of the owner's prototype kept in `content/character-sheet-layout-prototype/` and described element by element in its `SPEC.md`. From 901 pixels wide it SHALL be composed of a State module in a left column and, in the right column from top to bottom, a Traits module, an Action module, and a Cards area that takes the remaining height. The State module, the Traits module, the Action module, and the Cards area SHALL each be drawn in the gold frame with corner diamonds, with enough space between neighbouring frames that their corner diamonds do not touch. Colors SHALL come from theme tokens. Where the Sheet has content the prototype does not show, that content SHALL use the same tokens and primitives. A difference from the prototype that remains SHALL be recorded with its reason.

#### Scenario: Compare with the prototype
- **WHEN** the prototype's character is opened on the Sheet at 1440 by 900 pixels in Spanish
- **THEN** each view shows the same blocks in the same places, sizes, and order as the prototype's standalone page

#### Scenario: Content the prototype does not show
- **WHEN** a character has a card with tokens, stored dice, or a mode
- **THEN** those controls are drawn with the prototype's readout boxes, steppers, and buttons

### Requirement: The page does not scroll at desktop sizes
In a window at least 800 pixels tall, or an upright window (taller than wide) at least 620 pixels tall, the Sheet SHALL fill the window below the site navigation and the page SHALL NOT scroll vertically or horizontally, in the desktop layout from the app's frontier of 1366 pixels wide and in the phone layout below that. In a shorter window the page SHALL scroll vertically, a card SHALL keep its minimum height, and no module SHALL be squeezed to fit. Content that does not fit SHALL scroll inside its own region: the State module, a carousel track horizontally, a card's body text, the gold sub-module, a Details column, and the Companion tab. Nothing that belongs to the Sheet SHALL be reachable only by scrolling the page.

#### Scenario: Reference window
- **WHEN** a Level 10 character is opened at 1440 by 900 pixels on any tab
- **THEN** the page has no vertical scroll and every module is visible

#### Scenario: Short window
- **WHEN** the window is 1440 by 800 pixels
- **THEN** the State module scrolls inside its frame, a card is at least 300 pixels tall, and the page does not scroll

#### Scenario: Window too short to hold the Sheet
- **WHEN** the window is 1440 by 700 pixels
- **THEN** the Sheet shows its desktop layout, the page scrolls, and a card is at its minimum height

#### Scenario: Long card text
- **WHEN** a feature's text is taller than its card
- **THEN** the text scrolls inside the card and the card's controls and footer stay visible

### Requirement: The State module holds identity and vitals once
The State module SHALL show, in this order: the character's name, the Class, Subclass, and Heritage line, and the Level with its Tier; the "Edit character" link and the rest control; Proficiency as pips; Hope; the damage thresholds; Hit Points, Stress, and Armor Slots; the Experiences with their modifiers as read-only values; and the save status. Hope, Hit Points, Stress, and Armor Slots SHALL each appear once on the Sheet, as a row with the marked and total count, one pip per slot, and a clear control and a mark control that respect the resolved minimum and maximum and are disabled at the limit. From 901 pixels wide the State module SHALL remain visible on every tab, so any of the four can be marked or cleared with one activation. Short Rest, Long Rest, and the session controls SHALL be opened from the rest control. The assessment notice for a pending or rules-invalid build SHALL be shown in the State module. The results of actions (notices, errors, reminders, and what the table must resolve) SHALL be shown as toasts: short messages over the page, outside the layout, visible from every tab, that the player can close and that leave by themselves. A toast that reports why something could not be applied SHALL be red and announced at once; other toasts SHALL be announced politely.

#### Scenario: Mark a Hit Point while reading a card
- **WHEN** the player is on any tab of the Cards area and takes damage
- **THEN** one press of the Hit Points mark control marks one Hit Point and the count and pips update

#### Scenario: Limit reached
- **WHEN** Hope is at its maximum
- **THEN** the gain control is disabled and the spend control is enabled

#### Scenario: No duplicate vitals
- **WHEN** the Sheet is shown on any tab
- **THEN** Hit Points, Stress, Hope, and Armor Slots each appear in exactly one place

#### Scenario: Rest from the State module
- **WHEN** the player activates the rest control
- **THEN** the rest module opens as a floating module and completing a rest runs the same transition as before

#### Scenario: Action feedback from another tab
- **WHEN** an action on the Companion tab is refused
- **THEN** its reason is shown in the State module without changing tab

### Requirement: Traits and the Action module show what is rolled every turn
The Traits module SHALL show the six Traits, each with its value, name, and verbs. The Action module SHALL show Evasion inside a triangle and the Armor Score inside a shield (a pentagon pointing down), each with its base value and modifiers available as a tooltip and as text for assistive technology. It SHALL always show a Primary and a Secondary weapon slot of one fixed size: an equipped weapon's slot shows the slot, name, range, attack modifier with its Trait, damage dice with their type, and feature text, and an empty slot says so. While a Beastform is active the form's attack SHALL occupy the Primary slot, with its attack modifier and damage, the Secondary slot SHALL be closed with the reason, and the equipped weapons SHALL NOT be listed. The module SHALL list only the Primary and Secondary slots: an attack an active card declares SHALL NOT appear here, because the card itself carries its roll controls. A resource effect of an equipped weapon SHALL keep its control in that weapon's slot; when the resource does not allow it the control is dimmed and activating it reports the reason as a red toast and applies nothing. A stat that receives an applied passive SHALL identify its source. Both modules SHALL remain visible on every tab from 901 pixels wide. Each Trait, and each attack and damage plate of a weapon or an active Beastform, SHALL be a control that prepares its roll in the shared dice interface: a Duality Roll with the resolved modifier for a Trait or an attack, and the Proficiency dice with the flat modifier and every applied damage bonus for damage. A damage expression the dice interface cannot represent SHALL keep a plate without a control. Preparing a roll SHALL change no character state, and no roll result SHALL change it. A damage bonus that equipment gives one weapon SHALL be added to that weapon's plate when the weapon reaches no farther than the bonus's range, and SHALL otherwise be neither added nor mentioned under that weapon. Each bonus added to a damage plate by a card, a condition, or equipment SHALL be named with its value and its source on the line of the weapon's range, cut with an ellipsis when the line does not hold them all, so the feature text below keeps its line; the breakdown lists every one. With no weapon in the Primary slot and no active Beastform, the Primary slot SHALL show the unarmed attack the SRD defines as one damage plate, Melee range and Proficiency d4 physical damage with every applied physical bonus, and SHALL say that the attack is rolled from the Traits with Strength or Finesse; it SHALL NOT offer an attack plate.

#### Scenario: Traits on every tab
- **WHEN** the Details tab is active
- **THEN** the six Traits with their values and the Action module are visible

#### Scenario: No primary weapon
- **WHEN** nothing is equipped in the Primary slot and no Beastform is active
- **THEN** the Primary slot shows the unarmed attack with its d4 damage plate and no attack plate

#### Scenario: Bonus named under the damage
- **WHEN** a card adds a bonus equal to the Level to a weapon's damage
- **THEN** the plate includes it and the bonus is named with its source beside the weapon's range

#### Scenario: Bonus out of range
- **WHEN** a secondary weapon gives a Melee bonus and the primary weapon reaches Far
- **THEN** the primary weapon's plate does not include the bonus and nothing mentions it there

#### Scenario: Equipped weapon
- **WHEN** a character has a primary weapon equipped
- **THEN** its cell shows the slot, the name, the attack modifier with its Trait, the damage dice with their type, and its feature text

#### Scenario: Beastform attack
- **WHEN** a Druid has an active Beastform
- **THEN** the Primary slot shows the form's attack, the Secondary slot is closed with the reason, and no weapon is listed

#### Scenario: No weapon equipped
- **WHEN** no weapon is equipped and no Beastform is active
- **THEN** the Primary and Secondary slots keep their size and each says it is empty

#### Scenario: Applied passive
- **WHEN** an equipped card or item changes Evasion
- **THEN** the Evasion tile shows the base value and the modifier

#### Scenario: Trait roll
- **WHEN** the player activates the Finesse trait
- **THEN** the dice interface opens with a Duality Roll labelled Finesse and the resolved Finesse modifier, and nothing on the Sheet changes

#### Scenario: Damage roll
- **WHEN** the player activates the damage plate of a primary weapon
- **THEN** the dice interface opens with the Proficiency dice of that weapon, its flat modifier, and the applied damage bonuses

#### Scenario: Melee bonus from the other weapon
- **WHEN** a Melee primary weapon is equipped with a secondary weapon whose feature adds 2 to primary weapon damage within Melee range
- **THEN** the primary weapon's damage plate includes the 2

#### Scenario: Melee bonus on a longer weapon
- **WHEN** the primary weapon's range is Far and the secondary weapon adds 2 to primary weapon damage within Melee range
- **THEN** the plate does not include the 2 and the slot names it as a bonus within Melee with its source

### Requirement: The Action module holds the character's conditions
The Action module SHALL show, before Evasion, one block that names the conditions the SRD defines for a character — Hidden, Restrained, and Vulnerable — each dim while off and gold while on. Activating the block SHALL open a floating module with one switch per condition, a Cancel control, and a Save control; only Save SHALL apply the selection. Conditions SHALL be stored in the character record, set and cleared only by the player, and never inferred from a roll or an outside event. A card rule that depends on one of these conditions SHALL read this shared condition and apply its declared modifiers while the condition is on; the card SHALL NOT keep its own toggle for it. On the phone layout the block SHALL take its own row so no condition name is cut.

#### Scenario: Turn a condition on
- **WHEN** the player opens the block, switches Vulnerable on, and saves
- **THEN** Vulnerable is shown in gold and the record stores it

#### Scenario: Cancel
- **WHEN** the player switches a condition and closes the module without saving
- **THEN** nothing changes

#### Scenario: A card reads the condition
- **WHEN** a Nightwalker with the Specialization card turns Vulnerable on
- **THEN** every damage plate adds the character's Level, and removes it when Vulnerable is turned off

### Requirement: Every derived number can show where it comes from
The Sheet SHALL offer a breakdown, usable by pointer, touch, and keyboard, as one floating module with a section for each group of derived numbers (defense, resources, Traits, rolls, Experiences), every number listed with the parts of its base value and each source with its value: Evasion, Armor Score, Armor Slots, the damage thresholds, Hit Points, Stress, Hope, Proficiency, the six Traits, for each kind of roll (action and reaction, attack, Spellcast, damage, physical damage) every bonus a roll of that kind receives, each equipped weapon's or active Beastform's attack and damage, the unarmed attack and damage, the Ranger Companion's Command, Attack, and damage, and the Experiences. A bonus to every action and reaction roll SHALL therefore be listed under attack rolls and under Spellcast Rolls, and a bonus to every damage roll under physical damage rolls; the Spellcast row SHALL say what a Spellcast Roll that is an attack adds; the damage rows SHALL name a bonus to Proficiency for damage. Every roll row SHALL be built from the same parts the roll is prepared with, and a bonus a piece of equipment or a card gives one weapon SHALL be named by that source under that weapon only. The base value SHALL be itemized by where it comes from: the starting or class value, the creation choice, each level-up with its Level, the equipped armor or the unarmored rule, and scars. Evasion, the Armor Score, each damage threshold, Proficiency, and the labels of Hit Points, Stress, Hope, and Armor Slots SHALL each open the module at their own section with their row marked; the Traits module SHALL carry an information control that opens the Traits section, because a Trait itself prepares a roll; a general Breakdown control SHALL open the first section. Once open, the player SHALL be free to move between sections. The module is informative: the only mark it changes is the scars count. A source that is a card SHALL be named by the card's and the feature's localized names. When a source sets a value instead of adding to it, the row SHALL start at that source and SHALL NOT list what it replaced.

#### Scenario: Open from a number
- **WHEN** the player activates the Major threshold
- **THEN** the breakdown opens at the defense section with the Major threshold row marked, and the other sections can be chosen

#### Scenario: Evasion with two sources
- **WHEN** a card and an armor both change Evasion and the player opens the breakdown
- **THEN** Evasion lists its base value, the card and feature by name with its value, and the armor with its value

#### Scenario: A bonus to every roll
- **WHEN** a Demigod opens the breakdown's rolls section
- **THEN** Gifted's +1 is listed under action and reaction rolls, attack rolls, Spellcast Rolls, damage rolls, and physical damage rolls, and each of those rows totals +1

#### Scenario: Unarmed
- **WHEN** the same character with Proficiency 6 has no weapon in the Primary slot and no active Beastform
- **THEN** a row for the unarmed damage shows 6d4+1 with the dice and Gifted's +1 as its parts

### Requirement: Scars cross out Hope slots
The Hope row of the breakdown SHALL hold the character's scars as a player-owned count with remove and add controls, from zero to the six Hope slots, and SHALL say what a scar does. Each scar SHALL lower the Hope maximum by one everywhere the Sheet shows or enforces it; adding a scar SHALL drop marked Hope that no longer fits. The Sheet SHALL never add a scar from a roll or any other event. Only the active, saved Sheet offers the controls.

#### Scenario: Mark a scar
- **WHEN** a character with 6 Hope marks a scar
- **THEN** the Hope maximum is 5, marked Hope is 5, and the breakdown lists the scar under Hope

#### Scenario: Restore a scar
- **WHEN** the player removes the scar
- **THEN** the Hope maximum is 6 again and marked Hope is unchanged

### Requirement: An Experience is applied to a roll from the Sheet
Each Experience in the State module SHALL be a control that spends the 1 Hope an Experience costs and adds its projected modifier, by name, to the roll prepared in the shared dice interface; with no roll prepared it SHALL prepare a Duality Roll carrying only that modifier. Activating the control is the player's confirmation of the cost. Without Hope the control SHALL apply nothing and report the reason.

#### Scenario: Experiences use Hope
- **WHEN** the player activates an Experience with Hope available
- **THEN** 1 Hope is spent and the Experience's modifier is added to the prepared roll, or a Duality Roll with only that modifier is prepared when none is

#### Scenario: Experience without Hope
- **WHEN** the player activates an Experience with no Hope
- **THEN** nothing changes and the reason is shown

### Requirement: The Cards area is organized in tabs
The Cards area SHALL present the tabs "Domain & Features", "Inventory", "Vault", and "Details", in that order, and a Companion tab only for a character with a Beastbound Companion, showing one tab's content at a time. The tab control SHALL expose tab semantics, SHALL be operable by keyboard with arrow keys, and SHALL show localized labels. The active tab SHALL be reflected in the URL with a stable English key, SHALL default to the Domain & Features tab on a desktop and to the Action view in the phone layout, and SHALL fall back to that default when the key is unknown or the tab is unavailable. Switching tabs SHALL NOT add a history entry and SHALL NOT change the character record. The sub-category of a tab and the Vault filters SHALL be kept while the player moves between tabs and SHALL NOT be stored in the URL or the character record.

#### Scenario: Open a tab from a link
- **WHEN** the Sheet is opened with the Vault tab key in the URL
- **THEN** the Vault tab is active and its content is shown

#### Scenario: Unavailable tab
- **WHEN** the URL names the Companion tab for a character without a Companion
- **THEN** the Domain & Features tab is shown

#### Scenario: Back leaves the Sheet
- **WHEN** the player switches tabs several times and then goes back in the browser
- **THEN** the browser leaves the Sheet instead of stepping through the tabs

#### Scenario: Keyboard navigation
- **WHEN** a keyboard user focuses the tab control and uses the arrow keys
- **THEN** focus moves between tabs and the selected tab's content is shown

#### Scenario: Sub-category is remembered
- **WHEN** the player selects Features, opens Inventory, and returns to Domain & Features
- **THEN** Features is still selected

### Requirement: Cards are shown complete in carousels
Domain Cards in the Loadout, always-active features, equipped items, inventory items, and Vault cards SHALL each be shown as a full card in a horizontal carousel. The always-active cards SHALL be ordered Ancestry, Community, Class, Subclass cards in the order they were obtained, then every other always-active card in the order it arrived. A card SHALL show a decorative watermark, its source or kind, its name, its complete official text, its controls, and a footer that ends with its position and the total. The watermark SHALL be an original drawing and SHALL NOT be an official domain symbol. Each active card and feature SHALL appear in exactly one carousel, and no feature SHALL be repeated as a separate list. A carousel SHALL scroll horizontally with snap positions, SHALL have previous and next controls that move one card, SHALL be operable by keyboard, SHALL return to its start when its list changes, SHALL respect reduced-motion preferences, and SHALL NOT cause the page to scroll horizontally. The Domain & Features tab SHALL offer the sub-categories Domain and Features, and the Inventory tab Equipped and Inventory, each with the number of cards it holds. The Sheet SHALL NOT have an inspector pane or a review mode.

#### Scenario: Read a card
- **WHEN** the player looks at a Loadout card
- **THEN** its complete official text is on the card without opening anything

#### Scenario: Move through the carousel
- **WHEN** the player activates the next control
- **THEN** the track moves one card and the following card is aligned to its start

#### Scenario: Each feature once
- **WHEN** a character has eight always-active features
- **THEN** the Features carousel holds eight cards, the count reads eight, and no other part of the Sheet lists them

#### Scenario: Features read in a fixed order
- **WHEN** the Features carousel shows a character's always-active cards
- **THEN** they read Ancestry, Community, Class, then the Subclass cards in the order they were obtained, then any other always-active card in the order it arrived

#### Scenario: Passive feature
- **WHEN** a feature has no action and no state
- **THEN** it is shown as a card with its text and no controls

#### Scenario: Change of list
- **WHEN** the player switches from Domain to Features
- **THEN** the track shows the first Features card

### Requirement: Card actions and state are operated on the card
A card SHALL show every action its definition declares as a control on the card. Activating an action is the player's confirmation: an action with a fixed cost and no further input SHALL run when activated, applying the cost within the resolved bounds. This holds whatever trigger the action declares: a floating module SHALL NOT open only to confirm an action that has nothing to fill in. An action that needs an amount, a choice between options, dice to roll, or other input SHALL open a floating module that collects it, and nothing SHALL be applied until the player completes it there. An action whose steps change dice SHALL open its floating module only while a roll made in the app is linked, because the module shows that roll; with no linked roll it runs when activated. A roll action SHALL open the shared dice interface. Every state a card declares (use marks, bounded counters, tokens, stored dice, step dice, modes, toggles, reminder notes) SHALL be shown on the card and SHALL be correctable there within its runtime bounds; a state of an active card SHALL NOT be static text. An action on a card that cannot be used now SHALL be dimmed and SHALL carry its specific reason as a description and a tooltip; activating it SHALL apply nothing and SHALL report that reason as a red toast, so the player learns what to do first without the card spending space on it. Other controls that cannot be used (a stepper at its bound, a confirmation inside a floating module) SHALL be disabled with their reason as text. The reasons SHALL be only those the Sheet owns. No action SHALL ask the player to confirm that its trigger occurred. The actions, costs, bounds, and results SHALL be the ones the card runtime already provides.

#### Scenario: Fixed cost runs with one press
- **WHEN** the player activates "Mark Stress" on a card that needs nothing else
- **THEN** one Stress is marked and the State module shows the new value

#### Scenario: Triggered action with only a cost
- **WHEN** the player activates an action that declares a trigger and only a fixed cost, such as Iron Will or Heart of a Poet
- **THEN** the cost is applied at once and no floating module opens

#### Scenario: Unavailable cost
- **WHEN** the same control is shown with every Stress slot marked
- **THEN** it is dimmed, its reason is available without a pointer, and activating it marks nothing and shows the reason as a red toast

#### Scenario: Action that needs input
- **WHEN** the player activates an action that requires choosing an amount or an option
- **THEN** a floating module opens on that action and nothing is applied until the player completes it

#### Scenario: Correct a use
- **WHEN** the player spends a once-per-rest use by mistake
- **THEN** the card's use tracker restores it

#### Scenario: Toggle a mode
- **WHEN** a feature declares a mode
- **THEN** the card shows whether it is active and lets the player switch it

#### Scenario: Permanent choice stays on its card
- **WHEN** the player opens the choice of a card with a permanent multiple choice such as Vitality
- **THEN** a floating module from that card lets the player change which options are chosen, and no other part of the Sheet offers that control

### Requirement: Beastform is chosen in a floating module from its card
For a Druid, the Class card in the Features carousel SHALL show the Beastform state (the active form or none) and a control to take a form. That control SHALL open the Beastform form in a floating module with the same options, validation, and result as before; closing it without confirming SHALL change nothing. With a form active, the card SHALL offer leaving the form and SHALL show the form's action uses with their restore controls. The Sheet SHALL NOT show a separate Beastform block.

#### Scenario: Take a form
- **WHEN** the player activates the control on the Druid card, chooses a form, and confirms
- **THEN** the module closes, the card shows the form, and the Action module and the projected statistics change as before

#### Scenario: Cancel
- **WHEN** the player opens the module and closes it without confirming
- **THEN** the character is unchanged and focus returns to the control

#### Scenario: Leave the form
- **WHEN** the player leaves the form from the card
- **THEN** the card shows no form and the weapons return to the Action module

### Requirement: Inventory shows items as cards with gold beside them
The Inventory tab SHALL show equipped items under Equipped and every other item under Inventory; an equipped item SHALL NOT also be listed under Inventory. Item cards SHALL carry the controls that apply to them: unequip, equip, remove a starting supply, and open the item's detail in a floating module. Beside the sub-category selector, an Inventory Management control SHALL open a floating module that lists every item of the equipment catalogue with a search by name and filters by category and Tier, shows the chosen item's complete text, and adds it to the inventory unequipped; the module SHALL stay open after adding and SHALL show how many copies the character carries. The module SHALL list its results one page at a time, with previous and next controls and the page count, and a search or filter SHALL return to the first page. Every item that is not equipped SHALL carry a control that removes it, starting equipment included. Equipped items SHALL be listed Primary, Secondary, Armor; carried items SHALL be listed primary weapons, secondary weapons, armor, and then the rest. The module SHALL also offer a custom object: a form with a name and a description that adds an inventory entry of its own category, which no rule reads and which carries a control that removes it; a missing name SHALL be reported and nothing added. When the inventory holds more than one category, the Inventory sub-category SHALL offer a filter by category with the count of each. The control SHALL NOT be offered when the Sheet cannot save. The armor in the armor slot SHALL give the base Armor Score and damage thresholds. A refused equip SHALL show its reason. Gold SHALL be shown beside the carousel on both sub-categories as handfuls, bags, and chests, each with its count and its remove and add controls.

#### Scenario: Equip from a card
- **WHEN** the player activates Equip on a weapon card under Inventory
- **THEN** the weapon moves to Equipped, the counts update, and the Action module shows it

#### Scenario: Two-handed conflict
- **WHEN** the player equips a second weapon while a two-handed weapon is equipped
- **THEN** nothing changes and the reason is shown

#### Scenario: Change gold
- **WHEN** the player adds a handful
- **THEN** the handfuls count increases by one

#### Scenario: Add an item
- **WHEN** the player opens Inventory Management, chooses an armor, and adds it
- **THEN** the armor is listed under Inventory, unequipped, and the module stays open

#### Scenario: Equip an added armor
- **WHEN** the player equips an armor added from Inventory Management
- **THEN** the Armor Score and the damage thresholds use that armor's base values

#### Scenario: Remove an item
- **WHEN** the player removes an unequipped item, added or starting
- **THEN** it leaves the inventory

#### Scenario: Custom object
- **WHEN** the player opens Inventory Management, writes a name and a description for a custom object, and adds it
- **THEN** it is listed under Inventory as a custom object with its description and a remove control

#### Scenario: Filter the inventory
- **WHEN** the inventory holds weapons and supplies and the player filters by weapons
- **THEN** only the weapons are listed

#### Scenario: Pages of the catalogue
- **WHEN** the player opens Inventory Management and activates the next page
- **THEN** the next items are listed and the page count says so

### Requirement: The Vault has its own tab with filters and the manager
The Vault tab SHALL show the Vault's cards as full cards without action controls, except the confirmed permanent-choice control of a card that stays in the Vault permanently. It SHALL offer a filter by domain and a filter by level, built from the Vault's own cards, that combine; the position in each card's footer SHALL count the cards shown; and a message SHALL be shown when no card matches. The control that opens the Loadout and Vault manager SHALL be offered with the Vault tab and only with it (beside the tabs on a desktop, so the filters keep one row with a full Vault; in the Vault's control row on a phone), including when the Vault is empty, and SHALL open the existing manager as a floating module with the same moves and Recall Cost rules.

#### Scenario: Filter the Vault
- **WHEN** the player selects one domain and one level
- **THEN** only cards of that domain and level are shown and the footers count them

#### Scenario: No match
- **WHEN** no Vault card matches the two filters
- **THEN** the track shows the no-match message

#### Scenario: Open the manager
- **WHEN** the player activates the manager control in the Vault tab
- **THEN** the Loadout and Vault manager opens and a recall marks Stress as before

### Requirement: The identity control opens the whole identity
The State module SHALL NOT repeat the identity as a line of text under the character's name. Beside the name, an identity control with an accessible name SHALL open a bubble under the header with the same identity rows as Details, SHALL expose whether the bubble is open, and SHALL close with the control, the Escape key, or a press outside the bubble. The bubble SHALL NOT move the layout. Its identity rows SHALL be read-only. At its foot, in both layouts, the bubble SHALL hold a Download PDF action, and the Sheet SHALL offer that action nowhere else.

#### Scenario: A multiclass character on a phone
- **WHEN** the player presses the identity control of a character with a completed Multiclass
- **THEN** a bubble lists heritage, Class and Subclass, the Multiclass with its Class and Foundation, pronouns, and Domains, and the vitals keep their place

#### Scenario: Closing the bubble
- **WHEN** the bubble is open and the player presses Escape
- **THEN** the bubble closes and focus returns to the identity control

#### Scenario: Finding the download
- **WHEN** the player opens the identity bubble on a phone or on a desktop
- **THEN** a Download PDF button is at its foot

### Requirement: Details are read-only in three columns
The Details tab SHALL show identity and description as label and value rows, the background questions with their answers, and the connection questions with their answers, in three columns that scroll on their own on a desktop, all read-only, with one link above them to the matching Builder section. In the phone layout the three blocks SHALL stack at their full height with no scroll of their own, and the view SHALL scroll as one. The identity rows SHALL be heritage, Class and Subclass, one Multiclass row for each completed Multiclass with its Class and Subclass, pronouns, and Domains. A Subclass SHALL be named by the highest card the character holds on it (Foundation, Specialization, or Mastery), for the first Class and for a Multiclass.

#### Scenario: Read the narrative
- **WHEN** the player opens Details for a character with a filled background
- **THEN** each question is shown with its answer and no field is editable

#### Scenario: Unanswered question
- **WHEN** a connection question has no answer
- **THEN** the question is shown with a dash

### Requirement: Declared switches give conditional numbers from equipment and cards
An equipment feature that gives a number while a state of the character lasts SHALL be declared on the item as a `switch` effect with stat effects that name it in `whileSwitch`; the Sheet SHALL NOT branch on an item name. The card of an equipped item SHALL show each declared switch as one switch control, which the player can turn on or off at any time, and the effects SHALL apply only while it is on. A switch MAY declare a mark event that turns it on and one that turns it off: the last free slot of a resource being marked, or one or more being cleared. The Sheet SHALL move the switch when that change happens, whatever caused it, and SHALL NOT move it otherwise, so a manual setting stays until the next such change. The equipment reference of the record SHALL store the switches that are on in an optional `switchesOn` list. A card bonus whose condition is a table judgment SHALL be a manual switch on the card. A tier card that depends on a mode held by another active card SHALL read it with a `cardMode` condition. A permanent bonus to chosen Experiences SHALL be an `experienceBonus` state on the card that grants it.

#### Scenario: Reinforced turns on with the last Armor Slot
- **WHEN** a character wearing Irontree Breastplate Armor marks their last free Armor Slot
- **THEN** the armor's switch turns on and both damage thresholds rise by 2

#### Scenario: Clearing a slot turns it off
- **WHEN** the switch is on and the character clears an Armor Slot
- **THEN** the switch turns off and the thresholds lose the 2

#### Scenario: The player sets the switch by hand
- **WHEN** the player turns the switch on with free Armor Slots, or off with none
- **THEN** it stays as set and the thresholds follow it, until an Armor Slot event moves it again

#### Scenario: Shadowhunter is manual
- **WHEN** the player turns on Shadowhunter's switch
- **THEN** Evasion rises by 1, and no roll, mark, or rest turns the switch on

#### Scenario: Elemental Dominion reads the Foundation's element
- **WHEN** a Warden of the Elements with the Mastery card channels Air
- **THEN** Evasion rises by 1, and channeling Fire instead adds 1 to Proficiency on damage rolls

#### Scenario: A Clank chooses the Experience of Purposeful Design
- **WHEN** a Clank confirms one Experience on the Purposeful Design feature
- **THEN** that Experience shows 1 more, and the choice can be changed later

### Requirement: Floating modules share the Sheet's look
Every window the Sheet opens over its content (the rest module, the Loadout and Vault manager, the Beastform form, an action's input, a permanent choice, an item's detail) SHALL be a floating module built on the shared dialog, drawn with the same frame, type, and controls as the rest of the Sheet. A floating module SHALL receive focus when it opens, SHALL close with Escape or its close control, and SHALL return focus to the control that opened it. Restyling a module SHALL NOT change what it does.

#### Scenario: Open and close
- **WHEN** the player opens a floating module and presses Escape
- **THEN** the module closes and focus returns to the control that opened it

#### Scenario: Module over module
- **WHEN** the Loadout and Vault manager is opened from the rest module and the player presses Escape
- **THEN** only the manager closes

### Requirement: The Sheet has one route to edit the character
The Sheet SHALL offer one "Edit character" control in the State module that opens the Builder for the same character, and MAY add a contextual link to the matching Builder section next to a read-only build block. The assessment notice for a pending or rules-invalid build SHALL link to the Builder. These links SHALL work regardless of the build's assessment.

#### Scenario: Edit the Companion
- **WHEN** the player follows the link in the Companion tab
- **THEN** the Builder opens on the Companion section of the same character

#### Scenario: Incomplete Companion
- **WHEN** the Companion profile is incomplete
- **THEN** the Companion tab shows what exists and the link to complete it, with no editable field

### Requirement: The Sheet has a phone layout that avoids scrolling
Below the app's frontier of 1366 pixels wide, the Sheet SHALL use a phone layout that, in a window at least 800 pixels tall or an upright window at least 620 pixels tall, fills the window below the site navigation without scrolling the page: a compact State block fixed at the top, one view at a time below it, and a bar of views fixed at the bottom. The compact State block SHALL show the character's name, the identity control, the Level, the "Edit character" link, the rest control, Hope, Hit Points, Stress, and Armor Slots each with its count, pips, and clear and mark controls, and the damage thresholds, and SHALL show the assessment notice; the results of actions are toasts, as on a desktop. The views SHALL be Action, Cards, Inventory, Vault, and More. Action SHALL be the view shown when no tab is requested and SHALL hold the six Traits, Evasion, the Armor Score, Proficiency, the active attacks, and the Experiences. Cards, Inventory, and Vault SHALL hold the same carousels, selectors, filters, and controls as on a desktop, showing one card at a time with a hint of the next; gold SHALL be a row of three counters above the Inventory carousel. More SHALL hold Details and, for a character with a Beastbound Companion, the Companion, and SHALL be the only view that scrolls as a whole, inside its frame. Every control of the desktop layout SHALL be available in the phone layout. The Sheet SHALL NOT overflow horizontally at 390 pixels outside a carousel's own track, and the global dice control SHALL sit above the bar of views.

#### Scenario: Open the Sheet on a phone
- **WHEN** the Sheet is opened at 390 by 844 pixels with no tab in the URL
- **THEN** the Action view is shown under the State block, the bar of views is at the bottom, and the page does not scroll

#### Scenario: Mark a vital from any view
- **WHEN** the player is on the Inventory view and takes Stress
- **THEN** one press of the Stress mark control in the State block marks it without leaving the view

#### Scenario: One card at a time
- **WHEN** the Cards view is shown at 390 pixels
- **THEN** one card fills most of the track, the next one shows at its edge, and the previous and next controls move one card

#### Scenario: Details on a phone
- **WHEN** the player opens More
- **THEN** Details is shown, the view scrolls inside its frame, and the State block and the bar of views stay in place

#### Scenario: Open the Sheet on a tablet
- **WHEN** the Sheet is opened at 800 by 1100 pixels
- **THEN** it shows the phone layout, with the State block at the top and the bar of views at the bottom, and the page does not scroll

#### Scenario: A tablet 1280 pixels wide in landscape
- **WHEN** the Sheet is opened at 1280 by 620 pixels
- **THEN** it shows the phone layout, the page scrolls, the bar of views stays at the bottom, and a card is at its minimum height

#### Scenario: An upright phone shorter than 800 pixels
- **WHEN** the Sheet is opened at 390 by 700 pixels
- **THEN** the page does not scroll and the bar of views is at the bottom

#### Scenario: The footer is never shown
- **WHEN** the Sheet is opened at any window size
- **THEN** the site footer is not shown, whether the page scrolls or not

#### Scenario: Short window
- **WHEN** the window is wider than tall and less than 800 pixels tall, or upright and less than 620 pixels tall
- **THEN** the page scrolls and every control remains reachable

### Requirement: The revamped Sheet is accessible and localized
Every interactive control on the Sheet SHALL have a visible focus indicator and an accessible name, and SHALL have a target of at least 44 pixels when the pointer is coarse. Decorative pips, lines, diamonds, and drawings SHALL be hidden from assistive technology, and each tracker SHALL expose its marked and total count as text. Text and control contrast SHALL meet WCAG 2.1 AA. The global dice control SHALL stay floating over the Sheet and SHALL NOT cover a control of the Sheet. New labels SHALL be provided in English, Spanish, and Brazilian Portuguese using the localization glossary.

#### Scenario: Keyboard only
- **WHEN** a keyboard user moves through the Sheet
- **THEN** every control can be focused with a visible indicator and activated

#### Scenario: Tracker read by a screen reader
- **WHEN** a screen reader reaches the Stress row
- **THEN** it announces the marked and total count and the names of its two controls

#### Scenario: Dice control
- **WHEN** the Inventory tab is shown at 1440 by 900 pixels
- **THEN** the dice control does not cover the gold controls or a card's controls

### Requirement: Roll bonuses are declared once and named where they apply
The Sheet SHALL add a declared bonus to every action and reaction roll (the `actionRolls` stat) once to each Duality Roll it prepares, and SHALL add a damage-only Proficiency bonus to every damage it shows without changing the Proficiency stat. Each SHALL be named with its source beside the control it changes. The unarmed attack SHALL have an attack plate beside its damage plate. A Trait button prepares a Trait Roll and SHALL NOT add the bonus to attack rolls. The Builder SHALL name each card that gives a bonus to Experiences and say that the choice is made on that card in the Sheet.

#### Scenario: A bonus to action and reaction rolls reaches the Trait buttons
- **WHEN** the character holds a card that declares `actionRolls` +1
- **THEN** each Trait button prepares its roll with the Trait plus 1
- **AND** the Traits module names the bonus and its source
- **AND** an attack or a Spellcast Roll includes the bonus exactly once

#### Scenario: A damage-only Proficiency bonus reaches a weapon
- **WHEN** an active card gives +1 Proficiency for damage
- **THEN** each weapon damage plate rolls one more die and names the source
- **AND** the Proficiency track shows the unchanged Proficiency

#### Scenario: The Builder points to the Sheet for an Experience bonus
- **WHEN** the character holds a card with an Experience bonus to choose
- **THEN** the Builder's Experiences section names that card and says the choice is made in the Character Sheet

#### Scenario: Unarmed with a bonus to attack rolls
- **WHEN** a character with No Mercy on has no weapon in the Primary slot
- **THEN** the unarmed attack plate prepares its roll with No Mercy's +1, and a Trait button prepares the Trait plus the bonus to every roll only

### Requirement: A state with several positions is one row of check boxes
A card SHALL show a mode with three or more positions and at most six options besides its empty position, whose options are chosen by actions of its feature, as one group of check boxes two per row, with no button per option and no drop-down. A mode that no action chooses SHALL keep its drop-down. Picking a box SHALL run the single action that chooses that option and does more, or otherwise change the state; picking the box that is on SHALL clear the choice when the mode has an empty position, as a plain change. A cost shared by every option SHALL be stated once beside the label. The control SHALL be derived from the feature's declarations.

#### Scenario: Choosing an option applies its cost
- **WHEN** the player picks Air on Elemental Incarnation with a free Stress slot
- **THEN** 1 Stress is marked and Air is the only box that is on

#### Scenario: Picking the chosen option clears it
- **WHEN** the player picks the box that is on
- **THEN** the mode returns to its empty position and no Stress is cleared

#### Scenario: An option the player cannot pay names the reason
- **WHEN** the Stress track is full
- **THEN** the boxes that are off are unavailable and the control names the reason

#### Scenario: A mode without option buttons stays a drop-down
- **WHEN** no action of the feature chooses an option of the mode, or it has more than six options
- **THEN** the card shows it as a drop-down

### Requirement: A state may be changed in a module instead of on the card face
A mode state MAY declare that its control is not on the card face. With `module`, the card SHALL show each such state's current value as text and one button that opens a floating module holding their selectors. With `beastform`, the card SHALL show no control for the state: the Beastform module SHALL set it on entry and offer its correction while the form lasts. The Beastform module SHALL offer the Evolution entry, with the feature's official text, only to a character whose cards include that feature.

#### Scenario: Transcendence's benefits are changed in a module
- **WHEN** the player opens Elemental Origin — Mastery
- **THEN** the card names the first and second benefit chosen and shows one Change button
- **AND** the button opens a module with both selectors

#### Scenario: The Evolution trait is chosen on entry
- **WHEN** a Druid opens the Beastform module and picks the Evolution entry
- **THEN** the module shows Evolution's official text and the trait selector
- **AND** the Druid card shows no trait control

#### Scenario: A second-class Druid has no Evolution entry
- **WHEN** the character took Druid as a second class
- **THEN** the Beastform module offers only the normal entry

### Requirement: The Beastform module describes the form and keeps saved builds
The Beastform module SHALL show, under its form list, the description of the option picked: its examples, trait and Evasion bonuses, attack, advantages, and the official text of each feature. For a composed form it SHALL also show the resolved profile, advantages, and features of what is chosen so far. The module SHALL let the player save the build in the picker under a name on the character, load a saved build into the picker, and remove one. A saved build SHALL hold only a name and a composition, SHALL NOT enter a form or apply a cost when loaded, and SHALL survive entering, resting in, and leaving a form. The character SHALL keep at most twelve, uniquely named; saving under an existing name SHALL replace that build.

#### Scenario: Picking a form shows its entry
- **WHEN** the player picks Mythic Hybrid in the form list
- **THEN** the module shows its examples, "Strength +3 | Evasion +2", its attack, and the Hybrid Features text

#### Scenario: A saved build fills the picker
- **WHEN** the player presses a saved build
- **THEN** the picker holds that form, its source forms, advantages, and features
- **AND** no Stress or Hope changes until the player enters the form

#### Scenario: A stored build with another field is invalid
- **WHEN** a record's saved build carries a field besides its name and composition
- **THEN** the record is invalid


## ADDED Requirements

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
In a window at least 620 pixels tall, the Sheet SHALL fill the window below the site navigation and the page SHALL NOT scroll vertically or horizontally, in the desktop layout from 901 pixels wide and in the phone layout below that. Content that does not fit SHALL scroll inside its own region: the State module, a carousel track horizontally, a card's body text, the gold sub-module, a Details column, and the Companion tab. Nothing that belongs to the Sheet SHALL be reachable only by scrolling the page.

#### Scenario: Reference window
- **WHEN** a Level 10 character is opened at 1440 by 900 pixels on any tab
- **THEN** the page has no vertical scroll and every module is visible

#### Scenario: Short window
- **WHEN** the window is 1440 by 700 pixels
- **THEN** the State module scrolls inside its frame and the page does not scroll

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
The Traits module SHALL show the six Traits, each with its value, name, and verbs. The Action module SHALL show Evasion inside a triangle and the Armor Score inside a shield (a pentagon pointing down), each with its base value and modifiers available as a tooltip and as text for assistive technology. It SHALL always show a Primary and a Secondary weapon slot of one fixed size: an equipped weapon's slot shows the slot, name, range, attack modifier with its Trait, damage dice with their type, and feature text, and an empty slot says so. While a Beastform is active the form's attack SHALL occupy the Primary slot, with its attack modifier and damage, the Secondary slot SHALL be closed with the reason, and the equipped weapons SHALL NOT be listed. The module SHALL list only the Primary and Secondary slots: an attack an active card declares SHALL NOT appear here, because the card itself carries its roll controls. A resource effect of an equipped weapon SHALL keep its control in that weapon's slot; when the resource does not allow it the control is dimmed and activating it reports the reason as a red toast and applies nothing. A stat that receives an applied passive SHALL identify its source. Both modules SHALL remain visible on every tab from 901 pixels wide. This change SHALL NOT add roll controls to the Traits or the attacks: they display the same values the previous Sheet displayed.

#### Scenario: Traits on every tab
- **WHEN** the Details tab is active
- **THEN** the six Traits with their values and the Action module are visible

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

### Requirement: The Cards area is organized in tabs
The Cards area SHALL present the tabs "Domain & Features", "Inventory", "Details", and "Vault", and a Companion tab only for a character with a Beastbound Companion, showing one tab's content at a time. The tab control SHALL expose tab semantics, SHALL be operable by keyboard with arrow keys, and SHALL show localized labels. The active tab SHALL be reflected in the URL with a stable English key, SHALL default to the Domain & Features tab on a desktop and to the Action view in the phone layout, and SHALL fall back to that default when the key is unknown or the tab is unavailable. Switching tabs SHALL NOT add a history entry and SHALL NOT change the character record. The sub-category of a tab and the Vault filters SHALL be kept while the player moves between tabs and SHALL NOT be stored in the URL or the character record.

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
The Inventory tab SHALL show equipped items under Equipped and every other item under Inventory; an equipped item SHALL NOT also be listed under Inventory. Item cards SHALL carry the controls that apply to them: unequip, equip, remove a starting supply, and open the item's detail in a floating module. A refused equip SHALL show its reason. Gold SHALL be shown beside the carousel on both sub-categories as handfuls, bags, and chests, each with its count and its remove and add controls.

#### Scenario: Equip from a card
- **WHEN** the player activates Equip on a weapon card under Inventory
- **THEN** the weapon moves to Equipped, the counts update, and the Action module shows it

#### Scenario: Two-handed conflict
- **WHEN** the player equips a second weapon while a two-handed weapon is equipped
- **THEN** nothing changes and the reason is shown

#### Scenario: Change gold
- **WHEN** the player adds a handful
- **THEN** the handfuls count increases by one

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
The State module SHALL NOT repeat the identity as a line of text under the character's name. Beside the name, an identity control with an accessible name SHALL open a bubble under the header with the same identity rows as Details, SHALL expose whether the bubble is open, and SHALL close with the control, the Escape key, or a press outside the bubble. The bubble SHALL NOT move the layout and SHALL be read-only.

#### Scenario: A multiclass character on a phone
- **WHEN** the player presses the identity control of a character with a completed Multiclass
- **THEN** a bubble lists heritage, Class and Subclass, the Multiclass with its Class and Foundation, pronouns, and Domains, and the vitals keep their place

#### Scenario: Closing the bubble
- **WHEN** the bubble is open and the player presses Escape
- **THEN** the bubble closes and focus returns to the identity control

### Requirement: Details are read-only in three columns
The Details tab SHALL show identity and description as label and value rows, the background questions with their answers, and the connection questions with their answers, in three columns that scroll on their own on a desktop, all read-only, with one link above them to the matching Builder section. In the phone layout the three blocks SHALL stack at their full height with no scroll of their own, and the view SHALL scroll as one. The identity rows SHALL be heritage, Class and Subclass, one Multiclass row for each completed Multiclass with its Class and Subclass, pronouns, and Domains. A Subclass SHALL be named by the highest card the character holds on it (Foundation, Specialization, or Mastery), for the first Class and for a Multiclass.

#### Scenario: Read the narrative
- **WHEN** the player opens Details for a character with a filled background
- **THEN** each question is shown with its answer and no field is editable

#### Scenario: Unanswered question
- **WHEN** a connection question has no answer
- **THEN** the question is shown with a dash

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
At 900 pixels wide and below, in a window at least 620 pixels tall, the Sheet SHALL use a phone layout that fills the window below the site navigation without scrolling the page: a compact State block fixed at the top, one view at a time below it, and a bar of views fixed at the bottom. The compact State block SHALL show the character's name, the identity control, the Level, the "Edit character" link, the rest control, Hope, Hit Points, Stress, and Armor Slots each with its count, pips, and clear and mark controls, and the damage thresholds, and SHALL show the assessment notice; the results of actions are toasts, as on a desktop. The views SHALL be Action, Cards, Inventory, Vault, and More. Action SHALL be the view shown when no tab is requested and SHALL hold the six Traits, Evasion, the Armor Score, Proficiency, the active attacks, and the Experiences. Cards, Inventory, and Vault SHALL hold the same carousels, selectors, filters, and controls as on a desktop, showing one card at a time with a hint of the next; gold SHALL be a row of three counters above the Inventory carousel. More SHALL hold Details and, for a character with a Beastbound Companion, the Companion, and SHALL be the only view that scrolls as a whole, inside its frame. Every control of the desktop layout SHALL be available in the phone layout. The Sheet SHALL NOT overflow horizontally at 390 pixels outside a carousel's own track, and the global dice control SHALL sit above the bar of views.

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

#### Scenario: Short window
- **WHEN** the window is less than 620 pixels tall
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

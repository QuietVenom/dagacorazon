# character-rest-downtime Specification

## Purpose
Define how the Character Sheet runs a Short Rest, a Long Rest, and the session events (start of session, end of session, end of scene) from one module: the downtime moves a character may choose, what each changes on the sheet, its cards, and its Companion, the preview shown before confirming, and the card rules that run on a rest or session event.

## Requirements
### Requirement: Rests and session events are run from one module
The Character Sheet SHALL offer one Rest control, placed with the vitals, that opens a single floating module with three views: Short Rest, Long Rest, and Session. The module SHALL be a dismissible sheet below 640 pixels and a centred panel above, SHALL move focus inside when it opens, SHALL keep focus inside while open, SHALL close with Escape and with its close control, and SHALL return focus to the Rest control. The Companion tab MAY offer an entry that opens the same module; the Sheet SHALL NOT offer any other control that performs a rest, a downtime move, or a session or scene event by itself. Opening, switching views in, or closing the module without confirming SHALL NOT change the character's marks, card states, or Companion.

#### Scenario: Open the module on a phone
- **WHEN** the player activates the Rest control at a 390-pixel viewport
- **THEN** the module opens as a sheet with the Short Rest, Long Rest, and Session views and no dropdown menu appears

#### Scenario: Open from the Companion tab
- **WHEN** a Ranger activates the rest entry in the Companion's Stress block
- **THEN** the same module opens on the Short Rest view and nothing is changed until the rest is confirmed

#### Scenario: Close without confirming
- **WHEN** the player chooses two downtime moves and closes the module without completing the rest
- **THEN** Hit Points, Stress, Hope, Armor Slots, card states, and the Companion are unchanged and focus returns to the Rest control

### Requirement: A rest view offers the official downtime moves
The Short Rest view SHALL offer Tend to Wounds, Clear Stress, Repair Armor, Prepare, and Other. The Long Rest view SHALL offer Tend to All Wounds, Clear All Stress, Repair All Armor, Prepare, Work on a Project, and Other. Each view SHALL show two move rows, plus one row for each active feature of the character that declares an additional downtime move and, when that declaration names a toggle, has it on. Each view SHALL allow the same move in several rows, SHALL allow a row to be left empty, SHALL allow the player to add a row by hand, and SHALL never show more than four rows. The Short Rest view SHALL also make the Long Rest moves available as an explicit secondary choice. The Sheet SHALL NOT require a reason for an added row or for a Long Rest move taken on a Short Rest.

#### Scenario: The same move twice
- **WHEN** the player selects Clear Stress in both rows of a Short Rest
- **THEN** both selections are kept and the summary adds their amounts

#### Scenario: The trance adds a move
- **WHEN** an Elf turns on the Trance toggle, on the card or inside the rest view
- **THEN** the rest view shows a third move row

#### Scenario: The trance ends with the rest
- **WHEN** that rest is completed with the end-of-rest lifecycle on
- **THEN** the Trance toggle is off and the next rest starts with two rows

#### Scenario: A move added by hand
- **WHEN** a player without such a feature adds a third row by hand
- **THEN** the third move is offered with the same choices and no validation of the reason

#### Scenario: A Long Rest move on a Short Rest
- **WHEN** the player chooses "Use a Long Rest move" in a Short Rest row and selects Clear All Stress
- **THEN** that row applies Clear All Stress and the rest still completes as a Short Rest

### Requirement: Downtime moves apply only confirmed changes to player-owned state
A downtime move SHALL change only the active character's own Hit Points, Stress, Armor Slots, or Hope, and the Stress of that character's Companion. Tend to Wounds and Repair Armor SHALL ask for an amount from 1 through 4 plus the character's Tier; Clear Stress SHALL ask for the same; the three Long Rest counterparts SHALL clear the whole track. Prepare SHALL gain 1 Hope, or 2 when the player states it is taken with the party. A move directed at an ally, Work on a Project, and Other SHALL change nothing on the Sheet. Every change SHALL use the shared bounded resource operations: a clear SHALL stop at zero and a gain SHALL stop at the resolved maximum. The Sheet SHALL NOT roll the downtime dice and SHALL NOT apply a dice result without the player entering the amount.

#### Scenario: Clear Stress on a Short Rest
- **WHEN** a character with 4 marked Stress confirms a Short Rest with Clear Stress and amount 3
- **THEN** the character has 1 marked Stress

#### Scenario: Amount larger than what is marked
- **WHEN** a character with 2 marked Hit Points confirms Tend to Wounds for themselves with amount 5
- **THEN** the character has 0 marked Hit Points and no other value changes

#### Scenario: Tend to an ally
- **WHEN** the player selects Tend to Wounds for an ally with amount 4
- **THEN** the character's own Hit Points are unchanged and the summary states that the move changes nothing on this sheet

#### Scenario: Prepare with the party at maximum Hope
- **WHEN** a character with 5 of 6 Hope confirms Prepare with the party
- **THEN** the character has 6 Hope

#### Scenario: Amount outside the range
- **WHEN** a Tier 2 character enters amount 7 for Clear Stress
- **THEN** the rest cannot be confirmed until the amount is from 1 through 6

### Requirement: A rest is applied atomically and in rules order
Confirming a rest SHALL apply, in this order, the Long Rest return of an unavailable Companion, the selected downtime moves in their listed order, and the end-of-rest lifecycle for the chosen rest kind. The whole rest SHALL be committed as one change; when any part cannot be applied, nothing SHALL be changed and the reason SHALL be shown. The end-of-rest lifecycle SHALL be optional through a control that is on by default; with it off, only the moves apply.

#### Scenario: Short Rest with moves and refresh
- **WHEN** the player confirms a Short Rest with Clear Stress 2 and Prepare, with refresh on
- **THEN** 2 Stress are cleared, 1 Hope is gained, per-rest uses are refreshed, effects that last until the next rest end, and per-Long-Rest uses are unchanged

#### Scenario: Moves only
- **WHEN** the player turns the refresh control off and confirms a Long Rest with Tend to All Wounds
- **THEN** all Hit Points are cleared and no use, mode, token, Beastform use, or Companion use is changed

#### Scenario: A part fails
- **WHEN** one part of a rest raises a rules error
- **THEN** no mark, card state, or Companion field is changed and the module shows the reason

### Requirement: A rest or session event grants nothing to a card in the Vault
The end-of-rest and session lifecycle SHALL place tokens, roll stored dice, or set a value only on a card that is active when the event completes, because Vault cards are inactive and do not influence play. A card in the Vault SHALL still have its spent uses refreshed and its states cleared or reduced by the event, so a vaulted card never keeps a spent use past its rest. A card whose ownership permanently places it in the Vault is not covered by this requirement.

#### Scenario: Token card in the Vault at a Long Rest
- **WHEN** Restoration is in the Vault and a Long Rest completes
- **THEN** it gains no tokens

#### Scenario: Token card in the Loadout at a Long Rest
- **WHEN** Restoration is in the Loadout and a Long Rest completes
- **THEN** its tokens are set to the resolved Spellcast trait value

#### Scenario: Spent use on a card in the Vault
- **WHEN** a card with a spent per-rest use is in the Vault and a rest of the matching kind completes
- **THEN** the use is refreshed

### Requirement: The module shows what a rest will change before it is confirmed
Before confirmation the module SHALL list every change the rest will make with the current selections: each resource that will be cleared or gained with its amount, each limited use that will refresh, each mode, toggle, counter, token pool, stored die, or Beastform action use that will change, and each Companion change, named by its card and feature in the active language. The list SHALL be produced by the same rules that apply the rest and SHALL list only changes that will occur. When the rest would change nothing, the module SHALL say so. After confirmation the Sheet SHALL announce that the rest was completed.

#### Scenario: Only spent uses are listed
- **WHEN** a character has used Rally and has not used any other per-session or per-rest feature
- **THEN** the Short Rest preview does not list unused per-rest features

#### Scenario: Preview matches the result
- **WHEN** the player confirms a Long Rest whose preview lists three changes
- **THEN** exactly those three changes are made

#### Scenario: Nothing to change
- **WHEN** a character with no marks, no spent uses, and no active rest-bound effect opens the Short Rest view with no move selected
- **THEN** the module states that this rest changes nothing

### Requirement: Rest-time permissions are available inside the rest view
While a rest view is open, the player SHALL be able to rearrange eligible Domain Cards between Loadout and Vault without paying Recall Cost, from a control in that view, with all Loadout policies enforced. While the Long Rest view is open, changes that the rules allow only during a Long Rest SHALL be available inside that view and SHALL remain unavailable elsewhere. These permissions SHALL end when the module closes.

#### Scenario: Free rearrangement during a Short Rest
- **WHEN** the player opens the Short Rest view and moves a card from the Vault to the Loadout from the view's card control
- **THEN** the card moves without marking Stress

#### Scenario: Strange Patterns on a Long Rest
- **WHEN** a Wizard opens the Long Rest view
- **THEN** the Strange Patterns number can be changed there, and it cannot be changed from the card while no Long Rest view is open

### Requirement: Session and scene events show their effect before they run
The Session view SHALL offer Start session, End session, and End scene. Each SHALL show the changes it will make with the same preview rules as a rest and SHALL run only on confirmation. When an event will roll stored dice, the preview SHALL say that dice will be rolled without showing values.

#### Scenario: End session with Slayer Dice
- **WHEN** a Call of the Slayer Warrior holding 2 Slayer Dice opens End session
- **THEN** the preview lists the Slayer Dice being cleared and 2 Hope being gained

#### Scenario: Start session with Prayer Dice
- **WHEN** a Seraph opens Start session
- **THEN** the preview states that Prayer Dice will be rolled and lists any per-session use that will refresh

### Requirement: Card rules that run on a session event are declared actions
A card rule that changes player-owned state at the start or end of a session SHALL be declared in the shared card definitions as an action of its feature that names the lifecycle event that also runs it. The lifecycle code SHALL run every such action of the character's active cards when that event is confirmed, SHALL resolve each action's amounts before any state is cleared by the same event, and SHALL NOT name a card or a feature. The same action SHALL also be offered on the card, so the player can apply the rule without running the session event. Both paths SHALL apply the same declared mechanics, within the resolved bounds, and only on the player's confirmation.

A rule applied by hand SHALL NOT be applied a second time by the event of the same session where the Sheet can know it: an action that spends its own stored state is safe by itself, and an action with no stored state SHALL carry an editable per-session use that the action consumes and that the session start refreshes before running the action.

#### Scenario: Slayer Dice converted from the card
- **WHEN** a Call of the Slayer Warrior holding 2 Slayer Dice confirms the Slayer action on the card
- **THEN** the character gains 2 Hope, bounded by the Hope maximum, and the Slayer Dice are cleared

#### Scenario: End session after converting by hand
- **WHEN** that Warrior then confirms End session with no Slayer Dice stored
- **THEN** no Hope is gained from Slayer

#### Scenario: Luckbringer from the card
- **WHEN** a Halfling with the Luckbringer use unmarked confirms the Luckbringer action on the card
- **THEN** the character gains 1 Hope and the per-session use is marked

#### Scenario: Luckbringer already used this session
- **WHEN** the Luckbringer use is marked
- **THEN** the card action gains no Hope until the use is cleared by the player or refreshed by Start session

#### Scenario: Start session runs Luckbringer
- **WHEN** a Halfling confirms Start session
- **THEN** the use is refreshed, the character gains 1 Hope, the use is left marked, and the preview listed that Hope before confirmation

#### Scenario: The use stays correctable
- **WHEN** the player marked the Luckbringer use by mistake
- **THEN** the player can clear it from the card

#### Scenario: The card is not active
- **WHEN** the Halfling's ancestry card is not an active card of the character
- **THEN** Start session gains no Hope from Luckbringer

#### Scenario: No card is named in the lifecycle code
- **WHEN** the deterministic check reads the lifecycle code
- **THEN** it fails if the code contains a card or feature identifier

### Requirement: Features that change a rest are declared and shown as reminders
A card feature whose official text changes the rest itself (an additional downtime move, a Long Rest move on a Short Rest, a new move option, a change to a move's result, or a restriction on a move) SHALL declare it in the shared card definitions with the rest it applies to and the kind of change. A declaration of an additional move MAY name a toggle state of the same feature, in which case it applies only while that toggle is on, and the rest view SHALL offer that toggle. For each such feature on an active card of the character, the module SHALL show the feature's name and official text in the active language at the part of the rest it concerns. Apart from adding the move row of an additional move, the Sheet SHALL NOT automate these features and SHALL NOT enforce them.

#### Scenario: Clank on a Short Rest
- **WHEN** a Clank opens the Short Rest view
- **THEN** the Efficient feature is shown with its text beside the move choices

#### Scenario: Armorer with Repair Armor
- **WHEN** a character with Armorer in the Loadout selects Repair Armor
- **THEN** the Armorer text about allies clearing an Armor Slot is shown with that move and no ally state is changed

#### Scenario: The card is in the Vault
- **WHEN** Recovery is in the character's Vault
- **THEN** no Recovery reminder is shown

### Requirement: Rest, session, and scene windows on cards match the official text
For every card feature, each rest, Long Rest, session, or scene window named by its English official text SHALL be covered by a declaration in the shared card definitions (a use refresh, a lifecycle transition, a change window, or a rest declaration), or the feature SHALL appear in a reviewed list of exceptions with one reason from a fixed set. A deterministic check SHALL fail when a feature has neither. A declaration SHALL only be corrected against the SRD sentence it follows, and an ambiguous case SHALL be left unchanged until the owner decides.

#### Scenario: A feature names a window with no declaration
- **WHEN** a feature's text says "once per long rest" and its definition declares no Long Rest refresh and it is not in the exceptions list
- **THEN** the check fails and names the feature and the window

#### Scenario: A reviewed exception
- **WHEN** a feature's text names "until your next rest" for a narrative effect with no state owned by the Sheet, and the exceptions list records it with that reason
- **THEN** the check passes

#### Scenario: Translations are not consulted
- **WHEN** the check runs
- **THEN** it reads the English official text and the shared definitions only

### Requirement: The rest module is localized, accessible, and fits a phone
Every label, move name, summary line, and announcement of the module SHALL be shown in English, Spanish, and Brazilian Portuguese using the glossary's terms. Every control SHALL have an accessible name and a target of at least 44 pixels, the view selector SHALL expose its selected state, amounts SHALL be changeable by keyboard, and the preview SHALL be announced to assistive technology when it changes. The module SHALL NOT overflow horizontally at 390 pixels and its confirm control SHALL be reachable without horizontal scrolling.

#### Scenario: Spanish Short Rest
- **WHEN** the module is opened in Spanish
- **THEN** the moves, the summary, and the confirm control are shown in Spanish and no English label or internal identifier is visible

#### Scenario: Keyboard only
- **WHEN** a keyboard user opens the module, selects a move, sets its amount, and confirms
- **THEN** every step is reachable in order without a pointer and focus returns to the Rest control at the end


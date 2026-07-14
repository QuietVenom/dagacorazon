# Player Character Initial Builder

## Purpose

Define the non-blocking, immediately persisted initial character-creation flow shared with the canonical Character Sheet record.
## Requirements
### Requirement: New characters use database-ready identity metadata
Creating a character SHALL generate a `PlayerCharacterRecord` whose `id` is a UUIDv7 and whose `createdBy` is `null` while no authenticated user context exists. The Builder SHALL NOT expose `createdBy` as an editable field or fabricate a user UUID. A future authenticated persistence boundary MAY supply a valid user UUID without changing the character ID contract.

#### Scenario: Create while unauthenticated
- **WHEN** the player starts a new local character without a login session
- **THEN** the record receives a UUIDv7 character ID and `createdBy: null`

### Requirement: Character routes address one exact record
The application SHALL expose a character-specific Sheet route and a character-specific Builder route whose dynamic parameter is the canonical UUIDv7 character ID. Opening either route SHALL resolve that exact record rather than selecting the first stored character. The character entry route SHALL present the character lobby without selecting, creating, or replacing a record, and the new-character entry SHALL create and persist one empty record before replacing the URL with its canonical Builder route.

#### Scenario: Two characters are open in separate tabs
- **WHEN** two browser tabs open Builder or Sheet routes with different character IDs
- **THEN** each tab reads and edits only the record named by its route

#### Scenario: Route contains an invalid identifier
- **WHEN** a character route parameter is not a UUIDv7
- **THEN** the route presents a recoverable not-found state and does not fall back to another character

### Requirement: Character entry is a localized management lobby
The `/personaje` route SHALL present, in order, a prominent new-character action, the characters created and saved in the current browser, and a Favorites area reserved for future Community characters. Each local character SHALL provide access to its exact Character Sheet and Character Builder routes. The canonical reference record SHALL NOT be presented as a player-created character, and entering the lobby SHALL NOT automatically route to it.

#### Scenario: Open the lobby with no player-created characters
- **WHEN** the player opens `/personaje` with empty storage or only the canonical reference record saved by an older entry flow
- **THEN** the lobby remains at `/personaje`, presents the new-character action and localized empty state, and does not create or open the reference record

#### Scenario: Open a saved character from the lobby
- **WHEN** the lobby contains a locally created character and the player activates its Sheet or Builder action
- **THEN** navigation addresses that character's UUIDv7 route and leaves every other record unchanged

#### Scenario: View Favorites before Community persistence exists
- **WHEN** Community character favorites are not yet implemented
- **THEN** the Favorites area remains visible as a localized coming-soon state and does not fabricate saved favorites

### Requirement: Builder navigation never depends on completion
The Builder SHALL provide freely navigable sections for Getting Started, Class, Traits, initial Equipment, initial Domain Cards, Heritage, Background, Experiences, Connections, and Level Up, in that visible order. Class → Traits → Equipment → Domain Cards SHALL appear consecutively after Getting Started. Every section and attained Level SHALL remain reachable regardless of pending, complete, or invalid choices, and the Character Sheet link SHALL remain available at all times. Navigation state, including the selected Level, SHALL remain URL or UI state and SHALL NOT be persisted as character completion data.

#### Scenario: Open the Sheet before choosing a Class
- **WHEN** the character still has no Class and the player activates the Character Sheet link
- **THEN** the Sheet opens for that character and presents unavailable Class-dependent values without redirecting back to the Builder

#### Scenario: Jump from Heritage to Equipment
- **WHEN** earlier Class or Trait choices are pending
- **THEN** the player can still navigate directly to Equipment

#### Scenario: Jump to a later attained Level
- **WHEN** a Level 6 character has incomplete initial creation and incomplete Levels 2 through 5
- **THEN** the player can navigate directly to the Level 6 progression panel

#### Scenario: Review the primary creation path
- **WHEN** a player opens the Builder navigation on phone or desktop
- **THEN** Class, Traits, Equipment, and Domain Cards appear consecutively in that order after Getting Started, while the other sections remain available

### Requirement: Builder saves committed edits immediately
Every confirmed mechanical selection SHALL be validated structurally, applied immutably to the current canonical record, and saved through the shared character repository before the Builder reports the edit as committed. Narrative text SHALL save on an explicit field commit or bounded debounce rather than requiring a final submit action. Invalid stored data SHALL remain a recovery state and SHALL NOT be overwritten by a reference or empty record.

#### Scenario: Select a Community and reload
- **WHEN** the player confirms a Community and reloads without completing any other section
- **THEN** the same Community instance remains selected and all other empty choices remain pending

#### Scenario: Storage is malformed
- **WHEN** the Builder encounters malformed or unsupported stored character data
- **THEN** it preserves the raw payload, blocks writes, and presents the repository recovery state

### Requirement: Getting Started supports partial advanced characters
The Builder SHALL allow identity fields to be edited in any order and SHALL allow a target Level from 1 through 10. Changing the Level SHALL normalize the canonical ledger to exactly Levels 2 through the selected Level without inventing Tier Experiences, Advancements, or Domain Cards. Name, pronouns, and description MAY remain empty and SHALL NOT block mechanical navigation or Sheet access. The Description control SHALL guide the player with five optional, independently saved phrase prompts (clothes, eyes, body, color, attitude), each with a persistent visible label and class-agnostic example ideas presented as suggestions rather than presets, plus a generously sized, labelled freeform writing area and visible save feedback. Every prompt and the freeform area MAY remain empty; the Builder SHALL preserve the player's exact authored text without deriving mechanics from it or rejecting wording outside the examples.

#### Scenario: Begin directly at Level 6
- **WHEN** the player selects Level 6 before making the other initial choices
- **THEN** the record gains empty ledger entries for Levels 2–6 and remains usable in Builder and Sheet

#### Scenario: Complete one guided description phrase
- **WHEN** the player completes only the "Eyes like" prompt with their own words and leaves the other prompts empty
- **THEN** that phrase alone saves, the other prompts and the freeform description are unchanged, and the Sheet shows the phrase with its prompt

#### Scenario: Write a description before choosing a Class
- **WHEN** the player writes a Character Description and navigates away from Getting Started
- **THEN** the text saves, reappears on return and on the Sheet, and does not require choosing a Class or accepting suggested wording

### Requirement: Background and Connections use Class-specific SRD prompts
The Builder SHALL present Background and Connections as separate narrative sections. After a primary Class is selected, each section SHALL display the three prompts defined for that Class by the canonical English SRD, localized for the active language, with an optional answer field immediately associated with each prompt. A player SHALL be able to skip, adapt, or replace a prompt and add freeform writing. Prompt responses SHALL remain player-authored narrative, not required completion fields or executable mechanics. Background and Connection writing SHALL be treated as Class-bound: a confirmed primary Class change SHALL clear it, and the new Class's prompts SHALL start empty. Before a Class is selected, the sections SHALL remain reachable and SHALL retain custom writing while explaining that Class-specific prompts require a Class.

#### Scenario: Open Background before choosing a Class
- **WHEN** the player opens Background without a selected primary Class
- **THEN** the section remains navigable, asks the player to choose a Class to reveal its prompts, preserves freeform writing, and does not show generic prompts

#### Scenario: Choose Bard and open Connections
- **WHEN** Bard is the selected primary Class and the player opens Connections
- **THEN** the Builder displays the three Bard Connection prompts in the active language with separate optional answer fields and preserves any player-authored Connections independently

#### Scenario: Change the selected Class
- **WHEN** the player confirms a primary Class change after authoring Background or Connections
- **THEN** the displayed suggestions change to the newly selected Class and its answer fields and freeform writing are empty

#### Scenario: Replace a prompt
- **WHEN** a player writes their own Background or Connection question instead of a suggested one
- **THEN** the custom question and its answer persist without altering the canonical SRD question catalog

### Requirement: Class and Subclass selections use canonical card instances
The Builder SHALL list canonical Classes and label the initial subclass choice as `Subclass`, offering exactly the two Foundation cards belonging to the selected Class. Before selection, each Subclass choice SHALL present its name without the tier suffix, official playstyle description, Spellcast Trait when declared, and complete Foundation feature names and rules resolved from the card catalog. The player SHALL be able to inspect each choice's detail, identify the current selection, and replace it without acquiring its Specialization or Mastery card. A confirmed selection SHALL materialize or replace the corresponding always-active canonical Foundation card instance. Changing the primary Class SHALL follow the confirmed Class-change reset; a Class change SHALL NOT leave the previous Class's Subclass, Domain Cards, or progression selections owned. After a Class is selected, the Builder SHALL continue to present its complete SRD guide content, including Class and Hope features, all Subclass tiers, Background Questions, Connections, and any Class-specific appendix contained in the canonical Class document.

#### Scenario: Compare Ranger Subclasses
- **WHEN** Ranger is selected and no initial Subclass is owned
- **THEN** the Builder offers only Beastbound and Wayfinder and exposes each one's playstyle, Agility Spellcast Trait, and complete Foundation feature rules before confirmation

#### Scenario: Choose a Sorcerer Subclass
- **WHEN** Sorcerer is selected and the player confirms one displayed Subclass
- **THEN** only that Subclass's Foundation card becomes an owned always-active instance and its Specialization and Mastery remain unowned progression options

#### Scenario: Review a Class before choosing its Subclass
- **WHEN** the player selects Druid and has not selected a Subclass
- **THEN** the Builder presents both Druid Foundation choices and the complete Druid guide, including Beastform Options, without requiring a Subclass choice

#### Scenario: Replace the selected Subclass
- **WHEN** the player replaces Ranger Beastbound with Ranger Wayfinder
- **THEN** the initial Foundation slot references one Wayfinder instance, the unreferenced Beastbound instance is removed, and unrelated character choices remain unchanged

#### Scenario: Change Class after choosing a Subclass
- **WHEN** the player changes the primary Class after choosing its initial Subclass
- **THEN** the Subclass choice returns to an unselected state and the previous Foundation instance is removed

#### Scenario: Change Class after choosing Domains
- **WHEN** the player changes the primary Class after selecting initial Domain Cards
- **THEN** the Domain instances remain assigned and assessment marks any inaccessible Domains invalid until corrected

### Requirement: Heritage supports single and Mixed Ancestry
The Builder SHALL allow one canonical Community Card and either one canonical Ancestry Card or one composed Mixed Ancestry to be selected and corrected independently. Single Ancestry SHALL materialize one ordinary always-active instance. Mixed Ancestry SHALL materialize one always-active composed instance from a canonical top source and canonical bottom source and SHALL allow an optional player-authored name. The Heritage flow SHALL additionally offer zero or one optional canonical Transformation Card independently of Ancestry and Community; Transformation SHALL NOT be required for Heritage completion. Changing any of these choices SHALL be atomic and SHALL preserve unrelated Community, Ancestry, Transformation, Class, Domain, and progression choices, except the choice being replaced and its own obsolete state.

#### Scenario: Replace a Community
- **WHEN** the player replaces the current Community with another canonical Community
- **THEN** the acquisition slot and owned instance are replaced atomically without affecting the Ancestry or Transformation selection

#### Scenario: Choose Mixed Ancestry
- **WHEN** the player confirms two different ancestry sources for the top and bottom positions
- **THEN** the creation ancestry slot references one composed always-active instance and Heritage assessment derives completion

#### Scenario: Return to Single Ancestry
- **WHEN** the player replaces a Mixed Ancestry with one canonical Ancestry Card
- **THEN** the composed instance is replaced atomically and unrelated owned cards and mutable state remain unchanged

#### Scenario: Complete Heritage without Transformation
- **WHEN** the player has a valid Ancestry and Community but no Transformation
- **THEN** Heritage is complete and the optional Transformation remains visibly unselected

### Requirement: Traits support guided manual and suggested assignment
The Builder SHALL place Traits immediately after Class and before Heritage in its section navigation. The Builder SHALL explain the six canonical Traits using their localized names, SRD action examples, and descriptions, and SHALL present the required `+2, +1, +1, +0, +0, -1` distribution. The Traits section SHALL present a localized live summary of all six canonical values derived from the current record, showing pending values explicitly and updating after suggested or manual assignment. Manual authoring SHALL provide one `+2` slot, two `+1` slots, and one `-1` slot; each slot SHALL reference a distinct Trait, and the two remaining Traits SHALL resolve to `+0` when all four slots are assigned. Partial manual authoring SHALL remain saved and navigable with unassigned Traits pending. When a primary Class exists, the Builder SHALL present an optional `Use suggested Traits` switch. Turning it on SHALL atomically apply that Class's complete recommendation and disable the manual controls for the current interaction. Turning it off SHALL preserve the applied values and re-enable manual correction. The switch state SHALL NOT be canonical record data, and changing Class SHALL NOT automatically replace existing Traits. Complete, pending, and invalid status SHALL derive from canonical assessment.

#### Scenario: Follow the Builder section order
- **WHEN** the player reviews the Builder navigation
- **THEN** Traits appears immediately after Class and before Heritage

#### Scenario: Follow a partial Trait assignment
- **WHEN** the player assigns one or more manual modifier slots
- **THEN** the six-Trait summary immediately displays every saved modifier and keeps each unassigned Trait visibly pending

#### Scenario: Review Trait meanings before assigning values
- **WHEN** the player opens Traits with no primary Class or assigned modifiers
- **THEN** all six localized Trait explanations and the required modifier distribution remain available, manual assignment is enabled, and no Class recommendation is fabricated

#### Scenario: Apply the Ranger recommendation
- **WHEN** Ranger is selected and the player enables `Use suggested Traits`
- **THEN** Agility is `+2`, Finesse and Instinct are `+1`, Presence is `-1`, Strength and Knowledge are `+0`, and manual controls are disabled

#### Scenario: Customize an applied recommendation
- **WHEN** the player disables `Use suggested Traits` after applying the Class recommendation
- **THEN** all six current values remain saved and the four manual modifier slots become editable

#### Scenario: Complete a custom distribution
- **WHEN** the player assigns four distinct Traits to `+2`, `+1`, `+1`, and `-1`
- **THEN** the two remaining Traits resolve to `+0`, the live summary displays the complete six-value distribution, and assessment marks the initial Trait distribution complete

#### Scenario: Save a partial manual distribution
- **WHEN** the player assigns only the `+2` slot and leaves the other manual slots empty
- **THEN** the chosen Trait value remains saved, unassigned Traits remain pending, and every other Builder section remains reachable

#### Scenario: Prevent duplicate manual Trait assignment
- **WHEN** one Trait is already assigned to a manual modifier slot
- **THEN** that Trait is unavailable from the other modifier slots and the Builder cannot author two manual slots for the same Trait

#### Scenario: Recover a previously invalid distribution
- **WHEN** a stored record contains a structurally valid but mechanically invalid initial Trait distribution
- **THEN** the Builder preserves the values, reports the derived invalid state, and offers an explicit manual correction path without silently normalizing the record

#### Scenario: Change Class after assigning Traits
- **WHEN** the player changes the primary Class after saving a valid custom or suggested Trait distribution
- **THEN** the existing Trait values remain unchanged and the new Class's recommendation is available only through a new explicit opt-in

#### Scenario: Duplicate the +2 value in a previously stored record
- **WHEN** a previously stored Trait distribution contains two `+2` values
- **THEN** the record remains saved and correctable while the Trait section is marked invalid

### Requirement: Starting Equipment uses canonical eligibility and presets
The Builder SHALL offer only eligible Tier 1 starting weapons and Armor, assess the two-handed or paired one-handed equipped weapon shape while allowing an owned secondary to remain unequipped beside a two-handed primary, offer the two canonical starting potions, and offer only Class Item options belonging to the selected Class. The selected Class Equipment preset SHALL be optional, SHALL reference current canonical definitions, and SHALL remain fully correctable after application.

#### Scenario: Select a two-handed weapon
- **WHEN** the player confirms an eligible two-handed primary weapon
- **THEN** no secondary weapon is required and any later secondary selection may remain owned but unequipped without a hand-burden error in the Builder

#### Scenario: Equipment guide contains older statistics
- **WHEN** a suggested Equipment ID resolves to a current English SRD definition whose statistics differ from the guide that supplied the suggestion
- **THEN** the Builder displays and persists the current canonical definition without copying the older statistics

### Requirement: Experiences are player-authored canonical entries
The Builder SHALL provide exactly two initial Experience slots whose player-authored names are stored as canonical Experience entries with modifier `+2`. Replacing or clearing one slot SHALL update that slot and its referenced Experience atomically without changing the other Experience or interpreting the text as executable mechanics. Each slot SHALL visibly identify its number and `+2` value. The Builder SHALL explain that an Experience is a specific player-authored phrase, that a relevant Experience can modify an action or reaction roll after spending Hope, and that an Experience does not grant spells or other abilities. It SHALL show compact official v1.0 SRD examples as inspiration, not selectable presets or automatic word-level validity rules; players and GMs SHALL retain judgment over suitability.

#### Scenario: Enter one Experience
- **WHEN** the player commits a name in the first Experience slot and leaves the second empty
- **THEN** the first canonical Experience exists at `+2` and assessment reports only the second slot pending

#### Scenario: Review examples without changing a choice
- **WHEN** the player opens the Experience examples or rules guide while two Experiences are already saved
- **THEN** both saved names and modifiers remain unchanged and the examples are clearly presented as suggestions

### Requirement: Initial Domain Cards respect Class access
The Builder SHALL offer Level 1 Domain Cards from either Domain of the selected primary Class, SHALL allow both cards to come from the same Domain, and SHALL require two distinct definitions. It SHALL show the selected Class's two Domains and let the player inspect every eligible card's name, Domain, Level, type, Recall Cost, and complete feature names and official rule text before confirmation. An inspected card SHALL be visibly labelled as an unsaved preview; the two saved choices SHALL be identifiable independently, and an explicit save or replace action SHALL make clear which slot will change. Confirming a slot SHALL create or replace one canonical owned Domain instance without Recall cost and place a first-time initial acquisition in the Loadout subject to canonical location policies. Changing Class SHALL preserve prior selections for correction and identify now-ineligible cards through assessment rather than silently deleting them. Inspecting, filtering, or opening a rules guide SHALL NOT acquire a card, activate a feature, spend a resource, or alter persisted state.

#### Scenario: Choose two cards from one Domain
- **WHEN** both selected Level 1 Domain Cards are distinct and belong to one Domain available to the Class
- **THEN** both selections are complete and their instances enter the initial Loadout without marking Stress

#### Scenario: Class is missing
- **WHEN** no primary Class is selected
- **THEN** the Domain section remains accessible, explains the missing source, and creates no fabricated Domain access

#### Scenario: Compare Ranger options before saving
- **WHEN** Ranger is selected and neither initial Domain slot is filled
- **THEN** the player can inspect complete rules for the three Bone and three Sage Level 1 cards without creating an owned card

#### Scenario: Replace a saved choice after comparison
- **WHEN** a player inspects a different eligible card while a slot already contains a saved card
- **THEN** the candidate is identified as unsaved, the saved card remains identifiable, and an explicit replace action names the change; only confirming it updates that slot and the replacement remains after reload

#### Scenario: Prevent a duplicate card definition
- **WHEN** one initial slot already contains a Domain Card definition
- **THEN** the other slot cannot confirm that same definition, but can confirm a different Level 1 card from the same Domain

#### Scenario: Change Class with previously selected Domain Cards
- **WHEN** a Class change makes an initial Domain Card ineligible
- **THEN** its saved instance remains visible and correctable, assessment identifies the conflict, and the eligible candidate list reflects only the new Class's two Domains

### Requirement: Equipment and Domain rules remain available on demand
The Equipment and Domain Cards sections SHALL each keep a short actionable instruction visible inline and provide a clearly labelled, localized “Rules & guidance” control that opens a floating, scrollable guide without obscuring the underlying saved choices permanently. The Equipment guide SHALL explain the SRD starting weapon and armor process, Spellcast access to magic weapons, Proficiency as damage-die count without multiplying flat bonuses, level-adjusted armor thresholds, Armor Score and Armor Slot mitigation, and automatic versus chosen starting inventory. It SHALL distinguish an owned but unequipped secondary from a simultaneously equipped weapon. The Domain guide SHALL explain the nine Domains and the selected Class's two-Domain access, two distinct Level 1 picks from either or both Domains, Domain Card anatomy and future Level Up acquisition; any shared-Domain coordination note SHALL be optional guidance rather than validation. The guide SHALL NOT replace the complete official rules displayed on each inspectable card. Opening or closing it SHALL NOT alter character state.

#### Scenario: Open Equipment guide without losing a preview
- **WHEN** a player opens and closes Equipment “Rules & guidance” while comparing a new weapon to a saved weapon
- **THEN** the guide is readable, the preview and saved choice remain distinct, and neither Equipment selection changes

#### Scenario: Review Domain rules on a narrow screen
- **WHEN** a player opens Domain Card guidance at a 390 CSS-pixel viewport
- **THEN** the panel scrolls within the viewport without horizontal page overflow, its open/close controls are at least 44 by 44 CSS pixels, and the card choices remain available after closing it

#### Scenario: Use the guide with a keyboard
- **WHEN** a keyboard user opens either guide
- **THEN** the panel has an accessible title and managed focus, can be closed by its button or Escape, and restores focus to the trigger without changing any selection

### Requirement: Builder presents derived progress accessibly
Each Builder section and the overall flow SHALL present complete, pending, and invalid counts derived from stable assessment nodes. The responsive interface SHALL use semantic controls, visible keyboard focus, associated labels, announced validation changes, touch targets of at least 44 by 44 CSS pixels, and layouts that do not require horizontal page scrolling at mobile widths. It SHALL NOT persist checkmarks, counters, active section, search text, or other UI-only state.

#### Scenario: Invalid Equipment is reported on mobile
- **WHEN** a saved Equipment combination becomes invalid after a Class or preset change on a narrow viewport
- **THEN** the section remains navigable and the accessible error and correction controls remain visible without horizontal page scrolling

### Requirement: Equipment choices expose their rules before and after selection
The Builder SHALL preserve the existing Equipment section and its independent starting weapon, armor, potion, and Class Item choices while presenting readable localized details from canonical Equipment definitions. A Tier 1 weapon preview and selected summary SHALL identify category, attack Trait, range, damage dice and type, burden, and any feature; damage presentation SHALL account for the character's resolved Proficiency without multiplying flat modifiers. A Tier 1 armor preview and selected summary SHALL identify base thresholds, level-adjusted thresholds, base and resolved Armor Score, and any feature. Missing context SHALL be identified rather than fabricated. These summaries SHALL update when the selection, Class, Level, or relevant modifiers change and remain visible after reload.

#### Scenario: Review Ranger Shortbow before choosing it
- **WHEN** a Ranger opens the starting-primary control and reviews Shortbow
- **THEN** the Builder shows its canonical Agility, Far, physical damage, two-handed burden, and feature information without requiring a saved selection

#### Scenario: Review equipped armor at Level 1
- **WHEN** a Level 1 character selects Leather Armor
- **THEN** the selected summary shows its base thresholds `6 / 13`, current thresholds `7 / 14`, base Armor Score `3`, and any other resolved permanent Armor Score bonuses separately

#### Scenario: Proficiency increases later
- **WHEN** a character with a `d6+3` weapon reaches Proficiency 2
- **THEN** the visible damage summary shows `2d6+3`, not `2d6+6`

### Requirement: Equipment recommendations are transparent and optional
For the selected primary Class, the Builder SHALL offer a collapsible recommendation containing the full Tier 1 primary weapon, optional secondary weapon, and armor with their current canonical rules and the existing explicit preset action. Applying the preset SHALL update only those Equipment selections and SHALL leave potion, Class Item, universal supplies, gold, Traits, and spell carrier unchanged; every applied item SHALL remain independently correctable. The Builder SHALL explain the two-handed versus paired one-handed starting shape and the Spellcast requirement for magic-damage weapons. A selected Tier 1 secondary SHALL remain owned and valid when paired in the record with a two-handed primary, but SHALL be unequipped while that primary is active. The Builder SHALL not show an empty assessment container or repeat a selected potion in separate status text; the chosen potion card SHALL have visible selected styling.

#### Scenario: View a Ranger recommendation
- **WHEN** Ranger is selected and no Equipment has been chosen
- **THEN** the player can inspect Shortbow and Leather Armor, sees that no secondary is recommended, and can choose the preset or make manual choices

#### Scenario: Apply a preset after choosing a potion
- **WHEN** a character has chosen Minor Stamina Potion and then applies the Class Equipment recommendation
- **THEN** the recommended weapon and armor IDs replace their respective slots while the potion remains Minor Stamina Potion

#### Scenario: Keep a secondary when choosing a two-handed primary
- **WHEN** a saved one-handed pair is changed to a two-handed primary
- **THEN** the secondary remains owned and selected, is no longer equipped, and the Builder does not report a hand-burden error

### Requirement: Starting inventory distinguishes grants from choices
The Builder SHALL visibly list the automatically granted torch, 50 feet of rope, basic supplies, and one handful of gold separately from the required potion and Class Item choices. It SHALL explain the two potions' distinct effects as rules guidance, show the selected potion and Class Item in the inventory preview, and request a short player-authored spell-carrier description only when the official primary Class guide calls for one. A narrative Class Item SHALL NOT acquire an invented mechanical effect. The guaranteed items SHALL require no manual confirmation or extra completion clicks. The Equipment interface SHALL work with keyboard and screen reader, expose visible focus and errors, keep touch controls at least 44 by 44 CSS pixels, and avoid horizontal page overflow on narrow screens.

#### Scenario: Open Equipment before choosing a Class
- **WHEN** a new character opens Equipment without a Class
- **THEN** the universal grants and potion choices are visible while the Class Item and class recommendation explain that a Class is needed

#### Scenario: Choose Wizard's spell carrier
- **WHEN** a Wizard records that they carry spells in tarot cards
- **THEN** the description is saved as narrative inventory content without changing spell mechanics

#### Scenario: Review a potion without consuming it
- **WHEN** a player inspects or selects Minor Health Potion in the Builder
- **THEN** its `1d4` Hit Point rule is visible and no Hit Points are cleared by the inspection or selection

#### Scenario: Correct an equipment choice on mobile
- **WHEN** a player changes armor at a 390 CSS-pixel viewport
- **THEN** the new armor's summary and any assessment message remain readable without horizontal page scrolling or sub-44-pixel controls

### Requirement: Builder navigation includes only eligible special class steps
The Builder SHALL derive its navigation and assessment from the current canonical class/Foundation selections. A conditional Companion step SHALL be inserted after Domain Cards for a Beastbound Ranger without moving Class, Traits, Equipment, or Domain Cards out of their planned order. Navigation to other sections and the Character Sheet SHALL remain available while Companion is incomplete. A stale Companion deep link for an ineligible character SHALL return to Class with an explanatory message.

#### Scenario: Beastbound creation order
- **WHEN** a Beastbound Ranger opens the Builder
- **THEN** the initial creation sequence includes Class, Traits, Equipment, Domain Cards, and Companion in that order

#### Scenario: Incomplete Companion does not lock navigation
- **WHEN** the eligible player has entered only a companion name
- **THEN** they can open any other Builder section or the Character Sheet and the partial name remains saved

#### Scenario: Stale Companion URL
- **WHEN** a Wayfinder Ranger opens `?section=companion`
- **THEN** the Builder opens Class with a localized explanation instead of showing an ineligible edit form

### Requirement: Heritage previews official features before confirmation
The Builder SHALL display a distinct preview and saved state for each Heritage choice. A single Ancestry preview SHALL include both complete feature texts; a Mixed Ancestry preview SHALL include the chosen top and bottom feature text and source; a Community preview SHALL include its complete feature text; a Transformation preview SHALL include its complete features, benefit and drawback, and source context. Long explanatory guidance SHALL be available through an accessible disclosure or dialog without obscuring the choice controls by default.

#### Scenario: Compare a different Ancestry
- **WHEN** the player previews another Ancestry without confirming it
- **THEN** the interface distinguishes the preview from the saved Ancestry and the character record remains unchanged

#### Scenario: Inspect a Transformation drawback
- **WHEN** the player opens a Transformation preview
- **THEN** its drawback is visible before confirmation along with its benefit and narrative context

### Requirement: Heritage choice flow remains accessible on mobile
Heritage selection and guidance SHALL be usable by keyboard and touch, SHALL provide controls with at least a 44-pixel target, SHALL maintain visible focus, and SHALL not produce horizontal overflow at common mobile and desktop widths. Single/Mixed Ancestry mode SHALL show its selected state with a theme-aligned highlighted surface instead of relying on the browser-blue radio indicator, while preserving native radio semantics. The Heritage section SHALL NOT contain a Shapeshifter form or feature control; that choice belongs to the Character Sheet. Dialogs or sheets SHALL have an explicit close path and keep their content scrollable without trapping the user.

#### Scenario: Choose Heritage on a narrow viewport
- **WHEN** a player uses the Builder at a 390-pixel viewport
- **THEN** they can inspect, select, correct, and dismiss each Heritage choice without horizontal scrolling

#### Scenario: Shapeshifter selected in Heritage
- **WHEN** the saved Transformation is Shapeshifter
- **THEN** the Heritage section shows the Transformation's rules and no Ancestry form or feature selector

### Requirement: Narrative rules remain available in the floating guide
Background, Experiences, and Connections SHALL each offer the existing accessible, floating Rules & guidance module. Its localized content SHALL cover the applicable v1.0 SRD rules: flexible and nonmechanical Background; two starting `+2` Experiences, Hope cost, specificity, prohibition on invented abilities, and the official example categories; and collaborative, rejectable Connections. The main forms SHALL use short contextual summaries instead of full inline rule essays. Opening, scrolling, or dismissing a guide SHALL NOT mutate character data or lose unsaved input.

#### Scenario: Read Experience rules on a phone
- **WHEN** a player opens the Experience guide at a narrow viewport
- **THEN** the guide is scrollable, retains visible close and keyboard Escape paths, shows all official example categories, and does not create horizontal overflow or change the two Experience slots

#### Scenario: Read Connections guidance
- **WHEN** a player opens the Connections guide
- **THEN** it explains sharing character details, collaborating with fellow players, and the ability to decline or discover a relationship later without requiring a stored Connection

### Requirement: Narrative writing controls remain accessible and responsive
Description, Background, Experience, and Connection writing SHALL use persistent visible labels, clear optional/required distinctions, visible keyboard focus and save feedback, and touch targets of at least 44 CSS pixels. Prompt cards and writing controls SHALL use available width without horizontal overflow at phone, tablet, or desktop sizes. Localized UI labels and guidance SHALL be available in English, Spanish, and Brazilian Portuguese using the repository glossary; stored identifiers and player text SHALL not be translated on locale change.

#### Scenario: Edit a long answer on mobile
- **WHEN** a player writes and revisits a multiline Background answer at a 390-pixel viewport
- **THEN** the prompt, textarea, save state, and guide control remain usable without horizontal scrolling or clipping the text

#### Scenario: Switch language after writing
- **WHEN** the player changes the UI locale after entering a description, prompt answer, and Experience
- **THEN** labels and canonical prompt text change locale while the player's authored text, saved IDs, and Experience `+2` values remain unchanged

### Requirement: Changing the primary Class is a confirmed reset
Selecting a Class when none is selected, or selecting a different Class while no Class-bound value exists (Background and Connection writing counts as Class-bound), SHALL apply immediately. Selecting a different Class while any Class-bound value exists SHALL open an accessible floating confirmation dialog before any change is saved. The dialog SHALL state which groups will be cleared and which will be kept, SHALL offer Cancel and Confirm with Cancel focused first, SHALL close on Escape as a cancel, and SHALL return focus to the Class control. Until confirmation the Class control SHALL keep showing the current Class, and canceling SHALL leave the entire record unchanged.

Confirming SHALL atomically select the new Class, set the Level to 1, and clear: the progression ledger and all hidden Levels; the Subclass Foundation and every Subclass and Multiclass card; the initial Traits; the starting weapons, armor, Class Item, and spell carrier with their equipment instances; every initial and acquired Domain Card; every Experience other than the two initial Experiences; the freeform Background, the Connections, and every prompt response; and marked Hit Points, Stress, and Armor Slots, with Hope returned to its starting value. Confirming SHALL keep name, pronouns, portrait, description and guided description phrases, Ancestry, Community, Transformation, the two initial Experiences, the starting potion choice, starting supplies, gold, other inventory, and manual modifiers. Companion details SHALL continue to follow the existing Beastbound retention rule.

#### Scenario: Choose the first Class
- **WHEN** a character with no selected Class chooses Ranger
- **THEN** Ranger is selected immediately with no dialog

#### Scenario: Cancel a Class change
- **WHEN** a Level 6 Ranger with Traits, Equipment, and Domain Cards selects Wizard and cancels the dialog
- **THEN** the character is still a Level 6 Ranger with every choice unchanged and the Class control shows Ranger

#### Scenario: Confirm a Class change
- **WHEN** that Ranger selects Wizard and confirms
- **THEN** the character is a Level 1 Wizard with no Subclass, Traits, starting weapons, armor, Class Item, Domain Cards, progression, or hidden Levels, Background and Connections are empty, and name, pronouns, description, heritage, and the two initial Experiences are unchanged

#### Scenario: Change Class before making Class-bound choices
- **WHEN** a Level 1 Ranger with no Subclass, Traits, Equipment, Domain Cards, Background, or Connections selects Wizard
- **THEN** Wizard is selected immediately with no dialog

#### Scenario: Change Class after writing only a Background answer
- **WHEN** a Level 1 Ranger whose only Class-bound data is one Background answer selects Wizard
- **THEN** the confirmation dialog opens, and confirming leaves no Background or Connection writing

#### Scenario: Operate the dialog by keyboard on a phone
- **WHEN** the confirmation opens at a narrow viewport
- **THEN** focus starts on Cancel, Tab stays within the dialog, Escape cancels, both actions are at least 44 CSS pixels tall, and there is no horizontal overflow

### Requirement: The Level control reports hidden Levels without blocking
The Getting Started Level control SHALL apply a higher or lower Level immediately without a confirmation step. While hidden Levels exist it SHALL show a persistent localized note naming the saved, hidden Levels, and after a change it SHALL announce through the Builder status which Levels were hidden or restored. The Builder SHALL list only Levels up to the current Level in Level Up.

#### Scenario: Lower the Level from Getting Started
- **WHEN** a Level 10 character selects Level 3 in the Level control
- **THEN** the control shows 3 at once, Level Up lists Levels 2 and 3, and a note states that Levels 4 through 10 are saved and hidden

#### Scenario: Raise the Level back
- **WHEN** that character selects Level 10 again
- **THEN** the note disappears, Level Up lists Levels 2 through 10 with their earlier choices, and the status announces the restored Levels


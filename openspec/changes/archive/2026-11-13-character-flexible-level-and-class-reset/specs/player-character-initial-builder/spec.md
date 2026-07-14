## MODIFIED Requirements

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

## ADDED Requirements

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

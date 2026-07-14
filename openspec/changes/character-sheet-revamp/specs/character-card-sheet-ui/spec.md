## MODIFIED Requirements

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

### Requirement: Character Sheet refactor preserves responsive and visual behavior
The Character Sheet SHALL preserve player-visible content, accessible names, minimum touch targets, and mobile-first responsive behavior within the organization defined by the character-sheet-layout capability, which replaces the previous section order. The sheet's modules, tabs, card carousels, floating modules, Beastform, and Ranger Companion SHALL remain operable without horizontal page overflow at the established narrow viewport. Component extraction SHALL NOT introduce an additional loading state or speculative lazy boundary.

#### Scenario: Complete Character Sheet is inspected after extraction
- **WHEN** representative mobile and desktop Character Sheets are compared before and after a refactor that does not change the layout capability
- **THEN** identity, statistics, resources, attacks, equipment, cards, controls, and special panels preserve their content and interaction hierarchy without unintended visual or mechanical changes

#### Scenario: Special panel appears on mobile
- **WHEN** Beastform or Ranger Companion content is applicable at a 390 px viewport
- **THEN** the composed panel remains readable and keyboard operable without horizontal page scrolling or a new asynchronous loading transition

# Player Character Multiclass

## Purpose

Define canonical Multiclass authoring, correction, projection, subclass progression, Spellcast sourcing, and accessible presentation for advanced player characters.

## Requirements

### Requirement: Multiclass is an editable two-point Advancement
The Builder SHALL author Multiclass at Level 5 or higher through one available Tier 3 or Tier 4 source option. The selection SHALL consume both Advancement points for its ledger Level and SHALL contain one secondary Class distinct from the primary Class, exactly one Domain belonging to that secondary Class, and one Foundation Card belonging to a Subclass of that secondary Class. Class, Domain, and Foundation SHALL be independently editable and clearable without requiring unrelated or earlier Levels to be complete.

#### Scenario: Save an incomplete Multiclass
- **WHEN** the player selects a secondary Class and one of its Domains but has not selected its Foundation
- **THEN** the canonical selection remains saved, its second Advancement slot is covered, and assessment reports only the Foundation subchoice as pending

#### Scenario: Reject the primary Class as secondary
- **WHEN** the player attempts to select the current primary Class as the Multiclass Class
- **THEN** confirmation is rejected and the prior Multiclass selection remains unchanged

#### Scenario: Select exactly one secondary Domain
- **WHEN** the secondary Class declares two Domains and the player confirms one
- **THEN** Multiclass grants access to that Domain only and does not grant the other

### Requirement: Multiclass corrections preserve player intent
Changing or clearing a Multiclass subchoice SHALL update only the addressed canonical value and its materialized owned instance. A known downstream Domain or Foundation that becomes incompatible SHALL remain persisted, visible, and invalid until replaced or cleared; it SHALL NOT be silently rewritten. Reconfirming an unchanged Class or Foundation SHALL reuse its existing instance and mutable state. Failed commands SHALL mutate nothing.

#### Scenario: Change secondary Class after choosing Foundation
- **WHEN** the player replaces the secondary Class and the retained Foundation belongs to the prior Class
- **THEN** the new Class is saved, the known Foundation remains assigned and invalid, and the Builder offers an explicit correction

#### Scenario: Reconfirm the same Foundation
- **WHEN** the player confirms the already selected secondary Foundation definition
- **THEN** the existing owned instance ID, card state, and player-authored values are preserved

### Requirement: Multiclass grants only its canonical secondary benefits
A complete rules-valid Multiclass SHALL project the secondary Class Feature, the selected Domain access, and the selected Foundation features. It SHALL NOT project the secondary Hope Feature, starting Evasion, starting Hit Points, Class Items, starting Equipment, suggested Traits, or initial Domain Cards. The primary Class, its Hope Feature, its starting statistics, and its Foundation SHALL remain active.

#### Scenario: Project a complete secondary Class
- **WHEN** a primary Druid completes a valid secondary Bard Multiclass
- **THEN** the Sheet presents the Bard Class Feature and selected Bard Foundation while retaining the Druid Class and omitting the Bard Hope Feature and starting statistics

#### Scenario: Multiclass Domain card is acquired
- **WHEN** a Level 6 card opportunity selects from the chosen Multiclass Domain
- **THEN** only cards at Level 3 or lower are eligible because the Multiclass limit is half the acquisition Level rounded up

### Requirement: Primary and Multiclass Subclasses progress as independent branches
The system SHALL derive one branch from the primary Foundation and one from the Multiclass Foundation. A remaining legal Subclass Advancement SHALL allow the player to choose either branch and SHALL accept only that branch's next missing tier. Source-Tier crossings and finite official upgrade opportunities SHALL determine availability; the system SHALL NOT persist branch ranks or impose a card-name rule.

#### Scenario: Choose which branch receives Specialization
- **WHEN** the Tier 4 Subclass option remains after Tier 3 Multiclass
- **THEN** the Builder offers the primary and Multiclass Specializations and commits exactly one selected branch

#### Scenario: Other branch remains Foundation
- **WHEN** the player specializes the primary branch after Multiclass
- **THEN** the secondary branch remains at Foundation and both branches continue to project their acquired features

### Requirement: Multiclass adds a contextual Spellcast source
When the Multiclass Foundation declares a Spellcast trait, projection SHALL add that Foundation and Trait as a distinct available source without replacing or ordering the primary source. A Spellcast Roll SHALL use the shared per-roll selector: a unique highest resolved source is recommended but remains changeable, and a highest-value tie requires explicit selection. Reviewed non-roll expressions that reference the character's Spellcast trait SHALL resolve the highest available value according to their existing card-specific rules.

#### Scenario: Foundations use different Spellcast traits
- **WHEN** the primary Foundation provides Instinct `+1` and the Multiclass Foundation provides Agility `+2`
- **THEN** both sources are available for each Spellcast Roll, Agility is initially recommended, and the player may choose Instinct before confirming

#### Scenario: Non-roll capacity uses the highest value
- **WHEN** a reviewed token capacity references the character's Spellcast trait and the two available resolved values are `+1` and `+3`
- **THEN** the capacity resolves from `+3` without persisting a Spellcast preference or opening a roll selector

### Requirement: Builder and Sheet present Multiclass accessibly
The Level Up interface SHALL identify Multiclass's source Tier, two-point cost, once-per-character state, and derived Class, Domain, and Foundation subrequirements. It SHALL provide legal filtered choices, complete official card content, current selections, replace and clear controls, accessible rule conflicts, keyboard operation, at least 44 by 44 CSS pixel touch targets, and a mobile layout without horizontal page scrolling. The Character Sheet SHALL present the secondary Class Feature and Foundation separately from the primary branch without duplicating canonical card instances.

#### Scenario: Complete Multiclass on mobile
- **WHEN** the player edits the Multiclass subchoices at a 390 px viewport
- **THEN** source Tier, Class, Domain, Foundation, status, and correction controls remain readable and keyboard operable without horizontal page scrolling

#### Scenario: Open the Sheet while Multiclass is pending
- **WHEN** the secondary Class is selected but Domain and Foundation are pending
- **THEN** the Character Sheet remains accessible, presents only authoritative completed projections, and the Builder retains the partial selection

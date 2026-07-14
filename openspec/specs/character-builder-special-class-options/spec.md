# Character Builder Special Class Options

## Purpose

Define when class-specific creation steps appear and how their readiness is derived without turning in-play features into creation gates.

## Requirements

### Requirement: Special creation steps follow canonical eligibility
The Builder SHALL expose a Companion step only when the character has a selected Beastbound Ranger Foundation feature, whether from the primary class or a valid multiclass source. Wayfinder Rangers and all other characters SHALL NOT receive a Companion creation requirement. The step SHALL appear after Domain Cards without changing the Class → Traits → Equipment → Domain Cards sequence. Its visibility and progress SHALL update when the Foundation changes.

#### Scenario: Select Beastbound Ranger
- **WHEN** a character selects the Beastbound Foundation
- **THEN** Companion appears after Domain Cards with a pending status until its required profile fields are filled

#### Scenario: Replace Beastbound with Wayfinder
- **WHEN** a character with a partially completed Companion replaces Beastbound with Wayfinder
- **THEN** the Companion step and its pending count disappear, its data remains recoverable in the record, and no Companion runtime is available on the Sheet

#### Scenario: Re-select Beastbound
- **WHEN** the same character re-selects Beastbound
- **THEN** the Companion step returns with its previously saved fields and readiness recomputed from those fields

### Requirement: Companion readiness is derived from required data
The Builder SHALL derive Companion completion without a manual checkbox. The required authored fields SHALL be an animal name, animal kind, two Companion Experience names, and an attack description; each text value SHALL contain at least one non-whitespace character, but the two Experience names MAY match. A valid physical or magic damage type SHALL be present and visible, with the displayed physical default allowed. Portrait and GM approval SHALL NOT be required for completion. The Builder SHALL save and display partial entries without blocking navigation.

#### Scenario: Type only one character in the name
- **WHEN** an eligible player enters a non-whitespace character in the Companion name while the other required fields are empty
- **THEN** the name field counts as filled, the Companion step remains pending, and its progress shows the remaining fields

#### Scenario: Complete all starting fields
- **WHEN** an eligible player provides name, kind, both Experiences, attack description, and a valid damage type
- **THEN** the Companion step becomes complete automatically without a separate confirmation action

#### Scenario: Erase a required field
- **WHEN** the player removes one required value from an otherwise complete Companion
- **THEN** the step returns to pending while the remaining data stays saved

### Requirement: Class extras are contextual, not fabricated creation gates
The Builder SHALL use the SRD to distinguish creation-time authored auxiliary profiles from in-play class features. Druid Beastform SHALL remain an optional in-play selection on the Character Sheet, with a contextual route or pointer from the Druid class information. Bard Rally Die, Guardian Unstoppable Die, Seraph Prayer Dice, Wizard Strange Patterns, and other class/subclass features SHALL remain accessible through their existing Sheet/card controls rather than additional required Companion-like Builder steps.

#### Scenario: Choose Druid
- **WHEN** the player selects Druid and views its class information
- **THEN** the Builder points to the Sheet Beastform control, but no Beastform completion step is required during creation

#### Scenario: Choose Seraph
- **WHEN** the player selects Seraph
- **THEN** no auxiliary Companion step appears and Prayer Dice remain an in-play Sheet feature

### Requirement: Special options are usable on mobile and in all supported languages
The Companion form SHALL present one-column controls at narrow widths, with readable SRD-derived guidance, clear labels, accessible status, and touch targets of at least 44 CSS pixels. It SHALL avoid horizontal overflow at 390, 1024, and 1440 CSS pixels. EN/ES/PT copy SHALL localize visible terms while preserving canonical stored IDs and values.

#### Scenario: Complete Companion on a narrow screen
- **WHEN** the Builder is viewed at 390 CSS pixels with a Beastbound Foundation
- **THEN** all required fields, progress, and guidance remain reachable without horizontal scrolling or a manual completion checkbox

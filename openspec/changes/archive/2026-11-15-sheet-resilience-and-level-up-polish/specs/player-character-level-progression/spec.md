## ADDED Requirements

### Requirement: The current Level and the Level being edited are labelled apart
Level Up SHALL label the Level control as the character's current Level and SHALL identify the open Level separately as the Level being edited, in every interface language, so the two are never presented under the same label.

#### Scenario: Editing an earlier Level
- **WHEN** a Level 10 character opens Level 8 in Level Up
- **THEN** the Level control reads as the current Level, 10, and the open Level is identified as Level 8

### Requirement: Level Up steps have one heading and one sequence
Each step and each Advancement slot SHALL have exactly one visible heading. The Companion steps of a Beastbound character SHALL continue the numbered sequence after the Domain Card step. The Domain Card selectors SHALL group their choices by Domain and show each card's Level.

#### Scenario: Slot heading is not repeated
- **WHEN** the player opens the Advancements step
- **THEN** the selected slot is named once

#### Scenario: Companion steps are numbered
- **WHEN** a Beastbound Ranger opens Level 2
- **THEN** the Companion Experience and Companion training steps carry the numbers that follow the Domain Card step

#### Scenario: Domain Card choices are grouped
- **WHEN** a Seraph opens the Domain Card step
- **THEN** the choices appear under Splendor and Valor groups, each with its Level

### Requirement: Verified Level Up behavior is covered by regression tests
The test suite SHALL cover, at component level, the Companion steps of a character whose Companion joined through Multiclass, the refusal of a Hit Point Advancement at the capacity maximum with its reason, and a complete Level Up render in Spanish and Portuguese.

#### Scenario: Capacity maximum in Portuguese
- **WHEN** a character with 12 Hit Point slots opens an Advancement slot in Portuguese
- **THEN** the Hit Point option is unavailable and states the maximum of 12 in Portuguese

## MODIFIED Requirements

### Requirement: Advancement options show their description and per-Tier limit
The Advancements step SHALL list each Advancement option available through the Level's Tier exactly once, with its localized name and its SRD description shown once, and with one choice for each source Tier that offers the option, showing the marks used and allowed for that Tier. A choice that cannot currently be taken SHALL remain visible, visually subdued, with the reason: its limit is reached, it needs both of the Level's slots, it is excluded by a Subclass or Multiclass choice, Multiclass is not available before Level 5, or the capacity maximum is reached. Confirming a choice SHALL store its source Tier and SHALL continue to be validated by the existing progression rules.

#### Scenario: Review Tier 2 options
- **WHEN** a Level 2 character with no Advancements opens the Advancements step
- **THEN** Increase Traits shows 0 of 3, Hit Point slot 0 of 2, Stress slot 0 of 2, Increase Experiences 0 of 1, additional Domain Card 0 of 1, and Evasion 0 of 1

#### Scenario: Limit reached
- **WHEN** a character has taken the Tier 2 Evasion Advancement at Level 2 and opens Level 3
- **THEN** Evasion shows 1 of 1 and states that its Tier 2 limit is reached

#### Scenario: Earlier Tier option at a later Level
- **WHEN** a Level 5 character still has an unused Tier 2 Hit Point mark
- **THEN** the Hit Point option offers its Tier 2 choice as available alongside its Tier 3 choice

#### Scenario: Two-slot option with one slot used
- **WHEN** a Level 5 slot already holds a one-slot Advancement
- **THEN** Proficiency and Multiclass are shown as unavailable because they need both slots

#### Scenario: Tier 4 lists each option once
- **WHEN** a Level 8 character opens the Advancements step
- **THEN** nine options are listed, each description appears once, and Increase Traits offers Tier 2, Tier 3, and Tier 4 choices

### Requirement: Level Up is usable on a phone
The Level navigation and every step SHALL fit a 390-pixel viewport without horizontal scrolling, with one Level open at a time, a counter on each Level and each step, persistent labels, visible focus, and controls at least 44 CSS pixels tall. The Level navigation SHALL be compact: all attained Levels SHALL be reachable within the first screen of the section on a phone.

#### Scenario: Level 10 character on a phone
- **WHEN** a Level 10 character opens Level Up at a 390-pixel viewport
- **THEN** all nine Levels are reachable from compact navigation that fits the first screen, one Level's steps are open, and nothing overflows horizontally

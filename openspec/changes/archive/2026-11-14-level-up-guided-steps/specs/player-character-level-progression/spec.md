## ADDED Requirements

### Requirement: Level Up presents the SRD steps for every attained Level
For each attained Level the Builder SHALL present, in SRD order, the Tier Achievement step when the Level is 2, 5, or 8, the Advancements step with its two slots, the automatic gains, and the Domain Card step, each with a short localized explanation of what the player does there. The same steps SHALL be used for every Tier; only the available options and limits differ. The Level list SHALL show each attained Level with its Tier and counter, and the selected Level SHALL remain addressable by URL.

#### Scenario: Open Level 2
- **WHEN** the player opens Level 2
- **THEN** the Level shows a Tier Achievement step for a new Experience at +2, an Advancements step with two slots, the automatic gains, and a Domain Card step, in that order

#### Scenario: Open Level 3
- **WHEN** the player opens Level 3
- **THEN** no Tier Achievement step is shown and the remaining steps appear in the same order

### Requirement: Automatic gains are shown and never counted
The Builder SHALL show the gains a Level applies without a player choice as automatic information: +1 Proficiency at Levels 2, 5, and 8; +1 to all damage thresholds at every Level; and cleared Trait marks at Levels 5 and 8. Automatic gains SHALL NOT contribute to a Level's completed or total counters, and a Level in which the player has chosen nothing SHALL report zero completed.

#### Scenario: Fresh Level 2 counter
- **WHEN** a non-Ranger character reaches Level 2 and has made no Level 2 choice
- **THEN** the Level reads 0 of 4 and lists Proficiency +1 and damage thresholds +1 as automatic

#### Scenario: Fresh Level 3 counter
- **WHEN** that character reaches Level 3 and has made no Level 3 choice
- **THEN** the Level reads 0 of 3

#### Scenario: Trait marks clear at Level 5
- **WHEN** the player opens Level 5
- **THEN** the automatic gains state that marked Traits are cleared, alongside Proficiency +1 and damage thresholds +1

### Requirement: Advancement options show their description and per-Tier limit
The Advancements step SHALL list every Advancement option defined for the Level's Tier or an earlier Tier that still has marks, each with its localized name, its SRD description, and the marks used and allowed for the Tier whose option it consumes. An option that cannot currently be taken SHALL remain visible with the reason: its limit is reached, it needs both of the Level's slots, it is excluded by a Subclass or Multiclass choice, or Multiclass is not available before Level 5. Confirming an option SHALL continue to be validated by the existing progression rules.

#### Scenario: Review Tier 2 options
- **WHEN** a Level 2 character with no Advancements opens the Advancements step
- **THEN** Increase Traits shows 0 of 3, Hit Point slot 0 of 2, Stress slot 0 of 2, Increase Experiences 0 of 1, additional Domain Card 0 of 1, and Evasion 0 of 1

#### Scenario: Limit reached
- **WHEN** a character has taken the Tier 2 Evasion Advancement at Level 2 and opens Level 3
- **THEN** Evasion shows 1 of 1 and states that its Tier 2 limit is reached

#### Scenario: Earlier Tier option at a later Level
- **WHEN** a Level 5 character still has an unused Tier 2 Hit Point mark
- **THEN** the Tier 2 Hit Point option is listed as available alongside the Tier 3 options

#### Scenario: Two-slot option with one slot used
- **WHEN** a Level 5 slot already holds a one-slot Advancement
- **THEN** Proficiency and Multiclass are shown as unavailable because they need both slots

### Requirement: Leveling guidance is available from the SRD
The Level Up section SHALL state briefly that the party levels up together when the GM decides a narrative milestone is reached, usually about every three sessions, and SHALL name the four Tiers and their Levels. It SHALL offer the floating Rules & guidance module with the SRD's four leveling steps and Multiclass rules in English, Spanish, and Brazilian Portuguese. The Tier Experience input SHALL show official Experience examples as inspiration, not presets. Opening guidance SHALL NOT change character data.

#### Scenario: Read the leveling guide
- **WHEN** the player opens Rules & guidance in Level Up
- **THEN** the guide explains Tier Achievements, Advancements, Damage Thresholds, and Domain Cards and the record is unchanged

### Requirement: Level Up is usable on a phone
The Level list and every step SHALL fit a 390-pixel viewport without horizontal scrolling, with one Level open at a time, a counter on each step, persistent labels, visible focus, and controls at least 44 CSS pixels tall.

#### Scenario: Level 10 character on a phone
- **WHEN** a Level 10 character opens Level Up at a 390-pixel viewport
- **THEN** all nine Levels are reachable in a vertical list, one Level's steps are open, and nothing overflows horizontally

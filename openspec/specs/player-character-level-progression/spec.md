# Player Character Level Progression

## Purpose

Define the freely navigable, rules-valid, and correctable Level 2–10 progression flow over the canonical player-character ledger.
## Requirements
### Requirement: Level progression is freely navigable and correctable
The Builder SHALL expose every attained Level from 2 through the character's current Level and SHALL allow the player to open, replace, or clear any current Tier-achievement, Advancement, or normal Domain Card choice in any order. A derived complete Level SHALL remain editable. Earlier pending or invalid requirements SHALL NOT block later Levels, other Builder sections, or the Character Sheet.

#### Scenario: Correct a completed Level
- **WHEN** the player opens a Level whose derived requirements are complete and replaces one Advancement
- **THEN** the replacement is persisted and the Level's current status is derived again without requiring an unlock or reset

#### Scenario: Edit Level 6 before Level 2
- **WHEN** a Level 6 character has pending choices at Levels 2 through 5
- **THEN** the player can edit Level 6 and can still open the Character Sheet

### Requirement: Progression selectors enforce rules without closing Levels
Progression selectors SHALL expose choices legal for the exact ledger Level, its point budget, and every unmarked source-Tier option at or below that Level's Tier. Card selectors SHALL also enforce Class or Multiclass Domain, Subclass branch sequence, and acquisition-Level limits. Confirmation SHALL re-evaluate source-Tier marks, exclusions, and all other rules and SHALL atomically reject an illegal, stale, malformed, unknown, or dangling request without changing the record. Completed Levels SHALL remain open for clearing or replacement with another currently legal choice.

#### Scenario: Try a Domain Card above the ledger Level
- **WHEN** the player assigns a canonical Level 6 Domain Card to the Level 3 normal Domain slot
- **THEN** confirmation is rejected, the prior Level 3 selection and ownership remain unchanged, and the interface explains the Level limit

#### Scenario: Choose an unused lower-Tier option
- **WHEN** a Level 8 character still has an unmarked Tier 3 Proficiency option
- **THEN** the Level 8 selector offers that Tier 3 source option and identifies its two-point cost separately from Tier 4 Proficiency

#### Scenario: Change Class after building later Levels
- **WHEN** a primary-Class correction makes several existing progression choices ineligible
- **THEN** all later choices remain assigned and visibly invalid for correction, but no new directly ineligible selection can be confirmed

### Requirement: Progression edits save canonical slot provenance
Every confirmed progression edit SHALL immutably update the exact Level and slot it addresses, persist the selected Advancement's source Tier, and save through the shared character repository before reporting success. The ledger SHALL retain only the current choice in each slot. Reconfirming an unchanged canonical choice with the same source Tier SHALL preserve its existing instance, mutable state, and player-authored content.

#### Scenario: Reload an edited earlier Level
- **WHEN** the player changes the Level 3 Domain Card, then reloads while later Levels remain incomplete
- **THEN** the Level 3 slot references the replacement instance and unrelated Levels and card state remain unchanged

#### Scenario: Reconfirm the same Subclass card
- **WHEN** a Subclass Advancement already references the confirmed canonical definition and source Tier
- **THEN** the existing instance ID and mutable state are reused

#### Scenario: Change only the source Tier
- **WHEN** a Level 8 Advancement is corrected from an available Tier 4 option to its available Tier 3 equivalent
- **THEN** the ledger Level remains 8, the selection records Tier 3 provenance, and assessment releases the Tier 4 mark

### Requirement: Progression derives requirements and effects from current choices
The system SHALL derive every Level's Tier achievement, exactly two required Advancement points, normal Domain Card acquisition, completed/total count, and `complete`, `pending`, or `invalid` state. A partial Level MAY spend zero or one point but SHALL NOT exceed two; it becomes complete only when exactly two legal points and its other required choices are present. The system SHALL enforce each option's source-Tier availability and remaining marks independently from the ledger Level's Tier. It SHALL project valid Trait, Hit Point, Stress, Experience, Domain Card, Evasion, Subclass, Proficiency, Multiclass, and automatic Level effects from canonical provenance and SHALL NOT persist completion flags, counters, final totals, crossed-out options, or duplicated effects.

#### Scenario: Experience Advancement changes two Experiences
- **WHEN** one valid Advancement selects two distinct canonical Experiences
- **THEN** projection adds `+1` to each selected Experience and assessment consumes one Advancement slot

#### Scenario: Tier achievement is partially complete
- **WHEN** a Level 5 entry has its automatic Proficiency increase but no Tier Experience
- **THEN** the automatic increase projects, the Experience remains pending, and the displayed count is derived from the requirement leaves

#### Scenario: Tier 4 character lacks Specialization
- **WHEN** a Level 8 character selects a Subclass Advancement for a branch that owns only Foundation
- **THEN** that branch's Specialization is the valid next Subclass card and its Mastery remains sequence-ineligible

#### Scenario: Proficiency consumes the Level budget
- **WHEN** a Level confirms an available Tier 3 or Tier 4 Proficiency option
- **THEN** it consumes both Advancement points and no second Advancement can be selected for that Level

### Requirement: Advancement options enforce their SRD costs and marks
Trait, Hit Point, Stress, Experience, additional Domain Card, and Evasion options SHALL exist in source Tiers 2, 3, and 4. Subclass, Proficiency, and Multiclass options SHALL exist only in source Tiers 3 and 4. A ledger Level MAY consume an unmarked option from its own Tier or a lower Tier. A Trait Advancement SHALL cost one point, select two distinct Traits unmarked in the acquisition-Level Trait window (Levels 2–4, 5–7, or 8–10), independently of source Tier, add `+1` to each, and allow three selections per source Tier while those Trait marks remain available; Levels 5 and 8 SHALL clear Trait marks without refunding consumed source-Tier option marks. Hit Point and Stress SHALL each cost one point and allow two selections per source Tier. Experience SHALL cost one point, select two distinct Experiences acquired no later than that ledger Level, including its Tier-achievement Experience, and allow one selection per source Tier. Additional Domain Card and Evasion SHALL each cost one point and allow one selection per source Tier. Subclass SHALL cost one point and allow one selection in each of source Tiers 3 and 4. Proficiency SHALL cost two points, allow one Tier 3 and one Tier 4 selection, add `+1` Proficiency for each, and increase resolved weapon damage dice count through that Proficiency. Multiclass SHALL cost two points, use a Tier 3 or Tier 4 source option at Level 5 or higher, and allow one selection per character.

#### Scenario: Trait is already marked in the acquisition window
- **WHEN** a Trait Advancement attempts to select a Trait already increased in the same acquisition-Level window, even through a different source Tier
- **THEN** confirmation is rejected and the previous Level choices remain unchanged

#### Scenario: Same source Tier in a later Trait window
- **WHEN** a Trait Advancement selects a Trait whose only earlier increase used the same source Tier but was acquired in an earlier Trait window
- **THEN** the selection is legal, because Trait marks follow the acquisition-Level window and not the source Tier

#### Scenario: Source-Tier option has no marks remaining
- **WHEN** the player attempts another Advancement whose selected source Tier has no marks remaining
- **THEN** that source option is unavailable and confirmation cannot add it

#### Scenario: Both optional Proficiency increases remain available
- **WHEN** a character reaches Level 8 without selecting optional Proficiency in Tier 3
- **THEN** Tier 3 and Tier 4 each expose one distinct remaining Proficiency opportunity and either may consume a later Level's two-point budget

#### Scenario: Maximum normal Proficiency is derived
- **WHEN** a Level 10 character has initial Proficiency 1, automatic increases at Levels 2, 5, and 8, and both optional Proficiency selections
- **THEN** projection resolves Proficiency 6 without persisting the total

#### Scenario: Reuse a Trait after the Level 5 reset
- **WHEN** Agility and Strength were increased at Level 2 and the player selects both at Level 5 using a remaining Tier 2 Trait option
- **THEN** the selection is legal and consumes another Tier 2 option mark

#### Scenario: Two source Tiers do not bypass a Trait mark
- **WHEN** a Level 5 Trait selection from Tier 2 already increased Agility and Strength and another Level 5 selection from Tier 3 requests either Trait
- **THEN** the second selection is rejected atomically

### Requirement: Subclass and Multiclass enforce sequence and exclusion
A Subclass Advancement SHALL acquire exactly the next missing card for its selected primary or Multiclass branch in Foundation, Specialization, Mastery order and SHALL never acquire Mastery before that branch's Specialization. A Subclass Advancement SHALL cross out Multiclass for the same source Tier. Multiclass SHALL cross out the unused Subclass upgrade from its source Tier and every other Multiclass option. Crossings SHALL derive from source-Tier selections rather than the ledger Level where they were confirmed.

#### Scenario: Attempt Mastery before branch Specialization
- **WHEN** the selected branch owns only its Foundation and a command requests its Mastery Card
- **THEN** confirmation is rejected and that branch's Specialization remains its only legal Subclass upgrade

#### Scenario: Multiclass already exists
- **WHEN** any Level already contains the character's valid Multiclass Advancement
- **THEN** Multiclass is unavailable from every other source Tier and ledger Level

#### Scenario: Upgrade the remaining branch after Multiclass
- **WHEN** Multiclass consumed the Tier 3 source option and the Tier 4 Subclass option remains unmarked
- **THEN** the Tier 4 option may add the legal Specialization to either the primary or Multiclass Foundation branch

#### Scenario: Multiclass progression cannot reach Mastery
- **WHEN** a rules-valid Level 10 character owns Multiclass and has consumed the remaining Subclass upgrade opportunity
- **THEN** one branch may own Specialization while the other remains at Foundation and neither branch can legally acquire Mastery

### Requirement: Progression acquisition transactions are atomic and reversible
Tier Experiences, Subclass cards, additional Domain Cards, and normal per-Level Domain Cards SHALL be materialized as canonical owned entries or instances referenced by their acquiring slots. Replacing or clearing a slot SHALL remove its prior materialized value only when no other canonical selection references it. An unsuccessful transaction SHALL leave the record unchanged.

#### Scenario: Replace a Tier Experience
- **WHEN** the player changes the Experience created at Level 5
- **THEN** the Level 5 slot and canonical Experience entry are replaced atomically without changing other Experiences

#### Scenario: Clear a referenced card
- **WHEN** a progression card instance is still referenced by another canonical acquisition
- **THEN** clearing one slot does not remove the shared owned instance or its state

### Requirement: Progression Domain placement is free at acquisition and correction
A Domain Card materialized by a progression slot SHALL be placeable in Vault or Loadout without Recall cost. Replacing a card SHALL inherit its current location when that location is legal. A requested Loadout placement at capacity SHALL support one atomic eligible outgoing-card move to Vault. Correcting a prior Level SHALL NOT move, delete, or reset unrelated cards.

#### Scenario: Replace a loaded Level 4 card
- **WHEN** the player replaces a Level 4 Domain Card currently in the Loadout with another canonical Domain Card
- **THEN** the replacement inherits Loadout placement without Recall cost and unrelated card state remains unchanged

#### Scenario: Acquire into a full Loadout
- **WHEN** a first-time progression acquisition requests Loadout placement at the normal limit and names an eligible outgoing card
- **THEN** the incoming card becomes owned in Loadout, the outgoing card moves to Vault, and no Stress is marked

### Requirement: Current Level changes preserve player intent
Changing the current Level SHALL be transparent in both directions and SHALL NOT require confirmation or delete player choices. Raising the current Level SHALL first restore any hidden Levels up to the new Level exactly as they were left and SHALL then add empty canonical ledger entries for Levels never attained, without inventing choices. Lowering the current Level SHALL hide every Level above the new Level together with the cards and Experiences owned only by those Levels, keep them saved, and exclude them from the Builder's Level list, assessment, statistics, the Character Sheet, and card runtime. Values also referenced by a remaining Level SHALL stay active. Marked Hit Points, Stress, Armor Slots, and Hope SHALL be clamped to the maximums resolved for the new Level.

When hidden Levels are restored, a reference to an Experience or card that no longer exists SHALL be cleared so its slot is pending, a selection that no longer satisfies the current build SHALL be restored and reported invalid for correction, and restored Domain Cards beyond the Loadout capacity SHALL be placed in the Vault without displacing active cards.

#### Scenario: Raise a character from Level 4 to Level 7
- **WHEN** a Level 4 character with no hidden Levels is set to Level 7
- **THEN** empty entries for Levels 5, 6, and 7 are added while Levels 2 through 4 remain unchanged

#### Scenario: Lower a Level without losing choices
- **WHEN** a Level 7 character with populated Levels 5 through 7 is set to Level 4
- **THEN** the Level becomes 4 immediately with no confirmation, Levels 5 through 7 and the cards and Experiences they alone own are saved as hidden, and the Sheet reflects only Levels 2 through 4

#### Scenario: Return to a hidden Level
- **WHEN** that character is set back to Level 7
- **THEN** Levels 5 through 7 reappear with the same selections, card instances, and card state they had before being hidden

#### Scenario: Restore only part of the hidden Levels
- **WHEN** a character with hidden Levels 5 through 10 is set from Level 4 to Level 6
- **THEN** Levels 5 and 6 are restored and Levels 7 through 10 remain hidden and saved

#### Scenario: Edit a lower Level while higher Levels are hidden
- **WHEN** the player clears an Experience at Level 2 that a hidden Level 6 Advancement referenced and then returns to Level 6
- **THEN** the Level 6 Advancement is restored with that Experience reference cleared and reported pending, and no other restored choice changes

#### Scenario: Restore into a full Loadout
- **WHEN** restoring hidden Levels would bring back a Loadout Domain Card while five cards are already active in the Loadout
- **THEN** the restored card is placed in the Vault and the five active cards keep their places

#### Scenario: Undo a Level reduction
- **WHEN** a Level 7 character is lowered to Level 4 and the player wants the earlier Level back
- **THEN** no confirmation was required to lower it, and setting the Level to 7 again restores the Level, ledger, ownership, and card state exactly as they were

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

### Requirement: Leveling guidance is available from the SRD
The Level Up section SHALL state briefly that the party levels up together when the GM decides a narrative milestone is reached, usually about every three sessions, and SHALL name the four Tiers and their Levels. It SHALL offer the floating Rules & guidance module with the SRD's four leveling steps and Multiclass rules in English, Spanish, and Brazilian Portuguese. The Tier Experience input SHALL show official Experience examples as inspiration, not presets. Opening guidance SHALL NOT change character data.

#### Scenario: Read the leveling guide
- **WHEN** the player opens Rules & guidance in Level Up
- **THEN** the guide explains Tier Achievements, Advancements, Damage Thresholds, and Domain Cards and the record is unchanged

### Requirement: Level Up is usable on a phone
The Level navigation and every step SHALL fit a 390-pixel viewport without horizontal scrolling, with one Level open at a time, a counter on each Level and each step, persistent labels, visible focus, and controls at least 44 CSS pixels tall. The Level navigation SHALL be compact: all attained Levels SHALL be reachable within the first screen of the section on a phone.

#### Scenario: Level 10 character on a phone
- **WHEN** a Level 10 character opens Level Up at a 390-pixel viewport
- **THEN** all nine Levels are reachable from compact navigation that fits the first screen, one Level's steps are open, and nothing overflows horizontally

### Requirement: Experience improvements respect acquisition chronology
Experience selectors and commands SHALL permit only distinct Experiences canonically acquired at or before the edited Level. Assessment SHALL identify existing future references as invalid and projection SHALL exclude their improvement effects while preserving the references for correction. Experience improvements SHALL NOT create a per-Trait-style marking restriction beyond their declared Advancement option limits.

#### Scenario: A future Experience is unavailable
- **WHEN** a Level 8 character edits the Experience Advancement at Level 2
- **THEN** Experiences acquired at Levels 5 and 8 are absent from the eligible choices and a direct command targeting either is rejected

#### Scenario: The current Tier Experience is available immediately
- **WHEN** the player creates the Level 5 Tier Experience and edits a Level 5 Experience Advancement
- **THEN** the new Experience is eligible together with another distinct previously acquired Experience

### Requirement: All Domain acquisition selectors share historical eligibility
Normal Level cards, additional Domain Advancements, and feature-granted Domain cards SHALL use the same eligibility policy at the acquiring Level: primary-class domains up to that Level, and valid acquired Multiclass domains up to half that Level rounded up. A Multiclass source acquired later SHALL NOT grant retrospective domain access. The UI SHALL match command validation, reject duplicate ownership, and reuse existing placement and atomic outgoing-card rules without spending Recall costs.

#### Scenario: Choose a Multiclass card in the normal Level slot
- **WHEN** a Level 5 Bard validly acquires a Ranger Multiclass with Sage access
- **THEN** its normal Level 5 Domain selector includes eligible unowned Sage cards up to Level 3 and excludes Sage cards of Level 4 or higher

#### Scenario: A future Multiclass is not retroactive
- **WHEN** that character edits the Level 4 Domain slot
- **THEN** Sage access from Level 5 is unavailable both in the selector and through a direct command

### Requirement: School of Knowledge grants independent Domain choices
Prepared, Accomplished, and Brilliant SHALL each create one independent Domain Card choice at the acquisition of their source Foundation, Specialization, or Mastery. A grant SHALL NOT consume Advancement points, an additional-card option mark, or the normal Level Domain slot. Its acquiring scope SHALL count it as a player choice and keep it editable, clearable, and visibly associated with its source feature.

#### Scenario: Prepared at creation
- **WHEN** a character selects School of Knowledge Foundation at creation
- **THEN** Prepared offers a third Level 1 Domain Card separately from the two normal creation choices

#### Scenario: Accomplished and Brilliant
- **WHEN** School of Knowledge Specialization is acquired at Level 5 and Mastery at Level 8
- **THEN** each Level has its own extra Domain Card requirement in addition to its normal card, without spending another Advancement point

#### Scenario: Prepared through Multiclass
- **WHEN** a character acquires School of Knowledge Foundation through a valid Level 5 Multiclass
- **THEN** Prepared belongs to Level 5 and follows that Level's domain eligibility, not a fabricated creation choice

#### Scenario: Full Loadout at a grant
- **WHEN** the player confirms an eligible grant card into a full Loadout with an eligible outgoing card
- **THEN** the incoming acquisition and outgoing Vault placement occur atomically without Recall cost and unrelated card state is preserved

### Requirement: Level Up verification covers every core class
Acceptance verification SHALL cover Bard, Druid, Guardian, Ranger, Rogue, Seraph, Sorcerer, Warrior, and Wizard, both Subclass branches, Tier boundaries, and relevant Multiclass cases against cited English SRD rules and official class-sheet checkbox limits. Tests SHALL distinguish automatic effects, explicit player choices, and intentionally manual contextual features. Existing unrelated test success SHALL NOT substitute for reproduction of the reviewed discrepancies.

#### Scenario: Common rules across classes
- **WHEN** each core class is evaluated at Levels 1, 2, 4, 5, 7, 8, and 10
- **THEN** the verification matrix checks Tier, automatic Proficiency, thresholds, source-Tier option costs/limits, Trait windows, acquisition eligibility, and capacities with recorded results

#### Scenario: Class-specific progression
- **WHEN** the class-specific matrix is executed
- **THEN** it covers Bard Rally and Guardian Unstoppable at Level 5, Druid Beastform Tier eligibility, Ranger Beastbound training and Experiences, Rogue Tier scaling, Seraph Spellcast-based Prayer Dice, Sorcerer Subclass progression, Warrior Level scaling, and all three School of Knowledge grants without adding contextual automation

### Requirement: Level Up shows cumulative Advancement marks and changes the Level in place
The Advancements step SHALL show, for every option available through the edited Level's Tier, the marks used out of all marks that option has across those Tiers, in addition to the used and allowed marks of each source Tier; an unused mark from an earlier Tier SHALL remain spendable in every later Tier. The Level Up section SHALL offer the same Level control as Getting Started, applying a higher or lower Level immediately without confirmation, reporting hidden and restored Levels, and remaining available at Level 1.

#### Scenario: Marks accumulate across Tiers
- **WHEN** a character has taken one Trait Advancement at Level 2 and opens Level 2, Level 5, and Level 8
- **THEN** the cumulative Trait marks read 1 of 3, 1 of 6, and 1 of 9 respectively

#### Scenario: Lower the Level from Level Up
- **WHEN** a Level 5 character selects Level 3 in the Level Up section
- **THEN** the Level becomes 3 without leaving the section, Levels 4 and 5 are saved hidden, and the note names them

#### Scenario: Raise the Level from Level 1
- **WHEN** a Level 1 character opens Level Up
- **THEN** the Level control is available to raise the Level even though no Level has choices yet

### Requirement: The additional Domain Card option keeps its source Tier's Level cap
An additional Domain Card Advancement SHALL accept only a card at or below the acquiring Level and, in addition, at or below the cap printed for the option's source Tier on the official class sheets: Level 4 for the Tier 2 option and Level 7 for the Tier 3 option; the Tier 4 option has no cap of its own. The cap SHALL be declared in the creation catalog, enforced on confirmation, and applied by the card selector. A saved selection above the cap SHALL remain owned and be reported as invalid for correction. The normal Level Domain Card and feature-granted Domain Cards SHALL NOT be subject to this cap.

#### Scenario: Spend a leftover Tier 2 option at Level 6
- **WHEN** a Level 6 character spends an unused Tier 2 additional-card option
- **THEN** a Level 5 card is rejected with the cap reason, a Level 4 card is accepted, and the record is unchanged by the rejection

#### Scenario: The cap never raises the Level limit
- **WHEN** a Level 5 character spends the Tier 3 additional-card option
- **THEN** cards of Level 6 and Level 7 are rejected and a Level 5 card is accepted

#### Scenario: Tier 4 option has no cap of its own
- **WHEN** a Level 9 character spends the Tier 4 additional-card option
- **THEN** a Level 9 card is accepted

#### Scenario: Existing card above the cap
- **WHEN** a saved record holds a Level 6 card on a Tier 2 additional-card option
- **THEN** the card stays owned, the Advancement is reported invalid, and the player can replace or clear it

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


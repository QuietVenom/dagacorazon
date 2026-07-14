## MODIFIED Requirements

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
Trait, Hit Point, Stress, Experience, additional Domain Card, and Evasion options SHALL exist in source Tiers 2, 3, and 4. Subclass, Proficiency, and Multiclass options SHALL exist only in source Tiers 3 and 4. A ledger Level MAY consume an unmarked option from its own Tier or a lower Tier. A Trait Advancement SHALL cost one point, select two distinct Traits unmarked for that source Tier, add `+1` to each, and allow three selections per source Tier while those Trait marks remain available; Levels 5 and 8 SHALL clear the prior Tier's Trait marks. Hit Point and Stress SHALL each cost one point and allow two selections per source Tier. Experience SHALL cost one point, select two distinct existing Experiences, and allow one selection per source Tier. Additional Domain Card and Evasion SHALL each cost one point and allow one selection per source Tier. Subclass SHALL cost one point and allow one selection in each of source Tiers 3 and 4. Proficiency SHALL cost two points, allow one Tier 3 and one Tier 4 selection, add `+1` Proficiency for each, and increase resolved weapon damage dice count through that Proficiency. Multiclass SHALL cost two points, use a Tier 3 or Tier 4 source option at Level 5 or higher, and allow one selection per character.

#### Scenario: Trait is already marked for the source Tier
- **WHEN** a Trait Advancement attempts to select a Trait already increased through the same source Tier
- **THEN** confirmation is rejected and the previous Level choices remain unchanged

#### Scenario: Source-Tier option has no marks remaining
- **WHEN** the player attempts another Advancement whose selected source Tier has no marks remaining
- **THEN** that source option is unavailable and confirmation cannot add it

#### Scenario: Both optional Proficiency increases remain available
- **WHEN** a character reaches Level 8 without selecting optional Proficiency in Tier 3
- **THEN** Tier 3 and Tier 4 each expose one distinct remaining Proficiency opportunity and either may consume a later Level's two-point budget

#### Scenario: Maximum normal Proficiency is derived
- **WHEN** a Level 10 character has initial Proficiency 1, automatic increases at Levels 2, 5, and 8, and both optional Proficiency selections
- **THEN** projection resolves Proficiency 6 without persisting the total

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

## REMOVED Requirements

### Requirement: Multiclass remains visible without provisional authoring
**Reason**: The `player-character-multiclass` capability now provides canonical partial authoring, assessment, projection, and presentation.

**Migration**: Replace the disabled deferred option with the source-Tier-aware Multiclass editor while preserving any migrated partial selection.

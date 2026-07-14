## MODIFIED Requirements

### Requirement: Advancement options enforce their SRD costs and marks
Trait, Hit Point, Stress, Experience, additional Domain Card, and Evasion options SHALL exist in source Tiers 2, 3, and 4. Subclass, Proficiency, and Multiclass options SHALL exist only in source Tiers 3 and 4. A ledger Level MAY consume an unmarked option from its own Tier or a lower Tier. A Trait Advancement SHALL cost one point, select two distinct Traits unmarked in the acquisition-Level Trait window (Levels 2–4, 5–7, or 8–10), independently of source Tier, add `+1` to each, and allow three selections per source Tier while those Trait marks remain available; Levels 5 and 8 SHALL clear Trait marks without refunding consumed source-Tier option marks. Hit Point and Stress SHALL each cost one point and allow two selections per source Tier. Experience SHALL cost one point, select two distinct Experiences acquired no later than that ledger Level, including its Tier-achievement Experience, and allow one selection per source Tier. Additional Domain Card and Evasion SHALL each cost one point and allow one selection per source Tier. Subclass SHALL cost one point and allow one selection in each of source Tiers 3 and 4. Proficiency SHALL cost two points, allow one Tier 3 and one Tier 4 selection, add `+1` Proficiency for each, and increase resolved weapon damage dice count through that Proficiency. Multiclass SHALL cost two points, use a Tier 3 or Tier 4 source option at Level 5 or higher, and allow one selection per character.

#### Scenario: Trait is already marked in the acquisition window
- **WHEN** a Trait Advancement attempts to select a Trait already increased in the same acquisition-Level window, even through a different source Tier
- **THEN** confirmation is rejected and the previous Level choices remain unchanged

#### Scenario: Trait is already marked for the source Tier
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

## ADDED Requirements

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


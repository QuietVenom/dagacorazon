## MODIFIED Requirements

### Requirement: Tier and Advancement rules come from one declarative catalog
The reference data SHALL declare Tier bands, Tier achievements, per-Level normal Domain Card acquisition, Advancement slot costs, source-Tier availability and marks, and mutual exclusions. It SHALL encode Levels 2, 5, and 8 as the Experience and Proficiency achievement Levels; two Advancement slots per attained Level; one normal Domain Card per attained Level; the canonical marks for Traits, Hit Points, Stress, Experiences, Domain Cards, Evasion, Subclass upgrades, Proficiency, and Multiclass in each source Tier; a two-slot cost for Proficiency and Multiclass; Subclass, Proficiency, and Multiclass source options beginning in Tier 3; Subclass and Multiclass exclusion within the same source Tier; and Multiclass as a once-per-character option. An unmarked option from a source Tier at or below the ledger Level's Tier SHALL remain available at a later Level.

#### Scenario: Assessment reads a source-Tier limit
- **WHEN** a character selects a fourth Trait Advancement whose `sourceTier` is Tier 2
- **THEN** assessment reports the selection invalid using the declarative three-mark Tier 2 Trait limit rather than the Tier where the later ledger Level occurs

#### Scenario: Second Multiclass appears in a later Tier
- **WHEN** a character already selected Multiclass from the Tier 3 option and selects the Tier 4 Multiclass option later
- **THEN** assessment reports the later selection invalid using the once-per-character rule

#### Scenario: Tier 3 Proficiency remains available in Tier 4
- **WHEN** a Tier 4 Level is edited while the Tier 3 and Tier 4 Proficiency options are both unmarked
- **THEN** reference resolution exposes two distinct two-point opportunities identified by source Tier

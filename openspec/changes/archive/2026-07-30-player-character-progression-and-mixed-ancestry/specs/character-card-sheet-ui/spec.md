## ADDED Requirements

### Requirement: Builder and Sheet expose non-blocking Level Up navigation
The character-specific Builder SHALL expose a Level Up section for the same `PlayerCharacterRecord`, and the selected attained Level SHALL be addressable through URL state without becoming persisted character data. Every Level, Builder section, and reciprocal Character Sheet link SHALL remain operable while the build is pending or contains a preserved downstream conflict.

#### Scenario: Deep-link to an incomplete Level
- **WHEN** a Level 7 character opens its Builder Level Up URL for Level 5
- **THEN** Level 5 requirements and current choices render for that exact character without requiring Levels 2 through 4 to be complete

#### Scenario: Open the Sheet from an invalid Level
- **WHEN** an earlier Class correction leaves the selected Level with an ineligible preserved Domain Card and the player follows the Character Sheet link
- **THEN** the same character Sheet opens and retains access to the rule-conflict explanation

### Requirement: Progression UI keeps every current choice editable
Each Level panel SHALL expose its applicable Tier achievement, Advancement choices and subchoices, and normal Domain Card slot with current values and explicit replace or clear controls. Complete panels SHALL remain editable. Selectors SHALL expose legal choices for the exact Level and explain why unavailable options fail their minimum Tier, per-Tier mark, point-budget, sequence, mutual-exclusion, Domain, or card-Level rule. Confirmation SHALL revalidate the choice and SHALL NOT disable unrelated controls when it is rejected.

#### Scenario: Reject an unavailable Advancement
- **WHEN** the player attempts to confirm an option that conflicts with the Level's Tier or remaining point budget
- **THEN** the prior value remains unchanged, an accessible rule message is announced, and navigation remains available

### Requirement: Mixed Ancestry renders as one actionable card
The Character Sheet SHALL render one ancestry presentation for a composed Mixed Ancestry, including its player-authored or fallback identity, both canonical source labels, top or bottom position, localized official text, coverage status, and standard controls for exactly the selected features. The UI SHALL NOT render the two source definitions as separate owned cards or expose controls from unselected source features.

#### Scenario: Mixed feature has a correctable use
- **WHEN** a selected ancestry feature declares an editable use tracker
- **THEN** the composed card renders the standard accessible use control and persists changes to the composed instance

### Requirement: Spellcast source choice uses one contextual dice selector
Invoking a sourced Spellcast Roll SHALL delegate source choice to the shared dice interface rather than adding a Character Sheet toggle or duplicating selectors inside spell cards. With one source, the interface SHALL identify and use it directly. With multiple sources, it SHALL present a per-roll radio-group or equivalent single-choice control containing each Trait, resolved modifier, and Foundation provenance; the unique highest value SHALL be preselected and labeled as the recommendation, while a highest-value tie SHALL require explicit choice. Confirmation SHALL launch the roll with the selected provenance, and cancellation SHALL launch no roll and mutate no character or card state.

#### Scenario: Unique highest source is recommended
- **WHEN** a Spellcast Roll is invoked with `Strength +3` and `Instinct +1` sources
- **THEN** the shared selector opens with `Strength +3` recommended and selected while keeping `Instinct +1` available before confirmation

#### Scenario: Tied highest sources require choice
- **WHEN** a Spellcast Roll is invoked with two highest sources at `+2`
- **THEN** the selector gives neither Foundation silent precedence and requires the player to choose one before enabling roll confirmation

#### Scenario: Next roll resolves sources again
- **WHEN** the player used a lower source on the prior Spellcast Roll and invokes another Spellcast Roll
- **THEN** the interface derives current sources again and does not persist the prior per-roll selection as a global or per-card preference

### Requirement: Progression and Mixed Ancestry remain responsive and accessible
The Level Up workspace and Mixed Ancestry authoring and presentation SHALL use semantic controls, associated labels, visible keyboard focus, announced status changes, touch targets of at least 44 by 44 CSS pixels, and layouts without horizontal page scrolling at the established mobile viewport. Choice summaries and rule conflicts SHALL remain understandable without color alone.

#### Scenario: Edit Mixed Ancestry on mobile
- **WHEN** the Heritage section is used at a 390 px viewport
- **THEN** both positioned source selectors, custom name, source details, validation, and confirmation remain readable and keyboard operable without horizontal page scrolling

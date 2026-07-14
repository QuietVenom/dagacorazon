## ADDED Requirements

### Requirement: Canonical record accepts partial character creation
The system SHALL persist canonical `schemaVersion: 3` `PlayerCharacterRecord` values whose initial mechanical choices are explicit nullable selections. Class, Foundation Subclass, Ancestry, Community, all six initial Traits, starting Equipment, two initial Experiences, and two initial Level 1 Domain Cards SHALL be allowed to remain empty without making the record structurally invalid. Background and Connections SHALL remain editable narrative fields and SHALL NOT be required for mechanical completion.

#### Scenario: Save a character before choosing a Class
- **WHEN** a record has a valid schema, Level, identity section, and empty Class, Foundation, Heritage, Trait, Equipment, Experience, and Domain Card selections
- **THEN** structural validation succeeds and mechanical assessment reports the applicable missing choices

#### Scenario: Background remains empty
- **WHEN** every required mechanical creation choice is valid but Background and Connections are empty
- **THEN** mechanical assessment does not count either narrative field as pending

### Requirement: Initial creation rules are derived from canonical selections
The system SHALL assess initial creation against the SRD rules without persisting their resolved totals. A legal initial Trait assignment SHALL contain exactly `+2, +1, +1, +0, +0, -1`; a character SHALL have two initial Experiences at `+2`, two Level 1 Domain Cards from the selected primary Class Domains, and only valid Tier 1 starting Equipment. The selected Class SHALL supply its canonical Domains, starting Evasion, starting Hit Point capacity, Class Features, and Hope Feature. A newly initialized character SHALL start with 6 Stress slots, 2 Hope, and Proficiency 1. Class-specific suggested Traits and Equipment SHALL be optional presets rather than legality rules.

#### Scenario: Trait assignment has the wrong distribution
- **WHEN** all six Traits are present but their values do not form the required initial multiset
- **THEN** the record remains loadable and initial-creation assessment marks the Trait assignment invalid

#### Scenario: Advanced character still uses starting Equipment
- **WHEN** a character is created directly at Level 6 and selects initial Equipment
- **THEN** that creation selection is assessed against Tier 1 Equipment while later Equipment acquisition remains outside level progression

#### Scenario: Class has not been selected
- **WHEN** a partial character has no primary Class
- **THEN** universal starting values remain derivable while Class Domains, Evasion, Hit Point capacity, Class Features, and Hope Feature remain unavailable

### Requirement: Canonical record stores selections instead of derived totals
The canonical record SHALL persist canonical references, player-authored text, explicit manual adjustments, acquisition selections, and mutable play state. It SHALL NOT persist derived Tier, completion status, completion counters, available Spellcast traits, class Domains, Evasion, maximum Hit Points, maximum Stress, maximum Hope, Proficiency, final Traits, damage thresholds, or card-derived modifiers.

#### Scenario: Export a resolved Level 5 character
- **WHEN** a Level 5 character with valid creation, progression, Equipment, and cards is serialized
- **THEN** the JSON contains the source selections and mutable marks but none of the derived totals or completion summaries

### Requirement: Canonical record has one progression ledger entry per attained level
For every Level from 2 through the character's current Level, the record SHALL contain exactly one ascending progression entry for that Level. Each entry SHALL represent the applicable Tier-achievement input, structured Advancement selections with a combined derived slot cost no greater than two, and the normal Domain Card acquisition for that exact Level. The ledger SHALL store current selections and SHALL NOT store a history of prior edits.

#### Scenario: Create a character directly at Level 6
- **WHEN** the player sets a new character's Level to 6
- **THEN** the canonical ledger contains entries for Levels 2, 3, 4, 5, and 6 with empty selection fields available for later completion

#### Scenario: Multiclass consumes two Advancement slots
- **WHEN** a Level 5 entry contains one structurally valid Multiclass Advancement
- **THEN** its derived slot cost is two and the entry does not require a duplicated second Multiclass object

### Requirement: Progression derives tier achievements and automatic level effects
Every ledger Level SHALL expose two Advancement slots and one normal Domain Card acquisition. Levels 2, 5, and 8 SHALL additionally require one new Experience at `+2`; reaching each of those Levels SHALL automatically contribute one Proficiency increase without persisting a completion flag. Trait advancement marks SHALL be derived within each Tier and treated as cleared at Levels 5 and 8. Tier, the cumulative `+1` damage-threshold increase per Level after Level 1, and all automatic achievement effects SHALL derive from the character's current Level and ledger selections.

#### Scenario: Level 5 tier Experience is still pending
- **WHEN** a Level 5 character has no Experience assigned to the Level 5 tier-achievement slot
- **THEN** assessment reports the Experience requirement as pending while the automatic Level 5 Proficiency increase remains derived

#### Scenario: Trait marks reset at a Tier boundary
- **WHEN** a Trait was increased during Tier 2 and is selected again for a valid Trait advancement at Level 5
- **THEN** assessment treats the earlier Tier's mark as cleared and evaluates the new Tier 3 selection independently

### Requirement: Progression assessment is bound to acquisition level
The system SHALL evaluate every Advancement and Domain Card using the ledger Level where that selection was acquired rather than the character's final Level. A normal Domain Card acquisition SHALL be limited to an eligible class Domain and a card at or below that ledger Level. A Multiclass Domain acquisition SHALL be limited to the selected Multiclass Domain and a card at or below half that ledger Level rounded up.

#### Scenario: Level 6 card is assigned to Level 3
- **WHEN** a Level 10 character's Level 3 ledger entry references a Level 6 Domain Card
- **THEN** the record remains loadable and assessment marks that Level 3 selection invalid

#### Scenario: Level 5 Multiclass Domain card exceeds its limit
- **WHEN** a Level 5 Multiclass acquisition references a Level 4 card from its selected Domain
- **THEN** assessment marks it invalid because the allowed card Level is at most 3

### Requirement: Build assessment derives stable requirement trees
The system SHALL derive stable requirement nodes for initial creation, each Tier achievement, each Advancement slot and selected subchoice, and each normal per-level Domain Card acquisition. Every node SHALL have a stable identifier, scope, machine-readable reason, and `complete`, `pending`, or `invalid` status. Per-section, per-level, and global completed/total counts SHALL be calculated from required leaf nodes and SHALL NOT be persisted.

#### Scenario: Assess an incomplete Level 5 Multiclass
- **WHEN** the Multiclass Advancement is selected with its Class and Domain present but its Foundation Card absent
- **THEN** assessment preserves the selection, reports the Foundation subchoice as pending, and derives the Level 5 count from the current required leaves

#### Scenario: Reload a partially completed level
- **WHEN** a record with one of two Advancement slots and no normal Domain Card is saved and reloaded
- **THEN** the same source selections remain and the evaluator derives the same pending nodes without saved checkmarks

### Requirement: Rules-invalid builds remain correctable
Known canonical selections that conflict with Class, Domain, Level, Tier, sequence, capacity, or another earlier selection SHALL remain structurally valid and persisted. The system SHALL report the conflict through assessment and SHALL NOT silently delete, replace, move, or rewrite the conflicting selection.

#### Scenario: Change the primary Class after later Domain choices
- **WHEN** the player changes the primary Class and previously selected later Domain Cards no longer belong to an accessible Domain
- **THEN** those cards remain assigned to their ledger slots and assessment marks the affected choices invalid until the player corrects them

### Requirement: Structural validation is independent from build assessment
Structural validation SHALL accept empty choices and known-but-rules-invalid selections. It SHALL reject malformed shapes, unsupported versions, duplicate instance IDs, dangling internal selection references, unknown canonical definitions, invalid mutable card state, and persisted resource marks outside structurally resolved bounds. Structural failure SHALL return a recoverable typed error and SHALL NOT mutate the supplied raw value.

#### Scenario: Load a known but ineligible card
- **WHEN** a ledger slot references an existing Domain Card that is too high for its acquisition Level
- **THEN** structural validation succeeds and build assessment reports the eligibility error

#### Scenario: Load a dangling card instance reference
- **WHEN** a creation or progression slot references a card instance absent from the owned card collection
- **THEN** structural validation returns a recoverable invalid-record error without changing the raw JSON

### Requirement: Character projection derives available values without fabrication
Projection SHALL derive every authoritative value available from the current selections and SHALL explicitly identify values whose required context is missing. It SHALL NOT substitute a default Class, Trait, Spellcast trait, Equipment profile, statistic, or card to make the projection complete. The numeric value zero SHALL remain distinct from an unavailable value.

#### Scenario: Trait has not been assigned
- **WHEN** a structurally valid record has no initial value for Strength
- **THEN** the projection reports Strength as unavailable rather than `0` and Strength-dependent actions receive a missing-context reason

#### Scenario: Character has an explicit zero Trait
- **WHEN** the initial Trait distribution assigns Strength `0`
- **THEN** the projection reports the authoritative numeric value `0` and does not classify it as missing

### Requirement: Spellcast sources derive from Foundation Cards
Projection SHALL derive available Spellcast trait sources from the character's acquired Foundation Card instances. It SHALL persist neither a global authoritative Spellcast trait nor Foundation-order precedence. A Spellcast Roll SHALL select among the currently available canonical sources, while reviewed non-roll highest-Spellcast expressions continue to use their existing runtime rules.

#### Scenario: Multiclass Foundations declare different Traits
- **WHEN** two acquired Foundation Cards declare different Spellcast traits
- **THEN** both sources are available to a Spellcast Roll and neither is stored as the character-wide default

#### Scenario: Character has no Spellcast Foundation
- **WHEN** no acquired Foundation Card declares a Spellcast trait
- **THEN** the projection exposes no Spellcast source and does not invent Instinct or another Trait

### Requirement: One canonical reference record replaces prototypes
The application SHALL contain one deliberately partial Level 6 canonical reference `PlayerCharacterRecord` expressed only through `schemaVersion: 3`, explicit creation selections, ledger entries for Levels 2–6, canonical instances, and mutable state. Production code SHALL NOT expose or depend on a parallel derived preview character, a Level 8 preview record, preview-only Equipment definitions, or preview fallback behavior. Tests MAY use focused builders that declare only their required context and SHALL NOT introduce another shared product prototype snapshot.

#### Scenario: Open the Character page with no saved characters
- **WHEN** storage contains no character records
- **THEN** the page loads the single current-schema reference record and all displayed values are projected from its canonical selections

#### Scenario: Search for obsolete preview exports
- **WHEN** the repository is checked after migration
- **THEN** no production or test module imports `PLAYER_CHARACTER_PREVIEW`, `PLAYER_CHARACTER_PREVIEW_RECORD`, or `PLAYER_CHARACTER_PREVIEW_EQUIPMENT`

### Requirement: Canonical records round-trip as portable JSON
The system SHALL serialize and parse the canonical character record without localized official text, duplicated definitions, derived values, assessment output, completion counters, or UI-only state. A successful parse/serialize/parse round trip SHALL preserve canonical selections and mutable state without shared object references.

#### Scenario: Round-trip a partial advanced character
- **WHEN** a structurally valid Level 6 record with completed and empty ledger slots is serialized and parsed
- **THEN** its Level, nullable slots, canonical references, card states, resource marks, and player-authored text are preserved exactly

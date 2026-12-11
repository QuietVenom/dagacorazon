# card-mechanics-regression-qa Specification

## Purpose

Define the regression boundary that protects curated card catalog, runtime,
persistence, and reusable UI contracts without treating the provisional
Character Sheet as final acceptance.
## Requirements
### Requirement: Curated catalog blocks have exhaustive regression coverage
The regression suite SHALL verify the exact canonical feature coverage,
source references, mechanical coverage classifications, and reviewed curation
manifests for Class, Ancestry, Community, Foundation, Specialization, Mastery,
all nine Domain blocks, Beastforms, and Ranger Companion definitions. A missing
or additional canonical identifier, an unaudited feature, an unreferenced
manual rationale, or an invalid source reference SHALL fail the suite.

#### Scenario: A curated manifest drifts from the canonical catalog
- **WHEN** a feature is added, removed, renamed, or left unaudited in a curated block
- **THEN** the catalog regression fails and identifies the affected block and canonical identifier

### Requirement: Shared runtime contracts have primitive-level regressions
Every mechanic, mutable-state kind, action composition, condition, expression
reference, lifecycle transition, roll purpose, and placement policy emitted by
the curated catalog SHALL have representative runtime regression coverage.
Equivalent card declarations SHALL share contract tests, while reviewed
exceptions SHALL retain targeted tests. Rejected commands SHALL be verified to
preserve character, card, resource, usage, state, and roll data atomically.

#### Scenario: A new executable contract lacks runtime coverage
- **WHEN** the curated catalog emits a runtime contract absent from the audited regression matrix
- **THEN** the regression suite fails until that contract is mapped to a representative test or an explicitly targeted exception

#### Scenario: A representative invalid command is submitted
- **WHEN** a tested primitive receives an out-of-bounds value, unavailable resource, invalid lifecycle context, or mismatched source
- **THEN** the runtime regression verifies that the complete command is rejected without partial mutation

### Requirement: Persisted mutable card state has shape-complete regressions
Every mutable card-state kind emitted by the current catalog SHALL round-trip a
non-default valid value through the canonical character record without copying
derived definitions or totals. The persistence regression SHALL also reject
unknown definitions, unsupported versions, malformed state, invalid canonical
references, and values outside declared structural bounds without overwriting
recoverable raw storage.

#### Scenario: A declared mutable state is saved and loaded
- **WHEN** a character record contains a valid non-default value for a mutable card-state kind
- **THEN** the value survives round-trip while official content, capacities, modifiers, and other derived data resolve again from canonical sources

#### Scenario: Persisted card data is invalid
- **WHEN** hydration receives an unknown reference, unsupported version, malformed state, or structurally invalid value
- **THEN** validation rejects the record and the storage boundary preserves the recoverable raw value

### Requirement: Reusable card controls have behavioral UI regressions
Every reusable active-card state control, bounded action input, usage
correction, lifecycle command, roll-purpose presentation, placement control,
permanent Vault choice, and disabled action state required by the curated
catalog SHALL have DOM-level behavioral coverage. Tests SHALL exercise
accessible names, keyboard operation, runtime-derived bounds, recoverable
disabled reasons, and correction paths without depending on complete-page
markup, CSS positioning, or the final Character Sheet composition.

#### Scenario: A player corrects active card state by keyboard
- **WHEN** the player focuses a runtime-valid correction control and activates it from the keyboard
- **THEN** the UI submits the canonical card command and preserves the accessible label, displayed bound, and remaining correction paths

#### Scenario: An action is unavailable
- **WHEN** current resources, usage, or Sheet-owned state make a card action invalid
- **THEN** the UI prevents activation and exposes a visible, specific, recoverable reason

#### Scenario: A triggered action with no game context
- **WHEN** an action whose rule applies on a roll, an attack, or damage is rendered with no such event in the app
- **THEN** the UI allows activation and shows no text asking the player to confirm the trigger

### Requirement: Regression completion uses the full stable-contract gate
The card mechanics regression SHALL pass catalog verification, the complete
automated test suite, ESLint, TypeScript checking, the production build, and
strict OpenSpec validation. It SHALL also record a responsive visual review of
the reusable card panel and controls at 390 px and 1440 px covering overflow,
legibility, visible focus, touch targets, and player correction paths.

#### Scenario: The mechanics regression is declared complete
- **WHEN** the implementation is ready to replace `TODO(cards-mechanics-regression-qa)`
- **THEN** every automated gate passes and the scoped mobile and desktop visual evidence is recorded with no unresolved blocking defect

### Requirement: Final Character Sheet acceptance remains deferred
Completing the card mechanics regression SHALL NOT claim coverage of Character
Creation, authoritative Spellcast-trait or multiclass selection, the final
creation-to-sheet persistence flow, complete-sheet end-to-end behavior, or the
final mobile and desktop visual composition. Project documentation SHALL retain
that work under `TODO(player-character-sheet-final-regression-qa)`.

#### Scenario: Stable card regression is documented as complete
- **WHEN** the stable catalog, runtime, persistence, component UI, and verification gates have passed
- **THEN** the mechanics TODO is marked complete while the final Character Sheet regression TODO remains pending in Post-funcionalidad


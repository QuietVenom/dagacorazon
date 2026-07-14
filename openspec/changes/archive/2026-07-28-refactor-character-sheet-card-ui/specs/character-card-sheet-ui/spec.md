## ADDED Requirements

### Requirement: Character Sheet UI preserves stable composition facades
The Character Sheet UI SHALL preserve `CharacterCardsPanel` and
`PlayerCharacterSheet` as supported component facades while their internal
presentation and interaction responsibilities are divided into cohesive
modules. `PlayerCharacterSheet` SHALL preserve its controlled and uncontrolled
usage and its `cardsContent` composition slot. Existing consumers SHALL NOT be
required to import internal section or control modules.

#### Scenario: Existing page composes the card panel
- **WHEN** an existing page supplies the Character Sheet data, optional update callback, and `CharacterCardsPanel` through `cardsContent`
- **THEN** it renders the same Character Sheet and card workspace through the supported facade imports without adopting internal module paths

#### Scenario: Character Sheet is rendered without a mutation callback
- **WHEN** a preview consumer renders `PlayerCharacterSheet` in uncontrolled mode
- **THEN** its local equipment and marked-resource interactions remain available without creating an independent persisted character record

### Requirement: Character Sheet modules retain explicit state and command boundaries
The Character Sheet UI SHALL pass immutable view data, transient feedback,
lifecycle state, and typed mutation commands through focused explicit
interfaces. Extracted card, sheet, Beastform, and Ranger Companion components
SHALL NOT read or write browser persistence, introduce global Character Sheet
state, or persist independent copies of canonical character data. All committed
changes SHALL continue through the single character-state container.

#### Scenario: Card state correction is confirmed
- **WHEN** the player corrects an active card token, usage, mode, or stored result from an extracted state control
- **THEN** the control submits a typed command through the character-state container and renders only the runtime-validated persisted result

#### Scenario: Ranger Companion panel is composed
- **WHEN** an eligible character renders the extracted Ranger Companion panel
- **THEN** the panel receives its explicit view model and commands without gaining direct storage access or expanding generic card article dependencies

### Requirement: Extracted controls use authoritative runtime decisions
Extracted Character Sheet UI modules SHALL use the supported card-runtime
facades for action availability, resolved bounds, numeric expressions, resource
capacity, derived statistics, lifecycle behavior, Beastform rules, and Ranger
Companion rules. Presentation helpers SHALL NOT duplicate or approximate those
decisions. Runtime validation SHALL remain authoritative when any command is
submitted.

#### Scenario: Persisted state changes while an action form is open
- **WHEN** an action appeared available before an unrelated character-state update but the submitted command is no longer valid
- **THEN** the extracted control reports the runtime's recoverable rejection and commits no partial character, card, resource, roll, or lifecycle mutation

#### Scenario: Shared bounded state is displayed
- **WHEN** an extracted state control renders a token pool whose capacity is derived from current character and card state
- **THEN** its displayed bounds and enabled correction paths come from the same runtime rule used to validate the submitted mutation

### Requirement: Interactive Character Sheet behavior has DOM and keyboard regressions
Every reusable interactive card or Character Sheet control SHALL have
behavior-focused DOM coverage for its player-visible state changes and keyboard
operation. Static server-rendered markup assertions MAY provide presentation
smoke coverage but SHALL NOT be the only regression for actions, selections,
state correction, lifecycle controls, Recall, Beastform, or Ranger Companion.
Interaction tests SHALL exercise the supported component facades or focused
public control contract rather than private hook state.

#### Scenario: Keyboard user executes a bounded token action
- **WHEN** a keyboard user focuses the spend selector, chooses a runtime-valid amount, and confirms the action
- **THEN** the test observes the accessible control state, submitted typed command, resulting persisted value, and selector reset through rendered DOM behavior

#### Scenario: Disabled action explains its state
- **WHEN** an action is unavailable because its runtime requirements are not satisfied
- **THEN** the DOM regression verifies that the action cannot be activated by keyboard and that its recoverable reason is visible and programmatically associated where required

### Requirement: Character Sheet refactor preserves responsive and visual behavior
The refactored Character Sheet SHALL preserve the existing section order,
player-visible content, accessible names, minimum touch targets, visual
language, and mobile-first responsive behavior. The complete sheet, card
collections, expanded controls, Beastform, and Ranger Companion SHALL remain
operable without horizontal page overflow at the established narrow viewport.
Component extraction SHALL NOT introduce an additional loading state or
speculative lazy boundary.

#### Scenario: Complete Character Sheet is inspected after extraction
- **WHEN** representative mobile and desktop Character Sheets are compared before and after the refactor
- **THEN** identity, statistics, resources, attacks, equipment, cards, controls, and special panels preserve their content and interaction hierarchy without unintended visual or mechanical changes

#### Scenario: Special panel appears on mobile
- **WHEN** Beastform or Ranger Companion content is applicable at a 390 px viewport
- **THEN** the composed panel remains readable and keyboard operable without horizontal page scrolling or a new asynchronous loading transition

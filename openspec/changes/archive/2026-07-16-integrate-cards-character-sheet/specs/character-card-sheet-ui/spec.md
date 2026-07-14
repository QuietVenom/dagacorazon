## ADDED Requirements

### Requirement: Character Sheet resolves cards from character state
The Character Sheet SHALL receive or load a canonical character record and SHALL project official card content, active modifiers, resources, and actions from the catalog and card runtime rather than from duplicated feature text.

#### Scenario: Active passive modifier changes a displayed stat
- **WHEN** a qualifying Touched card enters or leaves the Loadout
- **THEN** the affected Character Sheet stat updates from the runtime-derived modifiers without persisting that modifier on the character

### Requirement: Character Sheet presents Loadout and Vault
The Character Sheet SHALL provide mobile-first, collapsible Loadout and Vault sections that identify card name, domain, level, Recall Cost, location, activation state, and available actions.

#### Scenario: Inspect cards on a narrow viewport
- **WHEN** the sheet is displayed at a mobile viewport
- **THEN** Loadout and Vault remain readable and operable without horizontal page scrolling

### Requirement: Card actions are context-aware
The UI SHALL enable a card action only when the runtime reports that its activation, usage, trigger context, selection, and resource requirements can be satisfied. The runtime SHALL remain the authority when an action is submitted.

#### Scenario: Execute a Touched action
- **WHEN** the player supplies the required context and confirms an enabled Touched action
- **THEN** the UI submits one runtime command and renders the returned character, card, roll, damage, or external-target result

#### Scenario: Runtime rejects stale UI state
- **WHEN** state changes after an action was displayed as available and the runtime rejects submission
- **THEN** the UI preserves current state and presents a localized recoverable explanation

### Requirement: Automation coverage is visible
Every rendered feature SHALL identify whether it is structured, partial, or manual. Partial and manual features SHALL preserve official rules text and SHALL not imply that unverified narrative or external-target consequences were applied automatically.

#### Scenario: Grace target substitution is displayed
- **WHEN** Grace-Touched returns a target-resource replacement without a connected target model
- **THEN** the UI displays the replacement for player confirmation and labels the resolution as partial

### Requirement: Card controls are accessible
Card actions, alternatives, Loadout movements, rest controls, and state controls SHALL be keyboard operable, have accessible names, expose disabled reasons in text, and meet the existing minimum touch-target convention.

#### Scenario: Choose a Splendor alternative by keyboard
- **WHEN** a keyboard user opens Splendor-Touched and selects Stress or Hope
- **THEN** focus order, selected state, confirmation, and resulting resource changes are available without pointer input

### Requirement: Character state persists after interaction
Successful card actions, movements, rest transitions, and state-control changes SHALL update the persisted character record through one character-state boundary.

#### Scenario: Reload after using a per-rest action
- **WHEN** the player uses a per-rest Touched action and reloads the page
- **THEN** the action remains consumed until the appropriate rest completion event refreshes it


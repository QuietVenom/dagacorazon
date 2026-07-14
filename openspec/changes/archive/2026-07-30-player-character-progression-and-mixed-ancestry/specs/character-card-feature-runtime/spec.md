## ADDED Requirements

### Requirement: Runtime resolves effective instance features centrally
The runtime SHALL use one effective-feature resolver whenever it initializes, validates, enumerates, looks up, executes, refreshes, or presents features belonging to a card instance. An ordinary instance SHALL resolve its canonical definition features. A composed Mixed Ancestry instance SHALL resolve only its selected canonical top and bottom features and SHALL retain the source definition, feature ID, and position in all derived provenance.

#### Scenario: Execute a selected Mixed Ancestry action
- **WHEN** the player confirms an action declared by the selected bottom source feature
- **THEN** runtime resolves and executes that canonical feature against the composed instance state with its original source provenance

#### Scenario: Unselected source feature declares an action
- **WHEN** either source ancestry contains another feature that was not selected by the composition
- **THEN** that action is absent from lookup, reachability, and presentation

### Requirement: Composed features participate in every generic runtime path
Selected Mixed Ancestry features SHALL use the same declared state, bounds, actions, modifiers, attack profiles, lifecycle transitions, placement conditions, resource operations, and automation boundary as their source features. Runtime SHALL NOT add ancestry-name or source-definition branches to approximate selected-feature behavior.

#### Scenario: Selected feature refreshes on rest
- **WHEN** a selected source feature declares a per-rest usage and the applicable rest completes
- **THEN** the composed instance refreshes that usage through the generic lifecycle transition

#### Scenario: Selected feature contributes a modifier
- **WHEN** a valid selected source feature declares a deterministic always-active player modifier
- **THEN** projection includes the modifier once with composed-instance and source-feature provenance

### Requirement: Composed state excludes obsolete source mechanics
Creating or correcting a Mixed Ancestry SHALL initialize and validate state only for its current selected features. Replacing one source SHALL preserve state that remains compatible with an unchanged selected feature, remove state owned exclusively by the replaced feature, and initialize state required by the replacement in one atomic transition.

#### Scenario: Correct the bottom source
- **WHEN** a Mixed Ancestry retains its top feature and replaces its bottom feature
- **THEN** compatible top state remains, obsolete bottom state is removed, and required replacement state is initialized


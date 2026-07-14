## ADDED Requirements

### Requirement: Character Sheet coordinates card actions with dice rolls
The Character Sheet SHALL submit typed roll requests from card features to the existing dice interface and SHALL return immutable completed results to the runtime without requiring the player to re-enter die values. The sheet SHALL distinguish an unresolved request, a completed result, and an available post-roll action.

#### Scenario: Resolve Minor Illusion from its feature
- **WHEN** the player activates Minor Illusion and completes the requested Spellcast Roll
- **THEN** the resulting success or failure is returned to that feature with its source and Difficulty intact

### Requirement: Character Sheet renders declared advanced state controls
The Character Sheet SHALL render accessible controls for declared stored dice, dice pools, step dice, modes, selected values, and counters required by active curated features. Controls SHALL be omitted when state is not declared and SHALL submit mutations through the card runtime.

#### Scenario: Guardian inspects Unstoppable on mobile
- **WHEN** Unstoppable is active on a narrow viewport
- **THEN** its current die value, maximum, benefits, and available end action are operable without horizontal page scrolling

### Requirement: Character Sheet explains derived card effects
The Character Sheet SHALL expose the source card, feature, value, condition, and expiration for derived modifiers and temporary effects. It SHALL visually distinguish automatically applied mutations from partial external instructions and manual rules.

#### Scenario: Inspect Rogue Evasion provenance
- **WHEN** Rogue's Dodge contributes +2 Evasion
- **THEN** the Evasion breakdown identifies Rogue's Dodge and explains that it expires after the next successful incoming attack or next rest

### Requirement: Character Sheet confirms partial external results
The Character Sheet SHALL present typed external instructions as unresolved consequences for player confirmation or table use. Confirming visibility SHALL NOT create or mutate an adversary, ally, or scene record.

#### Scenario: Life Support targets an ally
- **WHEN** Life Support spends its Hope cost successfully
- **THEN** the sheet displays the ally Hit Point clear instruction as partial and does not report the ally as already updated

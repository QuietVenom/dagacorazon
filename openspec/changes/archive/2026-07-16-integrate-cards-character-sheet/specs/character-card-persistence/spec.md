## ADDED Requirements

### Requirement: Persist only canonical references and mutable state
The persisted character record SHALL store canonical definition IDs and character-owned mutable values. It SHALL NOT duplicate official card names, rules text, mechanics, localized labels, or derived modifiers.

#### Scenario: Save a character with cards
- **WHEN** a character with owned cards is saved
- **THEN** each card record contains its instance ID, `definitionId`, location, and mutable state only

### Requirement: Hydration resolves official definitions
Loading a persisted character SHALL resolve card definitions and localized content from the current catalog, then derive active modifiers and available actions from the resolved definitions.

#### Scenario: Language changes after save
- **WHEN** a character saved while using English is opened in Spanish or Brazilian Portuguese
- **THEN** the same definition IDs and mutable state are retained while visible content uses the selected locale or English fallback

#### Scenario: Definition cannot be resolved
- **WHEN** a persisted card references a definition absent from the current catalog
- **THEN** loading reports the invalid reference and does not silently fabricate or duplicate a definition

### Requirement: Card state round-trips without loss
Usage counts, tokens, counters, toggles, modes, step dice, dice pools, and stored results present in a card instance SHALL survive a save and load round-trip.

#### Scenario: Save and reload mutable card state
- **WHEN** a character card has non-default mutable state and the character is reloaded
- **THEN** the hydrated card instance contains the same validated mutable state

### Requirement: Persisted records are versioned
The persisted character-card record SHALL include an internal schema version and SHALL reject or explicitly migrate unsupported versions.

#### Scenario: Unsupported saved version
- **WHEN** the application loads a character record with an unsupported schema version
- **THEN** it reports a recoverable version error without overwriting the saved data


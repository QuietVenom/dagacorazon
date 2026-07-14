## MODIFIED Requirements

### Requirement: Card state round-trips without loss
Usage counts, tokens, counters, toggles, modes, selected values, step dice, dice pools, stored results, and canonical auxiliary-definition selections present in a card instance SHALL survive a save and load round-trip. Hydration SHALL validate referenced auxiliary definitions and SHALL derive their official statistics and text from the current catalog rather than persisted copies.

#### Scenario: Save and reload mutable card state
- **WHEN** a character card has non-default mutable state and the character is reloaded
- **THEN** the hydrated card instance contains the same validated mutable state

#### Scenario: Reload an active Hybrid Beastform
- **WHEN** a Druid with a valid Hybrid form, source forms, advantages, and features is saved and reloaded
- **THEN** the canonical selection survives and its resolved statistics are derived again from the Beastform catalog


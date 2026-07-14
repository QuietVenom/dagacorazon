## ADDED Requirements

### Requirement: Character Sheet and Builder share character-specific navigation
The Character Sheet SHALL be addressable at `/personaje/[characterId]` and its initial Builder SHALL be addressable at `/personaje/[characterId]/crear`, where `characterId` is the record's UUIDv7. Both views SHALL expose reciprocal navigation for the same character, and the Sheet link SHALL remain usable regardless of pending or rules-invalid assessment. The `/personaje` entry SHALL resolve an existing record or the canonical reference experience without causing a character-specific route to fall back to a different record.

#### Scenario: Move from Builder to Sheet
- **WHEN** a partial character with pending Class and Equipment choices follows the Character Sheet link
- **THEN** navigation opens `/personaje/[that-characterId]` and renders the same partial record

#### Scenario: Move from Sheet to Builder
- **WHEN** the player follows the edit or Builder link from a character-specific Sheet
- **THEN** navigation opens `/personaje/[that-characterId]/crear` without changing the record

#### Scenario: Character ID is valid but missing locally
- **WHEN** a character-specific Sheet or Builder route names a valid UUIDv7 absent from the repository
- **THEN** the view presents a recoverable missing-character state and does not render the first stored or reference character


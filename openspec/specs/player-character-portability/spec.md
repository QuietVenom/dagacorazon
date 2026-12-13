# player-character-portability Specification

## Purpose
Define how a player character travels and is managed outside the Builder: the portable character file, loading it as a copy with a report of unacceptable content, cloning and deleting a character, and showing a damaged character so it can be recovered.
## Requirements
### Requirement: Portable character file
The system SHALL export one character as a JSON document with `format` `dagacorazon-character`, a `version`, an export timestamp and the canonical record, produced by the canonical serialize contract. The document SHALL contain no localized official text, derived values or assessment output. The same download SHALL be available from the lobby, the Builder and the Resource Hub.

#### Scenario: Download the character being edited
- **WHEN** the player downloads the character open in the Builder
- **THEN** the browser receives one JSON file named after the character that holds the envelope and the current canonical record

### Requirement: Loading a character always creates a copy
Loading a character file SHALL add a new character with a new UUIDv7 ID and SHALL NOT replace or modify any stored character, including one whose ID equals the ID in the file. When a stored character has the same name, the new character SHALL receive the numeric copy suffix. Selections, card state, marks and player-authored text SHALL be preserved.

#### Scenario: Load a file exported from a stored character
- **WHEN** the player loads a file exported from a character that is still stored
- **THEN** both characters exist with different IDs, the same selections, and the loaded one carries a numeric suffix in its name

### Requirement: Clone a character
The lobby SHALL clone a valid character into an independent character with a new UUIDv7 ID, the same selections, card state and marks, and a name formed by the localized clone tag followed by the original name, such as `[Clon] Dakute`. Later edits to either character SHALL NOT affect the other. The action SHALL be labeled Clone in every supported language.

A character whose name begins with a clone tag in any supported language, compared without regard to case or leading spaces, SHALL NOT be cloned: the lobby SHALL show the clone control disabled with a localized reason telling the player to rename the character first, and the clone operation SHALL reject it without changing storage. The tag SHALL be ordinary name text that the player can edit or remove; no clone marker SHALL be persisted outside the name. A clone name SHALL never carry more than one clone tag. When the tagged name already exists, the new clone SHALL receive the numeric copy suffix.

#### Scenario: Clone and edit the copy
- **WHEN** the player clones a Level 5 character named Dakute and lowers the clone to Level 3
- **THEN** the clone is named `[Clon] Dakute` in Spanish and the original remains Level 5 with its selections unchanged

#### Scenario: A clone cannot be cloned while tagged
- **WHEN** the player views a character named `[Clon] Dakute`
- **THEN** its clone control is disabled with the reason, and no character is added

#### Scenario: Renaming unlocks cloning
- **WHEN** the player renames `[Clon] Dakute` to `Dakute the Elder`
- **THEN** the character can be cloned and its clone is named `[Clon] Dakute the Elder`

#### Scenario: Tag from another language still blocks
- **WHEN** the language is Spanish and a character is named `[Clone] Dakute`
- **THEN** its clone control is disabled

#### Scenario: Clone the original twice
- **WHEN** the player clones Dakute while `[Clon] Dakute` already exists
- **THEN** the new clone is named `[Clon] Dakute (2)`

### Requirement: Delete a character
The lobby SHALL delete a character only after a confirmation that names it and offers its download. Deleting SHALL be available for valid and damaged characters.

#### Scenario: Cancel a delete
- **WHEN** the player opens the delete confirmation and cancels
- **THEN** storage is unchanged

### Requirement: Damaged characters are shown and recoverable
A damaged stored character SHALL appear in the lobby in a visually distinct error state with its readable name when available, a localized description of the problem, the technical error path, a download of its unmodified raw JSON, and a delete action. It SHALL offer no Sheet or Builder entry. Opening the Sheet or Builder route of a damaged character SHALL show the same explanation and SHALL NOT report the character as missing.

#### Scenario: Lobby with one damaged character
- **WHEN** storage holds two valid characters and one damaged one
- **THEN** the lobby lists the two valid characters as usable and the damaged one in the error state with download and delete

#### Scenario: Download a damaged character
- **WHEN** the player downloads a damaged character
- **THEN** the file holds the stored raw value without migration or repair

### Requirement: Build status is visible outside the Builder
The lobby SHALL show each valid character's derived build status: completed and total required choices in a neutral presentation when choices are only pending, and a distinct error presentation with the count when assessment reports invalid choices. The Character Sheet SHALL show a notice with the invalid count and a link to the Builder when assessment reports invalid choices, and SHALL remain usable. Build status SHALL be derived from assessment and SHALL NOT be persisted.

#### Scenario: Unfinished character
- **WHEN** a character has four of five required choices complete and none invalid
- **THEN** the lobby shows `4/5` without an error presentation

#### Scenario: Character with a rule conflict
- **WHEN** a loaded character holds a known Domain Card above the Level its slot allows
- **THEN** the lobby marks the character as needing fixes with the count, and the Sheet shows the notice with a link to the Builder while its controls keep working

### Requirement: Loading reports unacceptable content before importing
When a character file fails structural validation for a repairable reason, the system SHALL build a repaired record and a report listing every removed, emptied, reset or clamped entry with its kind, location and original value, and SHALL import only after the player confirms. Cancelling SHALL leave storage unchanged. Repairable reasons SHALL be limited to: fields the record does not define, cards or equipment with unknown definitions, slots pointing to entries the record does not own, card state that does not match its declared state, and resource marks above their structural bound. The repaired record SHALL pass structural validation before import. The system SHALL NOT repair or remove known selections that only violate rules; those SHALL import unchanged and be reported by assessment.

#### Scenario: File with an unknown card
- **WHEN** the player loads a file whose record owns a card with a definition absent from the catalog, referenced by a Level 3 Domain Card slot
- **THEN** the report lists that definition and the emptied slot, and after confirmation the character imports with that slot pending

#### Scenario: File with an extra field
- **WHEN** the player loads a file whose record has a field the record does not define
- **THEN** the report lists the field and the confirmed import omits it

#### Scenario: Cancel a repair
- **WHEN** the player cancels the report
- **THEN** no character is added

#### Scenario: File that cannot be repaired
- **WHEN** the player loads a file whose record lacks a required section or uses an unsupported version
- **THEN** the load is rejected with the typed error and path, and no character is added

#### Scenario: File with a rule conflict only
- **WHEN** the player loads a structurally valid file with two Advancements that exceed a per-Tier limit
- **THEN** it imports without a report and assessment marks the conflict invalid


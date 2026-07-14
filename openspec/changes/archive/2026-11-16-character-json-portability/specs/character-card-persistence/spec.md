## MODIFIED Requirements

### Requirement: Storage distinguishes no data from invalid data
The character repository SHALL use the canonical reference record only when storage has no saved character records. A stored payload that is not valid JSON or is not a collection SHALL remain a recoverable error state for the whole collection and SHALL NOT be converted into the reference record for subsequent writes. Within a readable collection, each stored character SHALL be migrated and structurally validated on its own: a character that fails SHALL be reported as damaged with its typed error and path, and SHALL NOT prevent the other characters from being read, opened or saved. The raw value of a damaged character SHALL be preserved exactly, in its original position, through every later write, and SHALL NOT be migrated, rewritten or removed except by an explicit player delete.

#### Scenario: Storage is empty
- **WHEN** the repository reads an absent or valid empty character collection
- **THEN** the application may present the single canonical reference record without reporting recovery

#### Scenario: Storage contains invalid data
- **WHEN** the stored payload is not valid JSON or is not a collection
- **THEN** the repository preserves the raw payload, reports the typed error, and does not expose the reference record as a replacement saved character

#### Scenario: One stored character is damaged
- **WHEN** a collection of three characters contains one that fails structural validation
- **THEN** the repository returns the two valid characters and one damaged entry carrying its typed error, path and any readable name

#### Scenario: Save beside a damaged character
- **WHEN** the player saves a valid character while another stored entry is damaged
- **THEN** the save succeeds and the damaged entry's raw value is stored unchanged in its original position

## ADDED Requirements

### Requirement: Repository deletes records only on explicit request
The character repository SHALL remove a valid character by its UUIDv7 ID and a damaged entry by its stored position, and SHALL leave every other entry unchanged. No read, migration or save SHALL remove an entry.

#### Scenario: Delete one character
- **WHEN** the player confirms deleting one of three stored characters
- **THEN** storage holds the other two unchanged and the deleted ID reports as missing

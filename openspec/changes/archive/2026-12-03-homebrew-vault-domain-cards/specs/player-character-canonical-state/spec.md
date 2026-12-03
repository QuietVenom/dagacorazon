## ADDED Requirements

### Requirement: Version 14 records migrate to the homebrew section without change
The canonical record SHALL be version 15, which adds a top-level `homebrew` object holding a `vault` list. A version 14 record SHALL migrate to version 15 by gaining `"homebrew": { "vault": [] }` with no other change to any field. Structural validation of a version 15 record SHALL require the `homebrew` object, SHALL accept only the `vault` key in it, and SHALL require each `vault` entry to hold a `definitionId` and a `cardInstanceId` that is the ID of a Domain Card instance in `cards` with that definition, referenced by no other section and by no other `vault` entry. An entry with a null `cardInstanceId` is completed when the record is read and SHALL NOT pass validation as it is.

#### Scenario: Migrate a version 14 record
- **WHEN** a version 14 record is loaded
- **THEN** it becomes version 15 with an empty `homebrew.vault` and every other field equal

#### Scenario: Entry that references a card of another section
- **WHEN** a version 15 record's `homebrew.vault` entry references the instance that a level-up Domain Card slot also references
- **THEN** structural validation rejects the record

#### Scenario: Entry whose instance has another definition
- **WHEN** a `homebrew.vault` entry names one card and references an instance of a different card
- **THEN** structural validation rejects the record

#### Scenario: Unknown key in the section
- **WHEN** a version 15 record's `homebrew` object has a key other than `vault`
- **THEN** structural validation rejects the record

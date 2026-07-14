## ADDED Requirements

### Requirement: Resource Hub detects and routes character files
The Resource Hub SHALL detect a portable character file, in its `dagacorazon-character` envelope or as a bare canonical record, using the canonical focused parsers, and SHALL route it to the character import workflow. Detection SHALL remain a classification without storage mutation. A character file that needs no repair SHALL import immediately as a new copy; one that needs repair SHALL wait for the player's confirmation before any storage mutation.

#### Scenario: Drop a clean character file
- **WHEN** the user drops a structurally valid character file
- **THEN** the Hub adds it as a new character and reports its name as imported

#### Scenario: Drop a character file that needs repair
- **WHEN** the user drops a character file whose repair report is not empty
- **THEN** the Hub shows the report with import and cancel actions and changes no storage until the user chooses

#### Scenario: Drop a character file that cannot be repaired
- **WHEN** the user drops a character file that is rejected
- **THEN** no storage mutation occurs and the Hub presents an accessible typed failure message that points to the character template

### Requirement: Resource Hub exports characters and the character template
The Resource Hub SHALL list stored characters with a download for each, and SHALL offer an empty character template alongside the other templates. The template SHALL be the portable envelope around an empty canonical record and SHALL import without a repair report.

#### Scenario: Download the character template and load it back
- **WHEN** the user downloads the character template and drops the unchanged file
- **THEN** the Hub imports an empty character without a repair report

### Requirement: Full backup carries characters
The full backup SHALL include stored characters in an optional `characters` field of the `dagacorazon-backup` version 1 contract, with damaged stored entries included as their raw values. A backup without that field SHALL restore as before. Restoring SHALL replace a stored character that has the same ID, add the others, apply strict structural validation without repair, and report characters that fail through the existing partial-failure result without rolling back earlier restores.

#### Scenario: Export and restore a backup with characters
- **WHEN** the user exports a full backup holding two characters and restores it in an empty browser
- **THEN** both characters exist with their original IDs, selections and marks

#### Scenario: Restore a backup without characters
- **WHEN** the user restores a `dagacorazon-backup` version 1 document that has no `characters` field
- **THEN** Workshop items and Canvas sessions restore as before and stored characters are unchanged

#### Scenario: Restore a backup holding an invalid character
- **WHEN** a backup holds one valid character and one that fails structural validation
- **THEN** the valid character is restored and the result reports one failed character

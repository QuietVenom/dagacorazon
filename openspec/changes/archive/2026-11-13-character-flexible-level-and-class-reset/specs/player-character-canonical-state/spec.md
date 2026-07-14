## ADDED Requirements

### Requirement: Canonical record stores hidden Levels separately from the active ledger
The canonical record SHALL store Levels above the current Level that the player previously reached in a dormant progression store holding their ledger entries and the card instances and Experiences owned only by those entries. The active progression ledger SHALL continue to contain exactly one ascending entry for every Level from 2 through the current Level, and every card and Experience outside the dormant store SHALL be active. Dormant entries SHALL be strictly ascending, greater than the current Level, and no greater than 10; dormant identifiers SHALL be unique across the whole record. Dormant content SHALL be structurally validated, SHALL round-trip as portable JSON, and SHALL NOT be assessed, projected, or exposed to card runtime. A structurally invalid dormant store SHALL follow the existing recovery path.

#### Scenario: Hidden Levels do not affect the character
- **WHEN** a Level 4 record holds dormant Levels 5 through 7 including a Hit Point Advancement and a Domain Card
- **THEN** the projected Hit Points, owned cards, requirement tree, and completion counters are identical to those of the same record without dormant content

#### Scenario: Reload a record with hidden Levels
- **WHEN** a record with dormant Levels is serialized and parsed again
- **THEN** the dormant entries, card instances with their state, and Experiences are preserved exactly

#### Scenario: Reject an overlapping dormant Level
- **WHEN** a Level 6 record contains a dormant entry for Level 5
- **THEN** structural validation rejects the record instead of dropping or merging the entry

### Requirement: Older records migrate to the dormant progression store without change
Records saved before hidden Levels existed SHALL migrate to the new record version with an empty dormant progression store and no other modification to Level, ledger, cards, Experiences, or marks.

#### Scenario: Open a pre-change Level 6 record
- **WHEN** a record saved at Level 6 before this change is loaded
- **THEN** it remains Level 6 with the same ledger and owned values, and its dormant store is empty

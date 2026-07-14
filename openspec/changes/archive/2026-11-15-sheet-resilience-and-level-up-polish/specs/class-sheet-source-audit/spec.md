## ADDED Requirements

### Requirement: Class guide pages are audited against the catalog and the SRD
The audit SHALL cover, for each of the nine core classes, the guide page's suggested Trait values, suggested primary weapon, secondary weapon and armor, class item options, Background questions, and Connection questions. Each SHALL be treated as a wording fact under the existing acceptance bar and SHALL be compared with the creation catalog and with the class's SRD document. The durable mapping SHALL record, per fact, the class, the source page, the canonical value or catalog identifier, and its status; it SHALL NOT contain the page text. Differences SHALL be reported and SHALL NOT be applied without explicit approval.

#### Scenario: Suggested Traits match
- **WHEN** the Bard guide page, the SRD, and the catalog give the same six suggested Trait values
- **THEN** the mapping records them as verified and the catalog check compares them on every run

#### Scenario: A question differs in wording
- **WHEN** a Connection question on a guide page differs from the catalog's question beyond whitespace and typography
- **THEN** the report lists the class, the page, and both wordings as a discrepancy, and the catalog is unchanged

### Requirement: The guide audit runs from retained extraction or not at all
When the source document is unavailable, the audit SHALL use only the retained extraction of that same document, identified by the digest already recorded in the mapping, and SHALL require both text-layer extractions, the recognition output, and the page render for a page before auditing it. A page missing any of them SHALL be recorded as not audited; no fact SHALL be inferred from the SRD or the catalog alone. The retained files SHALL remain untracked.

#### Scenario: Retained files are complete
- **WHEN** every guide page has both text-layer extractions, recognition output, and a render
- **THEN** all nine classes are audited and the mapping cites the recorded document digest

#### Scenario: A page's render is missing
- **WHEN** the render of one class's guide page is absent
- **THEN** that class's guide facts are recorded as not audited and the report says what is needed to finish

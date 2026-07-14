# class-sheet-source-audit Specification

## Purpose
Define how facts from the official class sheets are extracted, verified, and kept: independent layers, separated extractor, action, and validator roles, an agreement bar for accepting a fact, a durable mapping with provenance, and reporting of differences without applying them.
## Requirements
### Requirement: Class-sheet facts are extracted through independent layers
The audit SHALL derive each fact about a class sheet's level-up section from layers that fail independently: the document's text layer, optical recognition of a page render, a census of the vector shapes beside each option, and vision reads of page images. Each layer SHALL record its value, or that it could not read the value, for every fact together with a pointer to its evidence. The text layer and the optical recognition SHALL each be produced by two independent toolchains, and a disagreement between the two toolchains of one layer SHALL mark the affected facts disputed until explained. A layer that cannot be produced reliably SHALL be recorded as unavailable and SHALL NOT be replaced by an assumed value.

#### Scenario: Count the boxes beside an option
- **WHEN** the audit records how many checkboxes an Advancement option has in one Tier
- **THEN** the record holds a value from the vector census and from each vision read, each with the page and region it came from

#### Scenario: Two toolchains of one layer disagree
- **WHEN** the two text-layer extractions return different wording for an option
- **THEN** that option's facts are marked disputed and the report shows both readings

#### Scenario: A layer is unavailable
- **WHEN** the vector census cannot be built reliably for the document
- **THEN** the report states that the layer is unavailable and counts are held to the stricter agreement bar

### Requirement: Extraction, action, and validation are separated
Extraction SHALL be performed by subagents that receive only page images and an output schema, without the catalog's values, the SRD's limits, or other agents' answers. Tooling, layer assembly, and reconciliation SHALL be performed by a different agent that does not decide a disputed fact. Validation SHALL be performed by at least two independent agents instructed to find errors against the page images, and SHALL be followed by a full sweep by the lead before any comparison with the catalog.

#### Scenario: Extractor is blind to expected values
- **WHEN** an extraction subagent is dispatched for a class guide page
- **THEN** its instructions contain no Advancement limit from the catalog or the SRD and no other agent's result

#### Scenario: Validators work independently
- **WHEN** two validators review the reconciled mapping
- **THEN** neither receives the other's verdict before returning its own

### Requirement: A fact is accepted only on full agreement
A checkbox-count fact SHALL be marked verified only when the vector census and at least two of three independent vision reads agree, every validator confirms it against the image, and the lead's sweep agrees; when the vector census is unavailable, all three vision reads SHALL be required to agree. A wording fact SHALL be marked verified only when both text-layer toolchains agree after whitespace and ligature normalization, every validator confirms it against the image, and every difference reported by an optical-recognition toolchain has been ruled on against the image by a validator as a recognition error; an optical-recognition difference that a validator finds printed on the page SHALL make the fact disputed. Any other fact SHALL be marked disputed, SHALL receive one targeted re-extraction and one further validation, and if still disputed SHALL be reported with all of its evidence. A disputed fact SHALL NOT be settled by majority and SHALL NOT be used by any automated check.

#### Scenario: One vision read disagrees
- **WHEN** two vision reads and the vector census report two boxes, one vision read reports three, and both validators and the lead confirm two
- **THEN** the fact is verified as two and the dissenting read is kept in the report

#### Scenario: Optical recognition misreads a word
- **WHEN** one recognition engine reads "evel" where both text-layer extractions read "level" and a validator confirms the page prints "level"
- **THEN** the wording is verified and the report lists the misreading with the validator's ruling

#### Scenario: A validator disagrees
- **WHEN** every layer reports one box but one validator reports two after the targeted re-extraction
- **THEN** the fact stays disputed, is reported with every value and its evidence, and is excluded from the catalog check

### Requirement: The verified mapping is durable and stamped with provenance
The repository SHALL keep a versioned mapping of verified class-sheet facts that records the source document's title and date, page count, SHA-256 digest, the extraction date, the tool versions used, and for each fact the class, Tier, option, value, status, and source page. The mapping SHALL cover all nine core classes and SHALL state whether the document contains any class beyond them. The repository SHALL NOT contain the source document, renders of its pages, recognition output, or a transcription of the sheets after the audit.

#### Scenario: Cite a limit after the document is removed
- **WHEN** the source PDF and working files have been deleted
- **THEN** the mapping still states each verified limit with its source page and the document digest

#### Scenario: Document contains an unexpected class
- **WHEN** the document includes a class sheet outside the nine core classes
- **THEN** the mapping includes that class's level-up facts and the report flags it as outside the SRD core set

### Requirement: Differences from the catalog and rules are reported, not applied
After the mapping is verified, the audit SHALL compare it with the creation catalog and current progression rules and SHALL report every difference with the catalog value, the sheet value, the supporting evidence, and whether current behavior differs. The audit SHALL also report any difference between the nine classes' level-up sections. The audit SHALL NOT change the catalog or any rule; a correction SHALL require explicit approval as a separate step.

#### Scenario: Sheet states a limit the rules do not apply
- **WHEN** a verified option states a Domain Card Level cap for its Tier that current rules do not enforce separately
- **THEN** the report lists it as a discrepancy with the page and wording evidence and no rule is changed

#### Scenario: Everything matches
- **WHEN** every verified fact equals the catalog
- **THEN** the report states that no discrepancy was found and lists the facts compared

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


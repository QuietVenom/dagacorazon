## ADDED Requirements

### Requirement: Creation catalog agrees with the audited class sheets
The catalog verification SHALL compare the creation catalog's per-Tier Advancement marks and slot costs, the additional Domain Card Level cap of each source Tier, and each class's starting Evasion, starting Hit Points, and Domains, with the verified class-sheet mapping. It SHALL read only facts marked verified, SHALL fail naming the class, Tier, and option on any mismatch, and SHALL fail if the mapping is missing or lacks its provenance. The verification SHALL need only the committed mapping and SHALL NOT require the source document or any extraction tool.

#### Scenario: Catalog limit differs from the sheet
- **WHEN** the catalog allows a different number of marks for an Advancement in a Tier than the verified mapping
- **THEN** the catalog check fails and names that Advancement and Tier

#### Scenario: Catalog cap differs from the sheet
- **WHEN** the catalog declares a different additional Domain Card Level cap for a Tier than the sheet prints
- **THEN** the catalog check fails and names that Tier

#### Scenario: Disputed fact is ignored
- **WHEN** a fact in the mapping is marked disputed
- **THEN** the catalog check does not compare it and reports how many facts were skipped

#### Scenario: Run the check without the audit tools
- **WHEN** the catalog check runs on a machine without the source PDF, poppler, or tesseract
- **THEN** it completes using the committed mapping alone

#### Scenario: Mapping is absent
- **WHEN** the mapping file is missing
- **THEN** the catalog check fails instead of passing without a source

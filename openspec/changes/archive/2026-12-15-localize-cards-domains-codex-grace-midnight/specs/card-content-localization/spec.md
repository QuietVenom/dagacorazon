## ADDED Requirements

### Requirement: Codex, Grace, and Midnight Domain Cards exist in Spanish and Brazilian Portuguese
Every Domain Card of the Codex, Grace, and Midnight Domains SHALL have a Spanish and a Brazilian Portuguese version of its name, feature names, rules text, and control labels, and the three families SHALL be declared complete for both languages in the coverage check. A card with one feature SHALL give the feature the card's name.

#### Scenario: A Domain Card in Spanish
- **WHEN** a Domain Card of one of these Domains is shown with the interface in Spanish
- **THEN** its name, rules text, and controls read in Spanish

#### Scenario: A card with one feature
- **WHEN** a Domain Card has a single feature
- **THEN** the feature's name equals the card's name in each language

#### Scenario: Coverage
- **WHEN** the translation checks run
- **THEN** no card of these Domains is missing in Spanish or in Brazilian Portuguese

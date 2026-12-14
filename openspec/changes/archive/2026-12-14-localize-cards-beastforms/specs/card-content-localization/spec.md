## ADDED Requirements

### Requirement: Beastform content exists in Spanish and Brazilian Portuguese
Every Beastform SHALL have a Spanish and a Brazilian Portuguese version of its name, examples, advantage labels, feature names, and rules text, and the family SHALL be declared complete for both languages in the coverage check.

#### Scenario: A Beastform in Spanish
- **WHEN** the Beastform module is opened with the interface in Spanish
- **THEN** each form, its examples, its advantages, and its features read in Spanish

#### Scenario: Coverage
- **WHEN** the translation checks run
- **THEN** no Beastform is missing in Spanish or in Brazilian Portuguese

#### Scenario: A feature shared by several forms
- **WHEN** two forms hold a feature with the same English text
- **THEN** both show the same translation of it

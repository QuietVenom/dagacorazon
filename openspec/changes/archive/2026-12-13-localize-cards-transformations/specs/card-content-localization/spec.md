## ADDED Requirements

### Requirement: Transformation content exists in Spanish and Brazilian Portuguese
Every Transformation card SHALL have a Spanish and a Brazilian Portuguese version of its name, description, guide, feature names, rules text, and control labels, and the family SHALL be declared complete for both languages in the coverage check.

#### Scenario: A Transformation in Spanish
- **WHEN** a character with the Vampire card is viewed with the interface in Spanish
- **THEN** the card, its features, and its controls read in Spanish, with the English name under the translated name

#### Scenario: Coverage
- **WHEN** the translation checks run
- **THEN** no Transformation card is missing in Spanish or in Brazilian Portuguese

## ADDED Requirements

### Requirement: Community content exists in Spanish and Brazilian Portuguese
Every Community card SHALL have a Spanish and a Brazilian Portuguese version of its name, description, feature names, rules text, and control labels, and the family SHALL be declared complete for both languages in the coverage check.

#### Scenario: A Community in Spanish
- **WHEN** a character with the Seaborne card is viewed with the interface in Spanish
- **THEN** the card, its feature, and its controls read in Spanish, with the English name under the translated name

#### Scenario: Coverage
- **WHEN** the translation checks run
- **THEN** no Community card is missing in Spanish or in Brazilian Portuguese

## ADDED Requirements

### Requirement: Class content exists in Spanish and Brazilian Portuguese
Every class card SHALL have a Spanish and a Brazilian Portuguese version of its name, description, class items, feature names, rules text, and control labels, and the family SHALL be declared complete for both languages in the coverage check. A class guide MAY stay in English until its own stage.

#### Scenario: A class card in Spanish
- **WHEN** a class card is shown with the interface in Spanish
- **THEN** its name, description, features, and controls read in Spanish

#### Scenario: A guide not yet translated
- **WHEN** a translated class has no guide in the language
- **THEN** the card shows the English guide and the rest of the card in the language

#### Scenario: Coverage
- **WHEN** the translation checks run
- **THEN** no class card is missing in Spanish or in Brazilian Portuguese

## ADDED Requirements

### Requirement: Subclass content exists in Spanish and Brazilian Portuguese
Every subclass card SHALL have a Spanish and a Brazilian Portuguese version of its name, description, feature names, rules text, and control labels, and the family SHALL be declared complete for both languages in the coverage check. The three cards of a subclass SHALL share the subclass name, followed by the tier in the language.

#### Scenario: A subclass card in Spanish
- **WHEN** a subclass card is shown with the interface in Spanish
- **THEN** its name, description, features, and controls read in Spanish

#### Scenario: The tiers of one subclass
- **WHEN** the Foundation, Specialization, and Mastery cards of a subclass are shown in a language
- **THEN** the three names start with the same subclass name

#### Scenario: Coverage
- **WHEN** the translation checks run
- **THEN** no subclass card is missing in Spanish or in Brazilian Portuguese

## ADDED Requirements

### Requirement: Ancestry content exists in Spanish and Brazilian Portuguese
Every Ancestry card SHALL have a Spanish and a Brazilian Portuguese version of its name, description, feature names, rules text, and control labels, and the family SHALL be declared complete for both languages in the coverage check.

#### Scenario: An Ancestry in Spanish
- **WHEN** a character with the Dwarf card is viewed with the interface in Spanish
- **THEN** the card, its features, and its controls read in Spanish, with the English name under the translated name

#### Scenario: Coverage
- **WHEN** the translation checks run
- **THEN** no Ancestry card is missing in Spanish or in Brazilian Portuguese

### Requirement: A converted measure keeps the source's figure
A translation MAY give a measure in metres followed by the source's own figure in parentheses, and the parity check SHALL count only the source's figure.

#### Scenario: Height in metres and feet
- **WHEN** a description reads "de 1,5 a 2,1 metros (de 5 a 7 pies)" for "from 5 feet to 7 feet"
- **THEN** the parity check reports no difference

#### Scenario: A metric figure of the text's own
- **WHEN** a translation has a figure in metres with no figure of the source after it
- **THEN** the parity check counts it

### Requirement: An unchanged name is not repeated
The catalog SHALL give no English name for a card whose name in the requested language equals its English name.

#### Scenario: A name the language keeps
- **WHEN** the Katari card is read in Spanish
- **THEN** it has no English name to show under its name

#### Scenario: A translated name
- **WHEN** the Dwarf card is read in Spanish
- **THEN** its English name is "Dwarf"

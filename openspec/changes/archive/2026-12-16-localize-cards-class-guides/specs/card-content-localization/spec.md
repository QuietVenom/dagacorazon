## ADDED Requirements

### Requirement: Class guides exist in Spanish and Brazilian Portuguese
Every class card SHALL have a Spanish and a Brazilian Portuguese version of its guide, and the `classes` family SHALL be declared complete for guides in both languages in the coverage check.

#### Scenario: A class guide in Spanish
- **WHEN** a class card's guide is opened with the interface in Spanish
- **THEN** its headings, features, questions, and rules read in Spanish

#### Scenario: Coverage
- **WHEN** the translation checks run
- **THEN** no class guide is missing in Spanish or in Brazilian Portuguese

### Requirement: A guide carries the card's translation where it repeats card text
A line of a translated guide whose English line is the text of a card feature, a Beastform entry, or a creation question SHALL be that text's published translation. A translated guide SHALL have the same sequence of heading levels as the English guide. The translation checks SHALL fail otherwise and name the guide and the line.

#### Scenario: A card's text changes
- **WHEN** the Spanish text of a subclass feature is changed and its line in the class guide is not
- **THEN** the translation checks fail and name the guide line

### Requirement: A guide section is found by its source heading in every language
A section the application reads from a guide by the heading of its source SHALL be found in the guide of the language served, at the position that heading has in the English guide. When the served guide's headings do not line up with the English guide's, the English section SHALL be returned.

#### Scenario: The Companion rules in Portuguese
- **WHEN** the Ranger Companion rules are opened with the interface in Portuguese
- **THEN** the module shows the Portuguese text of the Companion section

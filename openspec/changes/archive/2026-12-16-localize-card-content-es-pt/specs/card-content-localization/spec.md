## ADDED Requirements

### Requirement: Every family and every guide is declared complete in every language
Every card family SHALL be declared complete in Spanish and in Brazilian Portuguese, and every family whose English cards have a guide SHALL be declared complete for guides in both languages. The translation checks SHALL fail when a family or its guides are missing from that declaration, so a card or a guide added in English is translated in the change that adds it.

#### Scenario: A new English card
- **WHEN** a card is added to an English family document and no Spanish version of it is written
- **THEN** the translation checks fail and name the card

#### Scenario: A family taken out of the declaration
- **WHEN** a family is removed from the complete list of a language
- **THEN** the translation checks fail

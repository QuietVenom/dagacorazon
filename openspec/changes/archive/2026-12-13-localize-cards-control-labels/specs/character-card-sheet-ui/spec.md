## ADDED Requirements

### Requirement: Card controls are labelled in the language the card is served in
The Sheet SHALL name every control of a card (action, state, option, input, alternative, external result, feature) from the card's labels in the language the card is served in, and SHALL NOT derive a label from an internal identifier in a component. Shared terms shown with a card's controls (roll types, damage types, traits, Difficulty, Evasion, the party an external result is for) SHALL come from one vocabulary that follows the localization glossary, in that same language. A card served in English, including one that falls back, SHALL show English labels and English shared terms. The same SHALL hold for the Beastform module per form and for the Companion module's Loyal Friend, found by its identifier.

#### Scenario: Translated card
- **WHEN** a card is served in Spanish
- **THEN** its buttons, switches, check boxes, option boxes, inputs, use marks, error messages that name a state, and rest summary read the Spanish labels

#### Scenario: Untranslated card in a Spanish interface
- **WHEN** the interface is in Spanish and a card has no Spanish version
- **THEN** every label and shared term of that card reads in English, as before this change

#### Scenario: Composed card
- **WHEN** a card holds a feature of another card (the bottom feature of a Mixed Ancestry, the feature of an assumed Shapeshifter form)
- **THEN** that feature's name and control labels are read from the card that owns the feature

#### Scenario: English is unchanged
- **WHEN** the interface is in English
- **THEN** every label reads as it did before this change, except that an external result for the GM reads "GM"

### Requirement: A translated card shows its English name
A card shown in a language other than English SHALL show its English name as smaller secondary text with the translated name: under it on the card template and in detail views, and after it in rows and plain lists. A picker's search SHALL match either name. A card shown in English SHALL show one name, and so SHALL a Mixed Ancestry, whose name is the player's own. A subclass card's English name SHALL be shortened the way its translated name is.

#### Scenario: Card on the Sheet
- **WHEN** a card is served in Spanish
- **THEN** its title shows the Spanish name and, under it, the English name marked as English text

#### Scenario: Search by the English name
- **WHEN** a player types the English name of a translated card in the extra card picker
- **THEN** the card is listed

#### Scenario: English card
- **WHEN** a card is served in English
- **THEN** it shows its name once

## ADDED Requirements

### Requirement: A language version carries the labels of each feature's controls
Each control a feature declares (an action, a state, a state's option, an action's input or alternative, an external result) SHALL have a label keyed by its identifier within the feature. English labels SHALL be derived from the card definitions when the catalog loads and SHALL NOT be written in the English content documents. A language version SHALL supply one non-empty text for every label key of the English feature and no other key; the catalog SHALL refuse a version that does not, naming the card, the feature, and the key.

#### Scenario: Complete labels
- **WHEN** a Spanish feature supplies a text for every label key of the English feature
- **THEN** the version loads and the card is served in Spanish with those labels

#### Scenario: Missing, empty, or unknown label
- **WHEN** a Spanish feature lacks a label key, leaves one empty, or adds a key the feature does not have
- **THEN** the catalog reports the card, the feature, and the key, and does not load the version

#### Scenario: Labels fall back with the card
- **WHEN** a card has no version in the requested language
- **THEN** its labels are the English ones, with the rest of its text

#### Scenario: Labels are part of the stale-source check
- **WHEN** an English label changes after its translation was stamped
- **THEN** the stale-source check reports that card

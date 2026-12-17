## MODIFIED Requirements

### Requirement: A language version carries the labels of each feature's controls
Each control a feature declares (an action, a state, a state's option, an action's input or alternative, an external result) SHALL have a label keyed by its identifier within the feature. An English label SHALL be the control's identifier in words, derived from the card definitions when the catalog loads. A reviewed manifest SHALL write an English label only where the derived one reads wrong (an apostrophe, a hyphen, a small word, "HP"), and catalog generation SHALL write those labels, and no others, into the English content documents. Generation SHALL fail when a manifest entry names no card feature, and the catalog SHALL refuse to load an English label that names no declared control, naming the card, the feature, and the key. A language version SHALL supply one non-empty text for every label key of the English feature and no other key; the catalog SHALL refuse a version that does not, naming the card, the feature, and the key.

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

#### Scenario: An English label written by the manifest
- **WHEN** the manifest writes "Champion’s Edge" for the action of Champion's Edge
- **THEN** the card is served in English with that label, and its other controls keep the label derived from their identifier

#### Scenario: A manifest entry for no feature
- **WHEN** the manifest holds an entry whose card and feature do not exist
- **THEN** catalog generation fails and names the entry

#### Scenario: A written English label for no control
- **WHEN** an English content document writes a label whose key no control of the feature declares
- **THEN** the catalog reports the card, the feature, and the key, and does not load

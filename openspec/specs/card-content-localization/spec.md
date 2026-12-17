# card-content-localization Specification

## Purpose
Define how card and Beastform content is served by language: the translated card when it exists and otherwise the whole English card, what a language version may contain (text only, linked by card ID and feature ID), and the deterministic checks every translation passes.
## Requirements
### Requirement: Card content is served in the requested language with whole-card English fallback
The card catalog SHALL return a card in the requested language when that card has a valid translated entry, and otherwise the complete English card, and SHALL report the language it served. It SHALL NOT serve a card that mixes languages, with one exception: a translated card that has no `guide` SHALL be served with the English guide. The Beastform catalog SHALL serve each form by the same rule; it reports no language of its own until something reads one.

#### Scenario: A translated card
- **WHEN** a card has a Spanish entry and the catalog is asked for Spanish
- **THEN** it returns the Spanish name, description, details, and features, and reports Spanish

#### Scenario: A card not translated yet
- **WHEN** a card has no Spanish entry and the catalog is asked for Spanish
- **THEN** it returns the complete English card and reports English

#### Scenario: A translated card without its guide
- **WHEN** a class card has a Spanish entry with no guide and the catalog is asked for Spanish
- **THEN** it returns the Spanish card with the English guide and reports Spanish

#### Scenario: English is unchanged
- **WHEN** the catalog is asked for English
- **THEN** every card is byte-identical to the English document

### Requirement: Every family has a document per language
`resources/cards/content/es/` and `resources/cards/content/pt-br/` SHALL hold one document per family and one for Beastforms, mirroring `en/`. A document MAY hold no cards. Adding translated text SHALL require no code change.

#### Scenario: An empty family
- **WHEN** the Spanish document of a family holds no cards
- **THEN** every card of that family is served in English

### Requirement: A translated document holds text only and is validated when the catalog loads
A translated document SHALL be rejected when its `language` differs from its folder, when it names a card or a feature the English document does not have, when a translated card lacks a feature, a description, or a detail the English card has, when any text is empty, or when it holds a field that is not a text field of the English document. IDs SHALL equal the English ones. A card missing from a translated document is allowed.

#### Scenario: A mechanic in a language version
- **WHEN** a Spanish card entry carries a `states` field
- **THEN** the catalog fails to load and names the card and the field

#### Scenario: A missing feature
- **WHEN** a Spanish card entry has one of the two features of its English card
- **THEN** the catalog fails to load and names the card and the feature

#### Scenario: A missing card
- **WHEN** a Spanish document omits a card
- **THEN** the catalog loads and serves that card in English

### Requirement: The generator handles English only
`cards:generate` SHALL write, and `cards:check` SHALL compare, the definitions and the English content only. Neither SHALL create, change, or remove a translated document.

#### Scenario: Regenerate with translations present
- **WHEN** `cards:generate` runs while translated documents hold text
- **THEN** those documents are byte-identical afterwards

### Requirement: Translations pass deterministic checks
The test suite SHALL check, on the real documents: coverage per family and language, failing when a family declared complete in `translation-status.json` is not fully translated in that language, guides counted apart; stale sources, failing when the English text of a translated field differs from the stamp in `translation-sources.json`; parity, failing when a number, a dice expression, or a placeholder appears a different number of times in a source field and its translation, unless the status file records that difference with a reason; and the forbidden renderings register of the localization skill.

#### Scenario: The English text changes
- **WHEN** the English rules text of a translated feature is edited
- **THEN** the stale-sources check fails and names the card, the feature, and the language

#### Scenario: A dropped number
- **WHEN** a translated feature says "2 Estrés" where the English says "3 Stress"
- **THEN** the parity check fails and names the card and the feature

#### Scenario: A family declared complete
- **WHEN** `translation-status.json` lists Transformations as complete in Spanish and one Transformation has no Spanish entry
- **THEN** the coverage check fails and names the card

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

### Requirement: Transformation content exists in Spanish and Brazilian Portuguese
Every Transformation card SHALL have a Spanish and a Brazilian Portuguese version of its name, description, guide, feature names, rules text, and control labels, and the family SHALL be declared complete for both languages in the coverage check.

#### Scenario: A Transformation in Spanish
- **WHEN** a character with the Vampire card is viewed with the interface in Spanish
- **THEN** the card, its features, and its controls read in Spanish, with the English name under the translated name

#### Scenario: Coverage
- **WHEN** the translation checks run
- **THEN** no Transformation card is missing in Spanish or in Brazilian Portuguese

### Requirement: Community content exists in Spanish and Brazilian Portuguese
Every Community card SHALL have a Spanish and a Brazilian Portuguese version of its name, description, feature names, rules text, and control labels, and the family SHALL be declared complete for both languages in the coverage check.

#### Scenario: A Community in Spanish
- **WHEN** a character with the Seaborne card is viewed with the interface in Spanish
- **THEN** the card, its feature, and its controls read in Spanish, with the English name under the translated name

#### Scenario: Coverage
- **WHEN** the translation checks run
- **THEN** no Community card is missing in Spanish or in Brazilian Portuguese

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

### Requirement: Beastform content exists in Spanish and Brazilian Portuguese
Every Beastform SHALL have a Spanish and a Brazilian Portuguese version of its name, examples, advantage labels, feature names, and rules text, and the family SHALL be declared complete for both languages in the coverage check.

#### Scenario: A Beastform in Spanish
- **WHEN** the Beastform module is opened with the interface in Spanish
- **THEN** each form, its examples, its advantages, and its features read in Spanish

#### Scenario: Coverage
- **WHEN** the translation checks run
- **THEN** no Beastform is missing in Spanish or in Brazilian Portuguese

#### Scenario: A feature shared by several forms
- **WHEN** two forms hold a feature with the same English text
- **THEN** both show the same translation of it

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

### Requirement: Arcana, Blade, and Bone Domain Cards exist in Spanish and Brazilian Portuguese
Every Domain Card of the Arcana, Blade, and Bone Domains SHALL have a Spanish and a Brazilian Portuguese version of its name, feature names, rules text, and control labels, and the three families SHALL be declared complete for both languages in the coverage check. A card with one feature SHALL give the feature the card's name.

#### Scenario: A Domain Card in Spanish
- **WHEN** a Domain Card of one of these Domains is shown with the interface in Spanish
- **THEN** its name, rules text, and controls read in Spanish

#### Scenario: A card with one feature
- **WHEN** a Domain Card has a single feature
- **THEN** the feature's name equals the card's name in each language

#### Scenario: Coverage
- **WHEN** the translation checks run
- **THEN** no card of these Domains is missing in Spanish or in Brazilian Portuguese

### Requirement: Codex, Grace, and Midnight Domain Cards exist in Spanish and Brazilian Portuguese
Every Domain Card of the Codex, Grace, and Midnight Domains SHALL have a Spanish and a Brazilian Portuguese version of its name, feature names, rules text, and control labels, and the three families SHALL be declared complete for both languages in the coverage check. A card with one feature SHALL give the feature the card's name.

#### Scenario: A Domain Card in Spanish
- **WHEN** a Domain Card of one of these Domains is shown with the interface in Spanish
- **THEN** its name, rules text, and controls read in Spanish

#### Scenario: A card with one feature
- **WHEN** a Domain Card has a single feature
- **THEN** the feature's name equals the card's name in each language

#### Scenario: Coverage
- **WHEN** the translation checks run
- **THEN** no card of these Domains is missing in Spanish or in Brazilian Portuguese

### Requirement: Sage, Splendor, and Valor Domain Cards exist in Spanish and Brazilian Portuguese
Every Domain Card of the Sage, Splendor, and Valor Domains SHALL have a Spanish and a Brazilian Portuguese version of its name, feature names, rules text, and control labels, and the three families SHALL be declared complete for both languages in the coverage check. A card with one feature SHALL give the feature the card's name.

#### Scenario: A Domain Card in Spanish
- **WHEN** a Domain Card of one of these Domains is shown with the interface in Spanish
- **THEN** its name, rules text, and controls read in Spanish

#### Scenario: A card with one feature
- **WHEN** a Domain Card has a single feature
- **THEN** the feature's name equals the card's name in each language

#### Scenario: Coverage
- **WHEN** the translation checks run
- **THEN** no card of these Domains is missing in Spanish or in Brazilian Portuguese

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

### Requirement: Every family and every guide is declared complete in every language
Every card family SHALL be declared complete in Spanish and in Brazilian Portuguese, and every family whose English cards have a guide SHALL be declared complete for guides in both languages. The translation checks SHALL fail when a family or its guides are missing from that declaration, so a card or a guide added in English is translated in the change that adds it.

#### Scenario: A new English card
- **WHEN** a card is added to an English family document and no Spanish version of it is written
- **THEN** the translation checks fail and name the card

#### Scenario: A family taken out of the declaration
- **WHEN** a family is removed from the complete list of a language
- **THEN** the translation checks fail


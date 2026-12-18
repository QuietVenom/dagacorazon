# character-pdf-download Specification

## Purpose
The Character Sheet downloads the character as a fillable PDF for the table: what the PDF holds, how the sheets of the template are used and repeated, what comes unmarked, and that nothing is stored or sent.

## Requirements
### Requirement: The Sheet downloads the character as one fillable PDF
The Sheet SHALL build one PDF from the character with the owner's template and download it under the character's name as the app writes file names, with `.pdf`. Its form fields SHALL stay editable in a PDF reader. The PDF SHALL be built in the browser: building it SHALL change nothing in the character record, SHALL store nothing, and SHALL send nothing to a server, and the temporary URL of the file SHALL be released once the browser has it.

#### Scenario: Download
- **WHEN** the player presses Download PDF
- **THEN** a PDF named after the character is downloaded and the character is unchanged

#### Scenario: Nothing is kept
- **WHEN** the download has been handed to the browser
- **THEN** its temporary URL is released and no copy of the PDF remains in the app

#### Scenario: Editable
- **WHEN** the player opens the PDF in a reader and types in the name field
- **THEN** the field takes the text

### Requirement: The sheets come in a fixed order
The PDF SHALL hold, in this order: the main sheet, the heritage and loadout sheet, the domain cards sheets, the features sheets, the details and chronicle sheet, and the play guide. The main, heritage and loadout, details and chronicle, and play guide sheets SHALL always be present.

#### Scenario: A new character
- **WHEN** a level 1 character with two Domain Cards in the Loadout and nothing in the Vault is downloaded
- **THEN** the PDF has four pages: main, heritage and loadout, details and chronicle, play guide

### Requirement: The domain cards sheet repeats for every Domain Card
The heritage and loadout sheet SHALL hold the Loadout's Domain Cards in Loadout order. Every other Domain Card the character owns, extra cards included, SHALL go to a domain cards sheet, with its Vault mark on when it is in the Vault, and that sheet SHALL be repeated until all of them are placed or the template has no more copies. Each card SHALL show its name, domain, type, Recall Cost, and official text.

#### Scenario: Cards in the Vault
- **WHEN** a character has 5 Domain Cards in the Loadout and 3 in the Vault
- **THEN** the PDF has one domain cards sheet holding the 3, each with its Vault mark on

#### Scenario: More than one sheet
- **WHEN** a character has 23 Domain Cards outside the Loadout
- **THEN** the PDF has three domain cards sheets holding 10, 10, and 3 cards

#### Scenario: More cards than the template holds
- **WHEN** a character owns more Domain Cards than the template has room for
- **THEN** the PDF holds the ones that fit and the player reads which were left out

#### Scenario: Nothing in the Vault
- **WHEN** every Domain Card the character owns is in the Loadout
- **THEN** the PDF has no domain cards sheet

### Requirement: The features sheet holds what the other sheets cannot
What a sheet has no room for SHALL go to a features sheet as one entry each, with its name, its kind, and its official text: class features beyond the main sheet's boxes, subclass cards beyond the heritage sheet's, ancestry and community features beyond theirs, a transformation card's features, Experiences beyond the main sheet's rows, a class feature whose text does not fit its box, and the inventory list when it does not fit its box. The features sheet SHALL be repeated until every entry is placed and SHALL be absent when there is none. A card of the features sheet SHALL be tall enough to hold the longest class feature whole.

#### Scenario: A class with more features than boxes
- **WHEN** a character's class features are more than the main sheet's boxes
- **THEN** the first ones fill the boxes and the rest are entries of a features sheet

#### Scenario: Nothing left over
- **WHEN** everything fits its own sheet
- **THEN** the PDF has no features sheet

### Requirement: The Ranger Companion has its own sheet
A character with a Ranger Companion SHALL get a companion sheet after the heritage sheet, and a character without one SHALL get none. The sheet SHALL hold the Companion's name, kind of animal, Evasion, Experiences, attack, range, damage type, damage die, Stress maximum, and every training with its official text in the language of the app. A training SHALL be marked once for each time it was taken. The Companion's Stress SHALL come unmarked.

#### Scenario: A Companion with training
- **WHEN** a Ranger whose Companion took Aware twice and Resilient once is downloaded
- **THEN** the companion sheet shows Evasion 14 and a Stress maximum of 4, with two marks on Aware, one on Resilient, and none on the other trainings

#### Scenario: No Companion
- **WHEN** a character without a Companion is downloaded
- **THEN** the PDF has no companion sheet

### Requirement: The PDF shows the numbers the Sheet shows, clean for the table
The PDF SHALL show the resolved values the Sheet shows when the PDF is made, with whatever switch, mode, form, or condition is on: traits, Evasion, Armor Score, thresholds, Hit Point and Stress maximums, Proficiency, Experiences, gold, equipped and carried equipment, and the narrative text. When something is on that can change those numbers, the download control SHALL name it before the player downloads. Hit Points, Stress, Hope, Armor Slots, the traits' marks, and every "used" mark SHALL come unmarked whatever the Sheet holds. The only marks set SHALL be the ones that state a value of the character: the Vault marks, each subclass card's tier, Proficiency, gold, and the hands of a weapon.

#### Scenario: A wounded character
- **WHEN** a character with 3 Hit Points and 2 Stress marked is downloaded
- **THEN** the Hit Point and Stress boxes of the PDF are empty and their maximums are filled

#### Scenario: A mode that is on
- **WHEN** a character with a switch on that adds to Evasion is downloaded
- **THEN** the PDF shows Evasion with that bonus, and the download control names the switch

#### Scenario: Nothing is on
- **WHEN** no switch, mode, form, or condition is on
- **THEN** the download control names nothing

### Requirement: The character's text is in the language of the app
Every value the PDF fills from game content SHALL be in the language the app is set to. The templates' fixed labels SHALL stay as drawn.

#### Scenario: Spanish
- **WHEN** the app is in Spanish and the character is downloaded
- **THEN** the card names and texts are in Spanish under the templates' English labels

### Requirement: Text is readable or moved, never silently lost
A field's text SHALL be sized to fit its box down to a stated minimum. A class feature that does not fit its box at the minimum SHALL be placed whole on a features sheet; any other text that does not fit SHALL end with "…". A character the field's font cannot draw SHALL be replaced by its plain form.

#### Scenario: A long class feature
- **WHEN** a class feature's text does not fit its box of the main sheet at the minimum size
- **THEN** its whole text is an entry of a features sheet, on one card

#### Scenario: A minus sign
- **WHEN** a card's text holds the typographic minus sign
- **THEN** the PDF shows a hyphen in its place

### Requirement: Text on a dark field is light
A field drawn on a dark ground SHALL show its text in white or a light color, and its mark in a light color, in the template and after it is filled.

#### Scenario: The character's name
- **WHEN** a character is downloaded
- **THEN** the name, pronouns, heritage, class, level, and every card and feature name read in a light color on their dark fields

### Requirement: The download reports what happens
The action SHALL show that it is working, SHALL say so when the PDF cannot be built, SHALL name what had no room in the template, and SHALL load the template and the PDF code only when pressed.

#### Scenario: A failure
- **WHEN** a template cannot be fetched
- **THEN** the player reads that the PDF could not be built and nothing is downloaded


## RENAMED Requirements

- FROM: `### Requirement: Homebrew content has its own section of the record`
- TO: `### Requirement: Extra cards have their own section of the record`

- FROM: `### Requirement: Any Domain Card can be added to the Vault as homebrew`
- TO: `### Requirement: Any Domain Card can be added to the Vault as an extra card`

- FROM: `### Requirement: A homebrew Domain Card behaves like any owned Domain Card`
- TO: `### Requirement: An extra Domain Card behaves like any owned Domain Card`

- FROM: `### Requirement: Homebrew cards stay outside the build`
- TO: `### Requirement: Extra cards stay outside the build`

- FROM: `### Requirement: A homebrew card can be removed from the Vault`
- TO: `### Requirement: An extra card can be removed from the Vault`

- FROM: `### Requirement: Homebrew cards are marked wherever they are shown`
- TO: `### Requirement: Extra cards are marked wherever they are shown`

- FROM: `### Requirement: The Vault filters to homebrew cards`
- TO: `### Requirement: The Vault filters to extra cards`

- FROM: `### Requirement: The character list marks characters with homebrew`
- TO: `### Requirement: The character list marks characters with extra cards`

- FROM: `### Requirement: Homebrew survives export and loading`
- TO: `### Requirement: Extra cards survive export and loading`

## MODIFIED Requirements

### Requirement: Extra cards have their own section of the record
An extra card is an official card of the catalog that the player added by hand; the word "homebrew" SHALL be kept for content the table writes and SHALL NOT name these cards in the interface or in the record. The character record SHALL hold every addition made outside the build rules in a top-level `extraCards` object, and nowhere in `creation`, `progression`, or `domainGrants`. The `extraCards` object SHALL contain a `vault` list and no other key. Each `vault` entry SHALL name one Domain Card by `definitionId` and SHALL reference its card instance by `cardInstanceId`. The card instance SHALL be stored in `cards` like every other owned card and SHALL carry no extra field of its own: a card is extra when, and only when, a `vault` entry references its instance.

#### Scenario: Read the section of a character with one extra card
- **WHEN** a character with Rune Ward added as an extra card is exported
- **THEN** the file's `extraCards.vault` has one entry with Rune Ward's definition ID and an instance ID, and `cards` has the instance with that ID

#### Scenario: A character with no extra card
- **WHEN** a character with no extra card is exported
- **THEN** the file has `"extraCards": { "vault": [] }` and its other sections are the same as without this capability

### Requirement: Any Domain Card can be added to the Vault as an extra card
The system SHALL let the player add any Domain Card of the catalog to the character's Vault, whatever the card's Domain or Level and whatever the character's Classes, Domains, or Level. Adding SHALL create a new card instance in the Vault with its initial state and an `extraCards.vault` entry that references it, in one atomic change. A card whose definition cannot be placed in the Vault SHALL arrive in the Loadout instead. The system SHALL refuse, with a named reason and no change, a definition that is unknown, a card that is not a Domain Card, and a card the character already owns, including a card saved in a hidden Level.

#### Scenario: Add a card from another Domain
- **WHEN** a Level 1 Guardian adds the Level 8 Arcana card Arcane Reflection as an extra card
- **THEN** the card is in the Vault, `extraCards.vault` references it, and the character's Level, Domains, and build are unchanged

#### Scenario: Add a card already owned
- **WHEN** the player tries to add a card that is already in the Loadout or the Vault
- **THEN** nothing is added and the reason says the character already owns the card

#### Scenario: Add a card saved in a hidden Level
- **WHEN** the player tries to add a card that a hidden Level holds
- **THEN** nothing is added and the reason says the character already owns the card

### Requirement: An extra Domain Card behaves like any owned Domain Card
The card runtime, the Loadout and Vault rules, rests, and the Sheet SHALL treat an extra Domain Card exactly like a Domain Card gained by the rules. It SHALL move to the Loadout only within the five-card limit, SHALL cost its Recall Cost in Stress outside a rest, SHALL move freely while arranging a rest, and SHALL expose the same actions, states, modifiers, rolls, and rest refreshes as the same card gained by level-up. An extra card in the Loadout SHALL count as a Loadout card of its Domain for every rule that counts them. A permanent-Vault card added as an extra card SHALL follow the permanent-Vault rules. No card definition and no runtime rule SHALL change for extra.

#### Scenario: Recall an extra card
- **WHEN** an extra card with Recall Cost 1 is recalled outside a rest with Stress available
- **THEN** 1 Stress is marked and the card is in the Loadout with its actions available

#### Scenario: Loadout limit
- **WHEN** the Loadout holds five cards and the player recalls an extra card without moving one out
- **THEN** the recall is refused for the same reason as for any other card

#### Scenario: Same mechanics as a rules card
- **WHEN** the same Domain Card is owned by one character through level-up and by another as an extra card, and both use one of its actions
- **THEN** both Sheets apply the same cost, state change, and modifiers

#### Scenario: Counted by a rule that counts Loadout cards
- **WHEN** an extra Sage card is the fourth Sage card in the Loadout of a character with Sage-Touched
- **THEN** Sage-Touched treats the Loadout as holding four Sage cards

### Requirement: Extra cards stay outside the build
The build assessment SHALL NOT read the `extraCards` section: an extra card SHALL create no requirement, satisfy none, and cause no rule conflict. The Builder SHALL preserve the `extraCards` section and its card instances through every edit, including lowering and raising the Level, and SHALL NOT show or edit them. A Domain Card owned as an extra card SHALL stay selectable for a creation, level-up, or feature-granted Domain Card slot, subject to that slot's own eligibility rules, and the Builder SHALL mark it as an extra card in the choice. Choosing it SHALL hand the card over to the build in one atomic change: its `extraCards.vault` entry is deleted, the slot references the same card instance, and the instance keeps its place and state. From then on the card is an ordinary rules card: it is no longer tagged, and clearing the slot removes it like any other chosen card.

#### Scenario: Assessment of a complete build with extra cards
- **WHEN** a rules-complete character gains three extra cards
- **THEN** its build status is still complete and reports no conflict

#### Scenario: Edit the build
- **WHEN** a character with an extra card changes a level-up Domain Card in the Builder
- **THEN** the extra card, its place, and its state are unchanged

#### Scenario: Lower and raise the Level
- **WHEN** a Level 5 character with an extra card is lowered to Level 2 and raised again
- **THEN** the extra card stays owned and active the whole time

#### Scenario: Pick a card owned as an extra card for a rules slot
- **WHEN** the player chooses, for a level-up slot, a card the character owns as an extra card and that the slot allows
- **THEN** the slot holds that same card instance with its place and state, `extraCards.vault` has no entry for it, and the Sheet no longer tags it

#### Scenario: Every eligible card is owned as an extra card
- **WHEN** a feature grants a Domain Card and the character owns as an extra card every card the grant allows
- **THEN** the choice lists those cards, each marked as extra, and any of them can be chosen

#### Scenario: Card held by another rules slot
- **WHEN** the player chooses a card that another creation, level-up, or granted slot already holds
- **THEN** the Builder refuses it as already owned

### Requirement: An extra card can be removed from the Vault
The system SHALL let the player remove an extra Domain Card that is in the Vault. Removal SHALL ask for confirmation, naming the card and stating that its state is lost, and SHALL then delete its `extraCards.vault` entry and its card instance in one atomic change. The system SHALL NOT remove an extra card that is in the Loadout, unless its definition cannot be placed in the Vault, and SHALL NOT offer removal for a card that is not extra.

#### Scenario: Remove from the Vault
- **WHEN** the player confirms removing an extra card that is in the Vault
- **THEN** the card is no longer owned and `extraCards.vault` has no entry for it

#### Scenario: Cancel
- **WHEN** the player cancels the confirmation
- **THEN** nothing changes

#### Scenario: Card in the Loadout
- **WHEN** an extra card is in the Loadout
- **THEN** no removal control is offered for it until it is moved to the Vault

#### Scenario: Rules card
- **WHEN** a card gained by level-up is shown in the Vault
- **THEN** it has no removal control

### Requirement: The Vault offers a module to add Domain Cards
The Character Sheet's Vault SHALL offer an "Add Domain Card" control, on the desktop and phone layouts, that opens a floating module in the Sheet's look. The module SHALL state that cards added there are extra, outside the build rules. It SHALL list every Domain Card of the catalog with its name, Domain, and Level, and SHALL filter the list by Domain, by Level, by type, and by a text search on the card's name that ignores case and accents and matches every name the catalog serves for the card. Choosing a card SHALL show its Domain, type, Level, Recall Cost, and complete text, with a control that adds it to the Vault. A card the character already owns SHALL be listed and marked as owned, and its control SHALL report that reason without adding. The module SHALL stay open after a card is added, and each addition SHALL be confirmed by a toast naming the card.

#### Scenario: Open the module
- **WHEN** the player presses "Add Domain Card" in the Vault
- **THEN** a floating module opens with the extra statement, the filters, and the list of Domain Cards, and focus is inside it

#### Scenario: Filter and add
- **WHEN** the player selects the Codex Domain and Level 3, and adds one of the cards listed
- **THEN** that card appears in the Vault, a toast names it, and the module is still open with the card now marked as owned

#### Scenario: Search by name
- **WHEN** the player types part of a card's name in lower case
- **THEN** the card is listed

#### Scenario: No match
- **WHEN** no card matches the filters and the search
- **THEN** the list shows a message saying so

#### Scenario: Close
- **WHEN** the player closes the module
- **THEN** focus returns to the "Add Domain Card" control

### Requirement: Extra cards are marked wherever they are shown
Every extra card the Character Sheet shows SHALL carry a visible "Extra" text tag, the same word in English, Spanish, and Brazilian Portuguese, at a corner of the card and a gold outline that sets it apart from other cards, in the Vault, in the Loadout, and in the Loadout and Vault manager. The mark SHALL NOT rely on color alone, SHALL be available to assistive technology as part of the card, and SHALL NOT change the card's size or cover its text or controls. Cards that are not extra SHALL NOT carry the mark.

#### Scenario: Extra card in the Vault
- **WHEN** the Vault holds one extra card and one card gained by level-up
- **THEN** only the extra card has the tag and the gold outline

#### Scenario: Extra card in the Loadout
- **WHEN** an extra card is moved to the Loadout
- **THEN** it keeps the tag and the outline in the Loadout carousel

#### Scenario: Read by a screen reader
- **WHEN** a screen reader reaches an extra card
- **THEN** it announces that the card is extra along with its name

### Requirement: The Vault filters to extra cards
When the Vault holds at least one extra card, the Vault's filters SHALL include an "Extra" option that shows only extra cards and combines with the Domain and Level filters. The option SHALL NOT be offered when the Vault holds no extra card, and the filter SHALL NOT be stored in the record.

#### Scenario: Filter the Vault
- **WHEN** the Vault holds two extra cards and three other cards and the player turns on the "Extra" filter
- **THEN** the Vault shows the two extra cards

#### Scenario: No extra card in the Vault
- **WHEN** the Vault holds no extra card
- **THEN** the "Extra" filter is not offered

### Requirement: The character list marks characters with extra cards
The character list SHALL show an "Extra cards" tag, in the interface language, on every character that has at least one extra addition, and SHALL NOT show it on a character with none. The tag SHALL be derived from the record's `extraCards` section and SHALL NOT change the character's build status.

#### Scenario: Character with an extra card
- **WHEN** a character with one extra card is listed
- **THEN** its entry shows the "Extra cards" tag beside its build status

#### Scenario: Character without extra cards
- **WHEN** a character with no extra card is listed
- **THEN** its entry shows no "Extra cards" tag

### Requirement: Extra cards survive export and loading
An exported character file SHALL contain the `extraCards` section, and loading that file SHALL produce a character with the same extra cards, places, and state. When a record is read from storage or from a file, an `extraCards.vault` entry whose `cardInstanceId` is null SHALL be completed with a new card instance in the Vault before the record is validated. When a file is loaded, an `extraCards.vault` entry that names an unknown card, a card that is not a Domain Card, or a card the character already owns, and an `extraCards` section that holds no list of entries, SHALL be listed in the loading report as content that cannot be accepted and SHALL be left out if the player continues; the file SHALL NOT be changed.

#### Scenario: Round trip
- **WHEN** a character with two extra cards, one in the Loadout with a marked use, is exported and loaded
- **THEN** the loaded copy has both as extra cards, in the same places, with the same marked use

#### Scenario: Entry written by hand
- **WHEN** a file whose `extraCards.vault` has `{ "definitionId": "domain.arcana.rune-ward", "cardInstanceId": null }` is loaded
- **THEN** the loaded character has Rune Ward in the Vault, marked as an extra card

#### Scenario: Entry that cannot be accepted
- **WHEN** a file's `extraCards.vault` names a card that does not exist
- **THEN** the loading report lists that entry, and continuing imports the character without it

### Requirement: Loading asks about cards that no section vouches for
When a character file is loaded, every card in `cards` that neither a rules section nor an `extraCards.vault` entry references SHALL be listed in the loading report, whether or not the file is otherwise valid, and SHALL NOT be imported unnoticed. For a Domain Card the character holds only once, the report SHALL offer the player the choice to keep it as an extra card; a card kept this way SHALL gain its `extraCards.vault` entry and keep its place and state. A card the player does not keep, a card of any other family, and a second copy of a card SHALL be left out when the player continues. The choice SHALL be made per card, SHALL default to leaving the card out, and the file SHALL NOT be changed. Cancelling SHALL import nothing.

#### Scenario: Keep a hand-added Domain Card
- **WHEN** a file whose `cards` holds a Domain Card that nothing references is loaded, and the player marks "Keep as extra" and continues
- **THEN** the character is imported with that card, in its place and with its state, marked as an extra card, with an `extraCards.vault` entry for it

#### Scenario: Leave it out
- **WHEN** the player continues without marking the card
- **THEN** the character is imported without that card and the import reports one item set aside

#### Scenario: A file that is otherwise valid
- **WHEN** the only thing unusual in a file is one card that nothing references
- **THEN** the file is not imported at once; the report is shown first

#### Scenario: Card of another family
- **WHEN** a file holds an extra Class card that nothing references
- **THEN** the report lists it with no choice to keep it, and continuing imports the character without it

#### Scenario: Choose per card
- **WHEN** a file holds two Domain Cards that nothing references and the player marks one
- **THEN** the marked card is kept as an extra card and the other is left out

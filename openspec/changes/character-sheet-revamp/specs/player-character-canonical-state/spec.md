## ADDED Requirements

### Requirement: Version 15 records migrate to the conditions list without change
The canonical record SHALL be version 16, which adds a top-level `conditions` list holding the character's own conditions. Each entry SHALL be one of `hidden`, `restrained`, or `vulnerable`, without repeats. A version 15 record SHALL migrate to version 16 by gaining an empty list, with every other field unchanged. The projection SHALL expose the list to the Sheet and to card conditions.

#### Scenario: Upgrade
- **WHEN** a version 15 record is read
- **THEN** it becomes version 16 with an empty `conditions` list and every other field equal

#### Scenario: Unknown condition
- **WHEN** a version 16 record's `conditions` list holds a value other than the three conditions, or a repeat
- **THEN** structural validation rejects the record

#### Scenario: Loaded file
- **WHEN** a character file with an unknown or repeated condition is loaded
- **THEN** the list is repaired to its valid entries and the load report names the change

### Requirement: Record upgrade retires card states a definition no longer declares
When a card definition stops declaring a state, the record upgrade SHALL drop that stored state from every instance of the card, and SHALL add each newly declared state with its initial value. A stored state whose definition still declares it SHALL keep its value.

#### Scenario: Retired state
- **WHEN** a stored card instance holds a state its definition no longer declares
- **THEN** the upgraded record does not hold it and the character loads

### Requirement: Equipment added on the Sheet is canonical and survives the Builder
The record's `equipment` list SHALL accept any item of the equipment catalogue added from the Sheet, as a new unequipped reference with its own ID, up to 20 references of one item. Any unequipped reference SHALL be removable from the Sheet, starting equipment included; an equipped reference SHALL be refused with the reason. The creation section MAY keep naming a starting weapon or armor whose reference is no longer in `equipment`: that choice reads as made and then removed, it SHALL NOT make the record invalid, and the Builder SHALL NOT ask for it again. A loaded file SHALL lose a starting reference only when the load itself dropped that item because its definition is unknown. The Builder SHALL keep added references when it changes or clears starting equipment.

#### Scenario: Add and validate
- **WHEN** a catalogue item is added to a valid record
- **THEN** the record stays valid and the projection lists the item unequipped

#### Scenario: Starting equipment
- **WHEN** the weapon chosen at creation is unequipped and removed
- **THEN** it leaves `equipment`, the record stays valid, and the assessment of the creation choices does not change

#### Scenario: Equipped item
- **WHEN** removal is requested for an equipped item
- **THEN** nothing changes and the reason is reported

### Requirement: Version 16 records migrate to the scars count without change
The canonical record SHALL be version 17, which adds a top-level `scars` count: a whole number from 0 to the six Hope slots. A version 16 record SHALL migrate by gaining `scars: 0`, with every other field unchanged. The projection SHALL resolve the Hope maximum as six minus the scars, never below zero, and SHALL expose the count to the Sheet. A loaded file with a count outside the range SHALL be repaired into it, and marked Hope SHALL be clamped to the resolved maximum.

#### Scenario: Upgrade
- **WHEN** a version 16 record is read
- **THEN** it becomes version 17 with `scars` 0 and every other field equal

#### Scenario: Two scars
- **WHEN** a record holds two scars
- **THEN** the resolved Hope maximum is 4

#### Scenario: Out of range
- **WHEN** a version 17 record holds a scars count that is not a whole number from 0 to 6
- **THEN** structural validation rejects the record

### Requirement: A character with no armor equipped uses the unarmored values
The base Armor Score and damage thresholds SHALL come from the armor in the armor slot. With nothing in the armor slot, a character whose starting armor was chosen SHALL have a base Armor Score of 0, no Armor Slots, a Major threshold equal to the Level, and a Severe threshold equal to twice the Level, as the SRD states. A character whose starting armor was never chosen SHALL keep the pending creation choice instead.

#### Scenario: Armor taken off
- **WHEN** a Level 3 character unequips their only armor
- **THEN** the base Armor Score is 0, the Major threshold 3, and the Severe threshold 6

### Requirement: The projection names the parts of each base value
For each base value it resolves (Evasion, Hit Points, Stress, Hope, Proficiency, and the six Traits) the projection SHALL give the parts that add up to it: the starting or class value, the value chosen at creation, each level-up that raised it with its Level, and the scars. The parts SHALL always add up to the base value.

#### Scenario: Proficiency at Level 5
- **WHEN** a Level 5 character with no Proficiency advancement is projected
- **THEN** the Proficiency parts are a starting value of 1 and one part for each of Levels 2 and 5

### Requirement: Version 17 records migrate to the custom objects list without change
The canonical record SHALL be version 18, which adds a top-level `customObjects` list. Each entry SHALL hold exactly `id`, `kind` with the value `custom_object`, `name` (trimmed, 1 to 60 characters), and `description` (up to 500 characters), with unique IDs and at most 50 entries. An entry with any other field, a missing field, or a value out of bounds SHALL make the record structurally invalid. A version 17 record SHALL migrate by gaining an empty list. The projection SHALL list each entry in the inventory under its own category, never as equipment, and no rule SHALL read it. A loaded file SHALL lose each entry that is not valid, and the load report SHALL name each one; the rest of the character SHALL load.

#### Scenario: Upgrade
- **WHEN** a version 17 record is read
- **THEN** it becomes version 18 with an empty `customObjects` list and every other field equal

#### Scenario: Extra field
- **WHEN** a version 18 record holds a custom object with a `damage` field
- **THEN** structural validation rejects the record

#### Scenario: Loaded file with an extra field
- **WHEN** a character file holds one valid custom object and one with a `damage` field
- **THEN** the valid one loads, the other does not, and the load report names it

### Requirement: Version 18 records migrate to version 19 by renaming the creator field
From version 19 the section for extra cards is `extraCards` and the field for who made the record is `creator`. A version 18 record SHALL migrate to version 19 by renaming its top-level `createdBy` field to `creator`, with every other field equal. A version 14 record SHALL gain an empty `extraCards` section when it is upgraded. No upgrade step SHALL read the name that section had in versions 15 to 18: that word is kept for content the table writes, so a stored record that still carries it SHALL be invalid, and a file that carries it SHALL load with that section listed in the loading report as an unknown field and its cards offered through "Keep as extra".

#### Scenario: Migrate a version 18 record
- **WHEN** a version 18 record with `createdBy: null` and an `extraCards` section is read
- **THEN** it becomes version 19 with `creator: null`, it has no `createdBy` field, and every other field is equal

#### Scenario: Load a file that carries the old section name
- **WHEN** a character file of version 15 whose extra cards are under the old section name is loaded
- **THEN** the loading report lists that section as an unknown field and each of its cards as a card nothing vouches for, and the cards the player marks "Keep as extra" are imported as extra cards

### Requirement: Version 19 records migrate to version 20 by moving the Loyal Friend mark to its card
The canonical record SHALL be version 20, in which the Companion holds no `loyalFriendUsed` field: Loyal Friend's once-per-Long-Rest use is a declared use of the Beastbound Mastery card. A version 19 record SHALL migrate to version 20 by removing that field from its Companion and, when it was spent and the character holds the Mastery card, marking that card's use as spent, with every other field equal. A record with no Companion SHALL only change its version.

#### Scenario: Migrate a spent use
- **WHEN** a version 19 record whose Companion has `loyalFriendUsed: true` and whose cards include Beastbound's Mastery is read
- **THEN** it becomes version 20, the Companion has no `loyalFriendUsed` field, and the Mastery card's Loyal Friend use is 1 of 1 spent

#### Scenario: Migrate a record with no Companion
- **WHEN** a version 19 record with `companion: null` is read
- **THEN** it becomes version 20 with every other field equal

### Requirement: Every stored or exported document names its creator
Every JSON document the application stores or exports SHALL carry a `creator` field at its root: a player character record, a character file, a Workshop resource and its file, a Canvas session and its file, and a backup. `creator` SHALL be the user's UUID once accounts exist and SHALL be `null` until then. A document that lacks the field SHALL be read as having no creator and SHALL gain `creator: null` the next time it is written; its absence SHALL NOT be an error and SHALL NOT be reported to the player. A value that is neither `null` nor a UUID SHALL be read as no creator when a document is loaded from a file. Editing or re-exporting a document SHALL keep the creator it has. A custom object inside a character is not a document and SHALL NOT gain the field.

#### Scenario: Export a resource made before the field existed
- **WHEN** an adversary saved before this requirement is exported
- **THEN** its file has `"creator": null` at the root

#### Scenario: Load a file without the field
- **WHEN** a character file, a resource file, or a Canvas session file with no `creator` is loaded
- **THEN** it loads as before and the loaded document has `creator: null`, with nothing about it in the loading report

#### Scenario: Keep a creator through an edit
- **WHEN** a resource whose `creator` is a user UUID is edited and saved
- **THEN** its `creator` is unchanged

#### Scenario: Reject a creator that is not a user ID in a stored record
- **WHEN** a stored character record's `creator` is a string that is not a UUID
- **THEN** the record is invalid


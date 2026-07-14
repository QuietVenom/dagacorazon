## MODIFIED Requirements

### Requirement: Canonical record accepts partial character creation
The system SHALL persist canonical `schemaVersion: 7` `PlayerCharacterRecord` values whose `id` is a UUIDv7, whose non-null `createdBy` is a valid user UUID, and whose initial mechanical choices are explicit nullable selections. `createdBy` SHALL be `null` while no authenticated owner exists and SHALL NOT be editable as character content. Class, Foundation Subclass, single or Mixed Ancestry, Community, all six initial Traits, starting Equipment, two initial Experiences, and two initial Level 1 Domain Cards SHALL be allowed to remain empty without making the record structurally invalid. A Mixed Ancestry choice SHALL reference one composed owned instance and MAY retain an empty player-authored name. Background, Connections, and any applicable spell-carrier description SHALL remain editable narrative fields and SHALL NOT be required for mechanical completion. Universal starting supplies and one handful of gold SHALL initialize independently of these nullable choices.

#### Scenario: Save a character before choosing a Class
- **WHEN** a version-7 record has a UUIDv7 ID, nullable ownership metadata, valid Level and identity sections, and empty Class, Foundation, Heritage, Trait, Equipment, Experience, and Domain Card selections
- **THEN** structural validation succeeds and mechanical assessment reports the applicable missing choices while the universal starting grants remain available

#### Scenario: Background remains empty
- **WHEN** every required mechanical creation choice is valid but Background and Connections are empty
- **THEN** mechanical assessment does not count either narrative field as pending

#### Scenario: Local character has no authenticated owner
- **WHEN** a character is created before login and its `createdBy` value is `null`
- **THEN** structural validation succeeds without fabricating a user identifier

#### Scenario: Ownership metadata is malformed
- **WHEN** a record has a valid UUIDv7 character ID but a non-null `createdBy` value that is not a UUID
- **THEN** structural validation returns a recoverable invalid-record error

#### Scenario: Mixed Ancestry name is empty
- **WHEN** a record references a structurally valid composed ancestry with an empty player-authored name
- **THEN** structural validation succeeds and presentation can derive a localized fallback

## ADDED Requirements

### Requirement: Universal starting inventory and gold are canonical and correctable
New records and upgraded version-6 records SHALL receive exactly one torch, one 50-foot rope, one basic-supplies entry, and one handful of gold, with no automatic potion or Class Item choice. The supplies and gold SHALL be persisted as bounded player-owned state, structurally validated, shown in the Builder and Character Sheet, and correctable by the player. A potion and Class Item SHALL be shown in inventory from their existing canonical creation selections rather than duplicated as independent persisted inventory items. Loading, changing Class, applying a preset, or revisiting Equipment SHALL NOT re-grant removed supplies or spent gold. The gold balance SHALL use the SRD's handful/bag/chest scale rather than treating a handful as a coin count or a textual inventory item.

#### Scenario: Initialize a new partial character
- **WHEN** a new record is created before any Class or Equipment choice
- **THEN** it contains the three universal supplies and one handful of gold, and the potion and Class Item remain unselected

#### Scenario: Reopen after correcting gold
- **WHEN** a player corrects the gold balance to zero and reloads the character
- **THEN** the Character Sheet still shows zero gold and does not restore the starting handful

#### Scenario: Upgrade a version-6 record once
- **WHEN** a valid version-6 record is imported or loaded and then saved and reloaded twice
- **THEN** it becomes version 7 with exactly one of each universal supply and one handful of gold, without altering its existing Equipment selections or duplicating grants

#### Scenario: Change Class after choosing a Class Item
- **WHEN** a selected Class Item is no longer valid for a newly chosen Class
- **THEN** the existing selection stays correctable and is flagged by assessment; the Character Sheet does not fabricate a replacement Class Item or duplicate it in inventory

#### Scenario: Invalid new inventory shape
- **WHEN** a version-7 record contains duplicate universal-supply IDs, an out-of-range gold value, or an oversized spell-carrier description
- **THEN** structural validation returns a recoverable invalid-record error without mutating the supplied record

### Requirement: Character Sheet inventory reflects ownership and available rules without inventing actions
The Character Sheet SHALL present the universal supplies, selected potion, selected Class Item, applicable spell carrier, and every existing owned Equipment instance as one comprehensible inventory, without duplicating an item represented by a creation selection and an Equipment instance. Catalog-backed items SHALL show their localized name, category, and available description or complete rule text; narrative-only items SHALL remain visible without fabricated statistics or actions. Equipped weapon and armor state and existing supported deterministic projections SHALL be preserved. Merely displaying or possessing an item SHALL NOT consume it, clear Hit Points or Stress, activate a feature, or create a new stat modifier; this change SHALL NOT add generic active toggles or new item-specific automation.

Weapon ownership and equipped state SHALL remain distinct. The Character Sheet SHALL reject an equip operation that would occupy more than two hands, preserve both owned weapons and their prior equipped state, and show a localized error. This guard applies when equipping either a two-handed primary beside an active secondary or a secondary beside an active two-handed primary; it SHALL NOT prevent merely owning or inspecting either weapon.

#### Scenario: Narrative supplies and selected consumable
- **WHEN** a character owns a torch, rope, basic supplies, and a Minor Health Potion
- **THEN** the sheet lists all four and shows the potion's canonical `1d4` Hit Point rule, while the supplies have no invented mechanical effect and no healing is applied

#### Scenario: Existing rules-bearing item
- **WHEN** a character already owns a Bolster Relic Equipment instance
- **THEN** the sheet lists it with the canonical Strength-bonus rule, preserves any previously supported equipment projection, and does not introduce a new activation toggle or modifier solely from this inventory change

#### Scenario: Existing equipped weapons
- **WHEN** a character has an equipped primary and secondary weapon
- **THEN** both remain visible as owned Equipment with their existing equipped state and attack projections, without duplicate inventory entries

#### Scenario: Keep a secondary behind a two-handed primary
- **WHEN** a character owns an equipped two-handed primary and an unequipped secondary, then attempts to equip the secondary
- **THEN** the Character Sheet keeps both weapons owned, leaves the secondary unequipped, and explains that the two-hand limit prevents the equip

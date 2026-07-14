## ADDED Requirements

### Requirement: Codex manifest completely curates its canonical features
The Codex manifest SHALL exactly cover all 41 canonical Codex features across its 21 cards and SHALL classify every feature against the tabletop-aid boundary. Each Grimoire spell SHALL own its approved sourced operations independently and SHALL expose at most one control for each distinct Spellcast, Feature, Damage, resource, usage, or lifecycle operation. The manifest SHALL NOT store targets, locations, structures, portals, summoned entities, allies, adversaries, conditions, GM decisions, or inferred roll outcomes.

#### Scenario: Arcane Barrage spends selected Hope
- **WHEN** the player confirms spending 3 available Hope within Arcane Barrage's once-per-rest window
- **THEN** exactly 3 Hope is spent, the correctable use is marked, and one sourced `3d6` magic Damage Roll is requested without a duplicate Spend Hope control

#### Scenario: Teleport is rolled
- **WHEN** the player invokes Teleport
- **THEN** the feature requests one Spellcast Roll (16), exposes an independently correctable Long Rest use, and leaves familiarity modifiers and destination resolution to the player and GM

#### Scenario: Book of Ronin is rendered
- **WHEN** Book of Ronin is active
- **THEN** Transform owns one Spellcast Roll (15) and Eternal Enervation owns one separate Spellcast Roll with no fixed Difficulty, with no duplicate control inside either spell

#### Scenario: Disintegration Wave spends selected Stress
- **WHEN** the player confirms 3 targets and can mark 3 additional Stress
- **THEN** exactly 3 Stress is marked, the correctable Long Rest use is consumed, and no target or death state is stored

#### Scenario: Magic Immunity is activated
- **WHEN** the player confirms Magic Immunity with at least 5 Hope
- **THEN** exactly 5 Hope is spent and its correctable magic-immunity declaration activates until the next rest without recording or claiming to reject a typed damage event

#### Scenario: Codex is declared audited
- **WHEN** `codex` is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 41 SRD feature identifiers and every manual feature has a nonempty rationale

### Requirement: Grace manifest completely curates its canonical features
The Grace manifest SHALL exactly cover all 21 canonical Grace features. It SHALL represent explicit current-character resources, recovery, usages, tokens, sourced rolls, roll transformations, permanent-Vault disposition, and Loadout or ownership-presentation policies while leaving persuasion context, advantage, allies, adversaries, external conditions, senses, reputation, prices, Experience selection, Experience modifier projection, and roll-result consequences in official text or documented advanced-sheet work.

#### Scenario: Inspirational Words completes a Long Rest
- **WHEN** resolved Presence is 3 and the character completes a Long Rest
- **THEN** its correctable token tracker resets to 3 without selecting or mutating an ally

#### Scenario: Never Upstaged spends selected tokens
- **WHEN** Never Upstaged has 4 current tokens and the player confirms spending 2
- **THEN** current tokens become 2, the selected amount resets to zero, and the feature displays `+10` Damage Roll guidance without storing an attack or target

#### Scenario: Master of The Craft enters permanent Vault
- **WHEN** the character acquires Master of The Craft
- **THEN** the card remains permanently in the Vault with complete canonical Experience benefit text and without provisional Experience-target state

`TODO(character-sheet-advanced-experience-benefits)`: implement correctable current-Experience selection and derived one-at-`+3` or two-at-`+2` global modifiers during advanced Character Sheet construction.

#### Scenario: Notorious is owned
- **WHEN** the character owns Notorious
- **THEN** it does not count against the Domain Loadout maximum, cannot enter the Vault, and projects its canonical text and Mark 1 Stress control into always-active Features without duplicating persisted feature data

#### Scenario: Grace is declared audited
- **WHEN** `grace` is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 21 SRD feature identifiers, preserves Master of The Craft's permanent-Vault deferral, applies Notorious's generic ownership presentation, and gives every manual feature a nonempty rationale

### Requirement: Midnight manifest completely curates its canonical features
The Midnight manifest SHALL exactly cover all 21 canonical Midnight features. It SHALL represent explicit current-character resources, usages, correctable trackers, sourced rolls, selected-token Damage Rolls, Duality transformations, charged reminders, and typed immunity declarations while leaving scene lighting, positions, targets, summoned spirits, external conditions, GM Countdowns, GM Fear, and external damage application in official text.

#### Scenario: Midnight Spirit rolls damage
- **WHEN** the highest available Spellcast trait is 0 or lower
- **THEN** Midnight Spirit requests at least `1d6` magic Damage Roll after its sourced Spellcast Roll

#### Scenario: Chokehold rolls extra damage
- **WHEN** the player invokes Chokehold's approved damage control
- **THEN** the feature requests one sourced `2d6` physical Damage Roll without selecting or mutating a target

#### Scenario: Midnight-Touched is active
- **WHEN** four or more Midnight cards are in the Loadout
- **THEN** the feature exposes Mark 1 Stress and leaves Fear replacement, Fear Die damage, qualifying success, and GM consequences in the complete official text

#### Scenario: Spellcharge spends selected tokens
- **WHEN** Spellcharge has 4 current tokens and the player confirms spending 3
- **THEN** exactly 3 tokens are removed, one sourced `3d6` magic Damage Roll is requested, and the selected amount resets to zero

#### Scenario: Night Terror rolls selected dice
- **WHEN** the player selects 5 stolen-Fear dice
- **THEN** the feature requests one sourced `5d6` Damage Roll while its correctable Long Rest use remains independently controlled

#### Scenario: Twilight Toll spends selected tokens
- **WHEN** Twilight Toll has 4 current tokens and the player confirms spending 3
- **THEN** exactly 3 tokens are removed, one sourced `3d12` Damage Roll is requested, and the selected amount resets to zero without storing the target

#### Scenario: Specter of The Dark is corrected
- **WHEN** the player turns the Spectral declaration off after its narrative ending or to correct an accidental activation
- **THEN** the physical-immunity warning stops immediately and the prior Stress mark is not automatically cleared

#### Scenario: Midnight is declared audited
- **WHEN** `midnight` is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 21 SRD feature identifiers and every manual feature has a nonempty rationale

`TODO(character-sheet-typed-damage-immunity)`: the advanced typed-damage workflow will enforce Magic Immunity and Spectral declarations against matching incoming damage.

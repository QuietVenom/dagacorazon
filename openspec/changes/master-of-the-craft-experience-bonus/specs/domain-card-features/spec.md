## MODIFIED Requirements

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
- **THEN** the card remains permanently in the Vault with complete canonical Experience benefit text and an empty, correctable Experience choice that grants nothing until it is confirmed

#### Scenario: Master of The Craft grants its chosen bonus
- **WHEN** the player confirms one of the character's Experiences, or two of them, on Master of The Craft
- **THEN** the chosen Experience gains `+3`, or each of the two gains `+2`, while the card is owned; only the chosen Experience IDs are stored, the bonus is derived, and the choice stays correctable from the Vault

#### Scenario: Master of The Craft choice outside its bounds
- **WHEN** the player submits no Experience, three Experiences, a repeated Experience, or an Experience the character does not have
- **THEN** the choice is refused and the previous confirmed choice stays in effect

#### Scenario: Notorious is owned
- **WHEN** the character owns Notorious
- **THEN** it does not count against the Domain Loadout maximum, cannot enter the Vault, and projects its canonical text and Mark 1 Stress control into always-active Features without duplicating persisted feature data

#### Scenario: Grace is declared audited
- **WHEN** `grace` is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 21 SRD feature identifiers, declares Master of The Craft's permanent-Vault policy and its one-at-`+3` or two-at-`+2` Experience bonus tiers, applies Notorious's generic ownership presentation, and gives every manual feature a nonempty rationale

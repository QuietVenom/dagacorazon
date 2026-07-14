## ADDED Requirements

### Requirement: Card ownership and location are distinct
The character SHALL own cards as instances identified by a canonical `definitionId`. Always-active cards SHALL use the always location, and only owned Domain Cards SHALL use Loadout or Vault locations.

#### Scenario: Vault card is inactive
- **WHEN** an owned Domain Card is located in the Vault
- **THEN** its modifiers, actions, states, and domain-count contribution are inactive

#### Scenario: Non-Domain card receives a Domain location
- **WHEN** a class, subclass, ancestry, or community card is assigned to Loadout or Vault
- **THEN** the card collection is rejected as invalid

### Requirement: Loadout enforces card policies
The normal Loadout SHALL contain at most five Domain Cards that count toward the limit. A card definition MAY declare that it does not count toward the limit or cannot enter the Vault.

#### Scenario: Sixth normal Domain Card enters Loadout
- **WHEN** a movement would place six limit-counting Domain Cards in the Loadout
- **THEN** the movement is rejected unless another limit-counting card leaves atomically

#### Scenario: Notorious is active beyond the normal limit
- **WHEN** five normal Domain Cards and Notorious are in the Loadout
- **THEN** the collection is valid and Notorious remains active

#### Scenario: Notorious is moved to Vault
- **WHEN** a movement attempts to place Notorious in the Vault
- **THEN** the movement is rejected

### Requirement: Recall pays the incoming card cost
Outside free movement windows, moving an owned Domain Card from Vault to Loadout SHALL mark Stress equal to the incoming card's Recall Cost and SHALL optionally move one current Loadout card to Vault in the same atomic command.

#### Scenario: Recall into available Loadout space
- **WHEN** the player Recalls a vaulted card, has sufficient Stress capacity, and the Loadout has space
- **THEN** the card enters the Loadout and its Recall Cost is marked as Stress

#### Scenario: Recall into a full Loadout
- **WHEN** the player Recalls a vaulted card into a full Loadout and selects an eligible outgoing card
- **THEN** the incoming and outgoing cards exchange locations and only the incoming Recall Cost is paid

### Requirement: Rest start permits free rearrangement
At the start of either a Short Rest or Long Rest, before downtime moves, the player SHALL be able to rearrange eligible owned Domain Cards between Loadout and Vault without paying Recall Costs while all Loadout policies remain enforced.

#### Scenario: Free rest rearrangement
- **WHEN** the player submits a valid Loadout arrangement during rest start
- **THEN** all requested locations are applied atomically without marking Stress

### Requirement: Level-up acquisition permits free placement
When a character acquires an eligible Domain Card during level-up, the card SHALL become owned and MAY be placed immediately in Loadout without paying Recall Cost, subject to Loadout policies.

#### Scenario: Acquire into a full Loadout
- **WHEN** a new eligible card is acquired for Loadout while the normal limit is full and an eligible outgoing card is selected
- **THEN** the new card enters Loadout, the selected card enters Vault, and no Recall Cost is paid

### Requirement: Rest completion refreshes card usages
Short Rest completion SHALL refresh per-rest and per-Short-Rest usages. Long Rest completion SHALL refresh per-rest and per-Long-Rest usages. Rest-start movement SHALL NOT refresh usages.

#### Scenario: Per-rest usage after Short Rest
- **WHEN** a Short Rest completes successfully
- **THEN** every per-rest card usage is reset and per-Long-Rest usage remains unchanged


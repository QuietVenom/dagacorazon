# Character Card Loadout

## Purpose

Define ownership, activation, Loadout, Vault, Recall, acquisition, and rest behavior for character cards.
## Requirements
### Requirement: Card ownership and location are distinct
The character SHALL own ordinary cards as instances identified by a canonical `definitionId` and MAY own one composed Mixed Ancestry instance identified by canonical positioned source-feature provenance. Always-active cards, including the composed ancestry, SHALL use the always location, and only owned Domain Cards SHALL use Loadout or Vault locations. An ordinary Domain Card in the Vault SHALL be inactive. A Domain Card with an explicit permanent-Vault disposition SHALL remain in the Vault while only its declared ownership-scoped effects continue to resolve.

#### Scenario: Ordinary Vault card is inactive
- **WHEN** an owned Domain Card without a permanent-Vault disposition is located in the Vault
- **THEN** its modifiers, actions, states, and domain-count contribution are inactive

#### Scenario: Non-Domain card receives a Domain location
- **WHEN** a class, subclass, ancestry, composed ancestry, or community card is assigned to Loadout or Vault
- **THEN** the card collection is rejected as invalid

### Requirement: Permanent-Vault exceptions remain ownership-scoped
The current canonical permanent-Vault cards SHALL be Vitality and Master of The Craft. Vitality SHALL remain in the Vault while its atomically confirmed two-of-three benefits project globally and its selection remains correctable from the Vault. Master of The Craft SHALL remain visible permanently in the Vault with no Recall or Loadout action while its atomically confirmed Experience choice, one Experience at `+3` or two at `+2`, projects onto those Experiences and remains correctable from the Vault. A permanent-Vault exception SHALL NOT activate unrelated actions, states, or domain-count contributions merely because the card is owned.

#### Scenario: Vitality projects from the Vault
- **WHEN** an owned Vitality card has a valid confirmed pair of benefits
- **THEN** only those ownership-scoped benefits remain active and the player can correct the pair without moving the card

#### Scenario: Master of The Craft remains deferred in the Vault
- **WHEN** the character owns Master of The Craft before advanced Experience integration exists
- **THEN** the card remains visible and permanently vaulted without applying provisional Experience modifiers

### Requirement: Loadout enforces card policies
The normal Loadout SHALL contain at most five Domain Cards that count toward the limit. A card definition MAY declare that it does not count toward the limit or cannot enter the Vault. Notorious SHALL use this separate Loadout policy rather than the permanent-Vault exception: it cannot enter the Vault, does not count toward the maximum, and presents its feature in the always-active Features collection while remaining canonically in the Loadout.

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
When a character validly acquires or corrects a Domain Card through a progression slot, the card SHALL become owned and MAY be placed immediately in Loadout or Vault without paying Recall Cost, subject to acquisition-Level eligibility and Loadout policies. Replacing a slot-owned Domain Card SHALL preserve its current location when permitted and SHALL preserve unrelated ownership, placement, and mutable state. A failed eligibility or placement check SHALL leave ownership and locations unchanged.

#### Scenario: Acquire into a full Loadout
- **WHEN** a new canonical card is acquired for Loadout while the normal limit is full and an eligible outgoing card is selected
- **THEN** the new card enters Loadout, the selected card enters Vault, and no Recall Cost is paid

#### Scenario: Replace an earlier loaded card
- **WHEN** the player replaces a progression-owned Domain Card currently in Loadout
- **THEN** the replacement inherits Loadout placement without Recall cost and unrelated cards remain unchanged

#### Scenario: Correct a vaulted card
- **WHEN** the player replaces a progression-owned Domain Card currently in Vault
- **THEN** the replacement remains in Vault when its policy permits that location

### Requirement: Rest completion refreshes card usages
Short Rest completion SHALL refresh per-rest and per-Short-Rest usages. Long Rest completion SHALL refresh per-rest and per-Long-Rest usages. Rest-start movement SHALL NOT refresh usages.

#### Scenario: Per-rest usage after Short Rest
- **WHEN** a Short Rest completes successfully
- **THEN** every per-rest card usage is reset and per-Long-Rest usage remains unchanged

### Requirement: Initial creation materializes canonical card ownership
Confirming a Class, Foundation, single or Mixed Ancestry, Community, or initial Domain Card selection SHALL atomically create or replace the canonical card instance referenced by that exact creation slot. Class, Foundation, Ancestry, composed Mixed Ancestry, and Community instances SHALL use the always-active location. A first-time initial Domain Card SHALL enter the Loadout without Recall cost, subject to its canonical location policy. Reconfirming the same ordinary definition or unchanged Mixed composition in the same slot SHALL reuse its existing instance and compatible mutable state.

#### Scenario: Acquire the first initial Domain Card
- **WHEN** the player confirms an eligible Level 1 Domain Card in an empty initial slot
- **THEN** one owned canonical instance is created in the Loadout without marking Stress

#### Scenario: Replace an initial Community
- **WHEN** the player replaces a Community selection with another definition
- **THEN** the old slot-owned Community instance is removed, the new always-active instance is created, and unrelated cards remain unchanged

#### Scenario: Select the same card again
- **WHEN** a creation slot already references the confirmed definition
- **THEN** the existing instance ID and mutable state are preserved without creating a duplicate

#### Scenario: Confirm an unchanged Mixed Ancestry
- **WHEN** the ancestry slot already references the same top source, bottom source, and positioned features
- **THEN** the composed instance ID and compatible mutable state are preserved

### Requirement: Initial Domain replacement preserves placement predictably
Replacing an initial Domain Card SHALL use one atomic ownership transaction with no Recall cost. The replacement SHALL inherit the outgoing instance's Loadout or Vault placement when permitted, so editing an advanced character does not silently rearrange the rest of the Loadout. If the requested placement violates a canonical card policy, the transaction SHALL require or derive a valid policy-specific placement without deleting unrelated owned cards.

#### Scenario: Replace a vaulted initial card
- **WHEN** an initial Domain Card currently in the Vault is replaced by an ordinary eligible Domain Card
- **THEN** the replacement remains in the Vault and no Recall cost is paid

#### Scenario: Class changes after initial acquisition
- **WHEN** changing the primary Class makes existing Domain selections ineligible
- **THEN** the owned Domain instances and their placements remain unchanged while build assessment reports the eligibility conflict


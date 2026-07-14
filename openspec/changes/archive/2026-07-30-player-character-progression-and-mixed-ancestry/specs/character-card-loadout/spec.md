## MODIFIED Requirements

### Requirement: Card ownership and location are distinct
The character SHALL own ordinary cards as instances identified by a canonical `definitionId` and MAY own one composed Mixed Ancestry instance identified by canonical positioned source-feature provenance. Always-active cards, including the composed ancestry, SHALL use the always location, and only owned Domain Cards SHALL use Loadout or Vault locations. An ordinary Domain Card in the Vault SHALL be inactive. A Domain Card with an explicit permanent-Vault disposition SHALL remain in the Vault while only its declared ownership-scoped effects continue to resolve.

#### Scenario: Ordinary Vault card is inactive
- **WHEN** an owned Domain Card without a permanent-Vault disposition is located in the Vault
- **THEN** its modifiers, actions, states, and domain-count contribution are inactive

#### Scenario: Non-Domain card receives a Domain location
- **WHEN** a class, subclass, ancestry, composed ancestry, or community card is assigned to Loadout or Vault
- **THEN** the card collection is rejected as invalid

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

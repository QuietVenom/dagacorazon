## ADDED Requirements

### Requirement: Initial creation materializes canonical card ownership
Confirming a Class, Foundation, single Ancestry, Community, or initial Domain Card selection SHALL atomically create or replace the canonical card instance referenced by that exact creation slot. Class, Foundation, Ancestry, and Community instances SHALL use the always-active location. A first-time initial Domain Card SHALL enter the Loadout without Recall cost, subject to its canonical location policy. Reconfirming the same definition in the same slot SHALL reuse its existing instance and mutable state.

#### Scenario: Acquire the first initial Domain Card
- **WHEN** the player confirms an eligible Level 1 Domain Card in an empty initial slot
- **THEN** one owned canonical instance is created in the Loadout without marking Stress

#### Scenario: Replace an initial Community
- **WHEN** the player replaces a Community selection with another definition
- **THEN** the old slot-owned Community instance is removed, the new always-active instance is created, and unrelated cards remain unchanged

#### Scenario: Select the same card again
- **WHEN** a creation slot already references the confirmed definition
- **THEN** the existing instance ID and mutable state are preserved without creating a duplicate

### Requirement: Initial Domain replacement preserves placement predictably
Replacing an initial Domain Card SHALL use one atomic ownership transaction with no Recall cost. The replacement SHALL inherit the outgoing instance's Loadout or Vault placement when permitted, so editing an advanced character does not silently rearrange the rest of the Loadout. If the requested placement violates a canonical card policy, the transaction SHALL require or derive a valid policy-specific placement without deleting unrelated owned cards.

#### Scenario: Replace a vaulted initial card
- **WHEN** an initial Domain Card currently in the Vault is replaced by an ordinary eligible Domain Card
- **THEN** the replacement remains in the Vault and no Recall cost is paid

#### Scenario: Class changes after initial acquisition
- **WHEN** changing the primary Class makes existing Domain selections ineligible
- **THEN** the owned Domain instances and their placements remain unchanged while build assessment reports the eligibility conflict


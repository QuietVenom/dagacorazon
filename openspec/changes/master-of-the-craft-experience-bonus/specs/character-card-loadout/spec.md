## MODIFIED Requirements

### Requirement: Permanent-Vault exceptions remain ownership-scoped
The current canonical permanent-Vault cards SHALL be Vitality and Master of The Craft. Vitality SHALL remain in the Vault while its atomically confirmed two-of-three benefits project globally and its selection remains correctable from the Vault. Master of The Craft SHALL remain visible permanently in the Vault with no Recall or Loadout action while its atomically confirmed Experience choice, one Experience at `+3` or two at `+2`, projects onto those Experiences and remains correctable from the Vault. A permanent-Vault exception SHALL NOT activate unrelated actions, states, or domain-count contributions merely because the card is owned.

#### Scenario: Vitality projects from the Vault
- **WHEN** an owned Vitality card has a valid confirmed pair of benefits
- **THEN** only those ownership-scoped benefits remain active and the player can correct the pair without moving the card

#### Scenario: Master of The Craft remains deferred in the Vault
- **WHEN** the character owns Master of The Craft before advanced Experience integration exists
- **THEN** the card remains visible and permanently vaulted without applying provisional Experience modifiers

## ADDED Requirements

### Requirement: The additional Domain Card option keeps its source Tier's Level cap
An additional Domain Card Advancement SHALL accept only a card at or below the acquiring Level and, in addition, at or below the cap printed for the option's source Tier on the official class sheets: Level 4 for the Tier 2 option and Level 7 for the Tier 3 option; the Tier 4 option has no cap of its own. The cap SHALL be declared in the creation catalog, enforced on confirmation, and applied by the card selector. A saved selection above the cap SHALL remain owned and be reported as invalid for correction. The normal Level Domain Card and feature-granted Domain Cards SHALL NOT be subject to this cap.

#### Scenario: Spend a leftover Tier 2 option at Level 6
- **WHEN** a Level 6 character spends an unused Tier 2 additional-card option
- **THEN** a Level 5 card is rejected with the cap reason, a Level 4 card is accepted, and the record is unchanged by the rejection

#### Scenario: The cap never raises the Level limit
- **WHEN** a Level 5 character spends the Tier 3 additional-card option
- **THEN** cards of Level 6 and Level 7 are rejected and a Level 5 card is accepted

#### Scenario: Tier 4 option has no cap of its own
- **WHEN** a Level 9 character spends the Tier 4 additional-card option
- **THEN** a Level 9 card is accepted

#### Scenario: Existing card above the cap
- **WHEN** a saved record holds a Level 6 card on a Tier 2 additional-card option
- **THEN** the card stays owned, the Advancement is reported invalid, and the player can replace or clear it

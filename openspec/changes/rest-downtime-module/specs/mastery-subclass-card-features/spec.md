## MODIFIED Requirements

### Requirement: Owned Mastery modes never store external identity
Nemesis SHALL spend 2 Hope to enter a player-owned Prioritized mode that clears at the next rest, allows only one activation at a time, and offers a Hope/Fear swap that is applied to a linked attack roll or reported for the player when none is linked. Arcane Charge SHALL enter a player-owned Charged mode when the player invokes it, either as having taken magic damage or by spending 2 Hope, SHALL clear at rest, and SHALL offer a +10 that is applied to a linked damage roll or reported for the player when none is linked, or a guidance instruction for the reaction Difficulty. Vanishing Act SHALL mark 1 Stress to enter the owned Cloaked mode with its exit conditions as confirmed events. Transcendence SHALL consume one use per Long Rest, persist exactly two selected canonical benefit IDs, and project their sourced modifiers until the next rest. No mode SHALL store an adversary, ally, or positional identity.

#### Scenario: Nemesis prioritizes without a target record
- **WHEN** a Vengeance Guardian spends 2 Hope to Prioritize
- **THEN** only the owned mode and cost change, no adversary identity is stored, and a second activation is rejected while the mode is active

#### Scenario: Transcendence projects selected benefits
- **WHEN** a Sorcerer confirms Transcendence and selects two canonical benefits
- **THEN** the selections persist by ID, their sourced modifiers project immediately, and completing the next rest clears the mode and its modifiers

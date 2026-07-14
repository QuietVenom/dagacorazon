## MODIFIED Requirements

### Requirement: Current Level changes preserve player intent
Changing the current Level SHALL be transparent in both directions and SHALL NOT require confirmation or delete player choices. Raising the current Level SHALL first restore any hidden Levels up to the new Level exactly as they were left and SHALL then add empty canonical ledger entries for Levels never attained, without inventing choices. Lowering the current Level SHALL hide every Level above the new Level together with the cards and Experiences owned only by those Levels, keep them saved, and exclude them from the Builder's Level list, assessment, statistics, the Character Sheet, and card runtime. Values also referenced by a remaining Level SHALL stay active. Marked Hit Points, Stress, Armor Slots, and Hope SHALL be clamped to the maximums resolved for the new Level.

When hidden Levels are restored, a reference to an Experience or card that no longer exists SHALL be cleared so its slot is pending, a selection that no longer satisfies the current build SHALL be restored and reported invalid for correction, and restored Domain Cards beyond the Loadout capacity SHALL be placed in the Vault without displacing active cards.

#### Scenario: Raise a character from Level 4 to Level 7
- **WHEN** a Level 4 character with no hidden Levels is set to Level 7
- **THEN** empty entries for Levels 5, 6, and 7 are added while Levels 2 through 4 remain unchanged

#### Scenario: Lower a Level without losing choices
- **WHEN** a Level 7 character with populated Levels 5 through 7 is set to Level 4
- **THEN** the Level becomes 4 immediately with no confirmation, Levels 5 through 7 and the cards and Experiences they alone own are saved as hidden, and the Sheet reflects only Levels 2 through 4

#### Scenario: Return to a hidden Level
- **WHEN** that character is set back to Level 7
- **THEN** Levels 5 through 7 reappear with the same selections, card instances, and card state they had before being hidden

#### Scenario: Restore only part of the hidden Levels
- **WHEN** a character with hidden Levels 5 through 10 is set from Level 4 to Level 6
- **THEN** Levels 5 and 6 are restored and Levels 7 through 10 remain hidden and saved

#### Scenario: Edit a lower Level while higher Levels are hidden
- **WHEN** the player clears an Experience at Level 2 that a hidden Level 6 Advancement referenced and then returns to Level 6
- **THEN** the Level 6 Advancement is restored with that Experience reference cleared and reported pending, and no other restored choice changes

#### Scenario: Restore into a full Loadout
- **WHEN** restoring hidden Levels would bring back a Loadout Domain Card while five cards are already active in the Loadout
- **THEN** the restored card is placed in the Vault and the five active cards keep their places

#### Scenario: Cancel a Level reduction
- **WHEN** a Level 7 character is lowered to Level 4 and the player wants the earlier Level back
- **THEN** no confirmation was required to lower it, and setting the Level to 7 again restores the Level, ledger, ownership, and card state exactly as they were

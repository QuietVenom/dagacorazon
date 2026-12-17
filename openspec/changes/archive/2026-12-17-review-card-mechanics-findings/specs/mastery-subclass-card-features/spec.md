## MODIFIED Requirements

### Requirement: Owned Mastery modes never store external identity
Nemesis SHALL spend 2 Hope to enter a player-owned Prioritized mode that clears at the next rest, allows only one activation at a time, and offers a Hope/Fear swap that is applied to a linked attack roll or reported for the player when none is linked. Arcane Charge SHALL enter a player-owned Charged mode when the player invokes it, either as having taken magic damage or by spending 2 Hope, SHALL clear at rest, and SHALL offer a +10 that is applied to a linked damage roll or reported for the player when none is linked, or a guidance instruction for the reaction Difficulty. Vanishing Act SHALL mark 1 Stress and turn on the Rogue class's Cloaked mark; it SHALL keep no Cloaked state of its own and SHALL offer no action to end it, the mark being ended with the class's switch and cleared when the character rests, and it SHALL be unavailable, naming that reason, when the Rogue class card is not active. Transcendence SHALL consume one use per Long Rest, persist the canonical benefit ID chosen as first benefit and the one chosen as second benefit, and project their sourced modifiers until the next rest. Both benefits SHALL be chosen before transforming: with either one unchosen the action SHALL be unavailable and SHALL say to choose the benefits first. The same benefit MAY be chosen for both, and its bonus SHALL then be added twice. The rule SHALL be declared by the card, and no runtime check SHALL name the card. No mode SHALL store an adversary, ally, or positional identity.

#### Scenario: Nemesis prioritizes without a target record
- **WHEN** a Vengeance Guardian spends 2 Hope to Prioritize
- **THEN** only the owned mode and cost change, no adversary identity is stored, and a second activation is rejected while the mode is active

#### Scenario: Transcendence projects selected benefits
- **WHEN** a Sorcerer confirms Transcendence and selects two canonical benefits
- **THEN** the selections persist by ID, their sourced modifiers project immediately, and completing the next rest clears the mode and its modifiers

#### Scenario: Transcendence with the same benefit twice
- **WHEN** a Sorcerer chooses +4 to the Severe threshold as first and as second benefit and transforms
- **THEN** the Severe threshold gains 8, and two choices of +1 to the same trait give that trait +2

#### Scenario: Transcendence with a benefit unchosen
- **WHEN** a Sorcerer has chosen only one benefit
- **THEN** transforming is unavailable, says to choose the benefits first, and the use is not marked

#### Scenario: Vanishing Act turns on the class's Cloaked
- **WHEN** a Nightwalker Rogue with the Mastery card invokes Vanishing Act and can mark 1 Stress
- **THEN** 1 Stress is marked, the Rogue class's Cloaked mark is on, and the Mastery card holds no Cloaked state

### Requirement: Mastery dice manipulation and deferred progression remain manual
Honed Expertise SHALL expose exactly one sourced `1d6` Feature Roll without pending state, success or failure processing, or Hope mutation; on a result of 5 or higher, the player applies the official rule by not spending Hope for that Experience use. Sacred Resonance's matching-dice doubling and Elemental Dominion's Earth die checks SHALL remain visible official text resolved by the player. Brilliant SHALL remain manual because card acquisition is deferred progression work. Have No Fear and Power of the Gods SHALL remain manual because they amplify intentional manual or situational damage text. Camaraderie and Martial Preparation's party grants SHALL remain manual because Tag Team and ally state are table-level, with rationales recorded in the audit table. The Slayer Die a Warrior gains from Martial Preparation SHALL be stored in the Slayer Dice pool and SHALL count against that pool's capacity; Martial Preparation SHALL have no pool or counter of its own.

#### Scenario: Honed Expertise remains result-neutral
- **WHEN** the Wizard invokes Honed Expertise and completes its `1d6` Feature Roll
- **THEN** the runtime preserves the sourced result without changing Hope, storing a pending check, or applying the result

#### Scenario: Sacred Resonance stays with the player
- **WHEN** a Divine Wielder rolls their weapon's damage for a Spirit Weapon attack with matching dice
- **THEN** the sheet applies no doubling and the official rule remains visible for the player to resolve

#### Scenario: Martial Preparation with a full pool
- **WHEN** a Call of the Slayer Warrior whose Slayer Dice pool is at its capacity gains the die of Martial Preparation
- **THEN** the pool accepts no further die and no separate Martial Preparation tracker exists

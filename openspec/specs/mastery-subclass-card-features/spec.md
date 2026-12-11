# Mastery Subclass Card Features

## Purpose

Define the explicit curation, deterministic amplification, player-owned state, executable costs, and intentional manual boundaries for Mastery Subclass Card features.
## Requirements
### Requirement: Every Mastery feature is explicitly curated
The catalog SHALL include the 24 features from the 18 Mastery Subclass Cards and SHALL explicitly classify each feature as `structured`, `partial`, or intentional `manual` in a generator-verified audit table. Every classification SHALL be reviewed against the canonical SRD and the explicit-confirmation, player-owned-state, no-adversary boundary, and every intentional `manual` SHALL record a rationale.

#### Scenario: Validate Mastery feature coverage
- **WHEN** the generated card catalog is checked
- **THEN** all 24 Mastery features have an explicit reviewed classification, valid owned mechanics or an intentional manual rationale, and no executable adversary target

### Requirement: Mastery amplifications resolve through the same aware resolvers
Undaunted SHALL add +3 to the character's damage thresholds and Ascendant SHALL add +4 to the Severe threshold. Fleeting Shadow SHALL add +1 Evasion. Virtuoso SHALL raise each Gifted Performer song to 2 uses per Long Rest while active. Reliable Backup SHALL raise Contacts Everywhere to 3 uses per session while active. Epic Poetry SHALL raise the owner's Rally Die to a d10. Each amplification SHALL carry source provenance, deactivate safely without negative availability, and reuse the resolver that computes its base value.

#### Scenario: Reliable Backup extends a session limit
- **WHEN** a Syndicate Rogue with Reliable Backup active has used Contacts Everywhere twice this session
- **THEN** a third use is accepted, a fourth is rejected until a new session, and removing the card restores the limit of 1 without negative availability

#### Scenario: Epic Poetry changes the Rally Die size
- **WHEN** a Wordsmith Bard with Epic Poetry active invokes their Rally Die
- **THEN** the sourced Feature Roll resolves as `1d10` and reverts to the level-based die size when the card is inactive

### Requirement: Owned Mastery modes never store external identity
Nemesis SHALL spend 2 Hope to enter a player-owned Prioritized mode that clears at the next rest, allows only one activation at a time, and offers a Hope/Fear swap that is applied to a linked attack roll or reported for the player when none is linked. Arcane Charge SHALL enter a player-owned Charged mode when the player invokes it, either as having taken magic damage or by spending 2 Hope, SHALL clear at rest, and SHALL offer a +10 that is applied to a linked damage roll or reported for the player when none is linked, or a guidance instruction for the reaction Difficulty. Vanishing Act SHALL mark 1 Stress to enter the owned Cloaked mode with its exit conditions as confirmed events. Transcendence SHALL consume one use per Long Rest, persist exactly two selected canonical benefit IDs, and project their sourced modifiers until the next rest. No mode SHALL store an adversary, ally, or positional identity.

#### Scenario: Nemesis prioritizes without a target record
- **WHEN** a Vengeance Guardian spends 2 Hope to Prioritize
- **THEN** only the owned mode and cost change, no adversary identity is stored, and a second activation is rejected while the mode is active

#### Scenario: Transcendence projects selected benefits
- **WHEN** a Sorcerer confirms Transcendence and selects two canonical benefits
- **THEN** the selections persist by ID, their sourced modifiers project immediately, and completing the next rest clears the mode and its modifiers

### Requirement: Owner-confirmed Mastery costs are executable
Loyal Protector and Defender SHALL mark 1 Stress after explicit confirmation of their qualifying ally event, with the ally effect as guidance. Apex Predator SHALL spend 1 Hope before the owner's confirmed attack against their Focus, with the GM Fear removal as guidance. Thrive in Chaos SHALL mark 1 Stress after a confirmed successful attack, with the target's extra Hit Point as guidance. All costs SHALL be atomic under global resource bounds.

#### Scenario: Defender marks only owner Stress
- **WHEN** the player confirms Defender after its qualifying ally event with available Stress capacity
- **THEN** exactly 1 owner Stress is marked and the ally effect remains visible guidance without cross-character mutation

### Requirement: Mastery dice manipulation and deferred progression remain manual
Honed Expertise SHALL expose exactly one sourced `1d6` Feature Roll without pending state, success or failure processing, or Hope mutation; on a result of 5 or higher, the player applies the official rule by not spending Hope for that Experience use. Sacred Resonance's matching-dice doubling and Elemental Dominion's Earth die checks SHALL remain visible official text resolved by the player. Brilliant SHALL remain manual because card acquisition is deferred progression work. Have No Fear and Power of the Gods SHALL remain manual because they amplify intentional manual or situational damage text. Camaraderie and Martial Preparation's party grants SHALL remain manual because Tag Team and ally state are table-level, with rationales recorded in the audit table.

#### Scenario: Honed Expertise remains result-neutral
- **WHEN** the Wizard invokes Honed Expertise and completes its `1d6` Feature Roll
- **THEN** the runtime preserves the sourced result without changing Hope, storing a pending check, or applying the result

#### Scenario: Sacred Resonance stays with the player
- **WHEN** a Divine Wielder rolls Spirit Weapon damage with matching dice
- **THEN** the sheet applies no doubling and the official rule remains visible for the player to resolve


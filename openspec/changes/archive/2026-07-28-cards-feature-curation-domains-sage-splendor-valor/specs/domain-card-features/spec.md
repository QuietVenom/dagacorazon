## ADDED Requirements

### Requirement: Sage manifest completely curates its canonical features
The Sage manifest SHALL exactly cover all 21 canonical Sage features. It SHALL represent approved Spellcast, Feature, and Damage Rolls; explicit current-character resources; correctable usages, tokens, counters, and transformation reminders; owned-domain token initialization; and lifecycle changes while leaving tracking facts, natural environments, targets, positions, summoned creatures or structures, allies, adversaries, conditions, GM decisions, external damage, and inferred roll outcomes in official text.

#### Scenario: Fane of The Wilds completes a Long Rest
- **WHEN** the character owns 3 Sage cards in the Loadout and 2 Sage cards in the Vault and completes a Long Rest
- **THEN** Fane of The Wilds sets its correctable Current Tokens to 5 without imposing a maximum, granting a Spellcast bonus, or inferring a critical success

#### Scenario: Corrosive Projectile rolls canonical damage
- **WHEN** Corrosive Projectile is available to a character with Proficiency 4
- **THEN** it presents a sourced `4d6+4` magic Damage Roll and does not replace that Proficiency-derived count with a fixed one

#### Scenario: Conjure Swarm beetles are active
- **WHEN** the player enables the correctable Beetles reminder
- **THEN** Mark 1 Stress and Spend 1 Hope remain separately callable and no incoming damage severity is changed automatically

#### Scenario: Force of Nature is transformed
- **WHEN** the player enables the correctable Transform toggle
- **THEN** the feature exposes Spend 1 Hope and Clear 1 Armor Slot controls while leaving the successful-roll +10, creature defeat, Restrained immunity, and ending under player control

#### Scenario: Tempest presents its three fixed expressions
- **WHEN** the player inspects Tempest
- **THEN** the feature presents one Spellcast Roll and separately labeled `2d20+8`, `3d10+10`, and `5d6+9` magic Damage Rolls without adding Proficiency

#### Scenario: Sage is declared audited
- **WHEN** `sage` is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 21 SRD feature identifiers and every manual feature has a nonempty rationale

### Requirement: Splendor manifest completely curates its canonical features
The Splendor manifest SHALL exactly cover all 21 canonical Splendor features. It SHALL represent approved Spellcast, Feature, and Damage Rolls; current-character resources and recovery; correctable usages, token pools, step dice, charged modes, and persistent reminders; resource-capacity-conditioned Damage Roll Proficiency; and deterministic current-character statistics while leaving targets, allies, corpses, questions, external healing, conditions, severity, GM decisions, and inferred roll outcomes in official text.

#### Scenario: Voice of Reason reaches maximum Stress
- **WHEN** every resolved Stress slot is marked
- **THEN** Voice of Reason contributes +1 Proficiency only to Damage Rolls whose canonical dice count uses Proficiency and does not alter global Proficiency, Feature Rolls, or non-Damage derived values

#### Scenario: Smite is charged
- **WHEN** the player confirms Spend 3 Hope within its available once-per-rest use
- **THEN** the correctable Charged reminder activates while successful attack detection, doubled damage, magic conversion, and later deactivation remain player-controlled

#### Scenario: Life Ward remains a targetless reminder
- **WHEN** the player spends 3 Hope and enables Ward Active
- **THEN** the reminder stores no ally identity, clears on a completed Long Rest or player correction, and does not process a Death Move

#### Scenario: Restoration spends selected tokens
- **WHEN** Restoration has 4 Current Tokens and the player confirms spending 2
- **THEN** Current Tokens becomes 2 without selecting a creature, clearing external resources, or interpreting an ailment

#### Scenario: Stunning Sunlight exposes reaction-dependent damage separately
- **WHEN** the player inspects Stunning Sunlight
- **THEN** it presents one Spellcast Roll, selected Spend N Hope, and separate fixed `3d20+3` and `4d20+5` magic Damage Rolls without making Reaction Rolls or applying Stunned

#### Scenario: Splendor is declared audited
- **WHEN** `splendor` is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 21 SRD feature identifiers and every manual feature has a nonempty rationale

### Requirement: Valor manifest completely curates its canonical features
The Valor manifest SHALL exactly cover all 21 canonical Valor features. It SHALL represent equipment-conditioned statistics, current-character resources and recovery, correctable usages and persistent modes, approved Feature and Damage Rolls, and deterministic trait or threshold modifiers while leaving ordinary Trait and weapon rolls, successful-hit interpretation, allies, adversaries, movement, conditions, incoming severity, and result-driven Vault movement in official text.

#### Scenario: Bare Bones has no Armor equipped
- **WHEN** Bare Bones is active and the character has no equipped Armor
- **THEN** the runtime automatically applies Armor Score `3 + Strength` and the canonical tier thresholds without requiring or persisting a manual unarmored toggle

#### Scenario: Bare Bones loses its condition
- **WHEN** the character equips Armor while Bare Bones is active
- **THEN** all Bare Bones Armor Score and threshold replacements stop immediately

#### Scenario: Full Surge is activated
- **WHEN** the player confirms Full Surge with capacity to mark 3 Stress and an available Long Rest use
- **THEN** exactly 3 Stress is marked, the correctable active toggle is enabled, the use is consumed, and all six character traits receive +2

#### Scenario: Full Surge reaches a Short Rest
- **WHEN** the character completes a Short Rest while Full Surge is active
- **THEN** its active toggle and six trait bonuses clear while its once-per-Long-Rest use remains consumed

#### Scenario: Unbreakable rolls without processing its result
- **WHEN** the player invokes Unbreakable
- **THEN** the feature requests one sourced `1d6` Feature Roll without requiring a recorded final Hit Point, clearing Hit Points, or moving the card to the Vault

#### Scenario: Ground Pound preserves the shared Trait boundary
- **WHEN** the player inspects Ground Pound
- **THEN** the feature presents Spend 2 Hope and a fixed `4d10+8` physical Damage Roll without a Strength Roll or Reaction Roll control

#### Scenario: Valor is declared audited
- **WHEN** `valor` is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 21 SRD feature identifiers and every manual feature has a nonempty rationale

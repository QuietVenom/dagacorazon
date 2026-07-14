## ADDED Requirements

### Requirement: Character Sheet presents audited Sage controls without entity simulation
The Character Sheet SHALL present Sage's approved Spellcast, Feature, and Damage Rolls; explicit Hope, Stress, Hit Point, and Armor Slot operations; correctable usages, tokens, counters, and transformation reminders; and owned-domain-derived state through shared controls. It SHALL NOT create tracked creatures, familiars, steeds, sprites, stalks, barriers, structures, positions, targets, conditions, external damage, or inferred success.

#### Scenario: Player inspects Corrosive Projectile
- **WHEN** current Proficiency is 4
- **THEN** the UI labels its sourced Damage Roll `4d6+4`, offers a bounded selected Stress cost with minimum 2, and creates no Corroded target record

#### Scenario: Player transforms with Force of Nature
- **WHEN** the Transform reminder is enabled
- **THEN** Spend 1 Hope and Clear 1 Armor Slot controls become available while the +10 successful-roll instruction, Restrained immunity, and ending remain complete official guidance

#### Scenario: Player adjusts Fane tokens
- **WHEN** Fane of The Wilds is active after a Long Rest
- **THEN** its unbounded nonnegative Current Tokens expose accessible correction and spend controls without displaying a fabricated maximum

### Requirement: Character Sheet presents audited Splendor controls without cross-character mutation
The Character Sheet SHALL present Splendor's approved Spellcast, Feature, and Damage Rolls; explicit current-character resources and recovery; correctable usages, tokens, step dice, charged modes, and targetless reminders; and deterministic sourced statistics through shared controls. It SHALL NOT select or mutate allies, corpses, external Hit Points or Stress, conditions, incoming severity, GM answers, or roll outcomes.

#### Scenario: Player charges Smite
- **WHEN** Smite is available
- **THEN** the UI presents Spend 3 Hope, a correctable once-per-rest use, and a correctable Charged toggle without claiming that a later weapon attack succeeded or its damage was doubled

#### Scenario: Player maintains Life Ward
- **WHEN** Ward Active is enabled
- **THEN** the UI displays a targetless correctable reminder and complete ending guidance without an ally selector or Death Move mutation

#### Scenario: Voice of Reason is active
- **WHEN** all resolved Stress slots are marked
- **THEN** the derived-effects explanation identifies Voice of Reason's +1 Damage Roll Proficiency and does not display a global Proficiency increase

### Requirement: Character Sheet presents audited Valor controls without duplicate combat rolls
The Character Sheet SHALL present Valor's current-character resources and recovery, correctable usages and modes, equipment-conditioned statistics, and approved Feature and Damage Rolls through generic controls. It SHALL preserve ordinary Trait Rolls and weapon attacks in their shared Character Sheet surfaces and SHALL NOT automate allies, adversaries, movement, conditions, incoming severity, successful-hit interpretation, or result-driven Vault movement.

#### Scenario: Player equips Armor with Bare Bones
- **WHEN** Armor becomes equipped
- **THEN** the Bare Bones derived-stat explanation disappears and the card shows no manual unarmored toggle

#### Scenario: Player activates Full Surge
- **WHEN** Full Surge is confirmed
- **THEN** the UI presents the 3 Stress cost, independently correctable Long Rest use and active toggle, and sourced +2 modifiers for all six traits

#### Scenario: Player corrects Full Surge after a rest
- **WHEN** the active toggle has cleared at the next rest
- **THEN** the six trait modifiers are absent while the use control reflects whether a Long Rest actually refreshed it

#### Scenario: Player rolls Unbreakable
- **WHEN** Unbreakable is active
- **THEN** the UI presents one `1d6` Feature Roll with no final-Hit-Point gate, result-processing control, or automatic Vault action

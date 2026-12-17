## ADDED Requirements

### Requirement: Ancestry attacks are the rolls of their card
Elemental Breath SHALL offer an Attack Roll with Instinct and a Damage Roll of d8 magic damage using Proficiency. Long Tongue SHALL offer an Attack Roll with Finesse, a Damage Roll of d12 physical damage using Proficiency, and a separate control that atomically marks 1 Stress. Neither SHALL declare an attack profile: the range, the element, and what the attack does to its target SHALL remain official text. Giant's Reach SHALL show an equipped weapon whose own range is Melee as Very Close through a declared attack-range rule, with Reach as its provenance. None of these SHALL store targets, apply external damage, force movement, or change an Equipment definition.

#### Scenario: Drakona reviews Elemental Breath
- **WHEN** an active Drakona Ancestry Card is shown
- **THEN** the card offers the breath's Attack Roll with Instinct and its Damage Roll, while element choice, range, and target consequences remain in the official text

#### Scenario: Ribbet uses Long Tongue
- **WHEN** the player confirms Long Tongue's Stress control and can mark 1 Stress
- **THEN** exactly 1 Stress is marked, the Attack Roll and Damage Roll stay available, and nothing the tongue grabs is stored

#### Scenario: Giant equips a Melee weapon
- **WHEN** a Giant has a Melee weapon equipped
- **THEN** its displayed range is Very Close with Reach provenance while the Equipment definition remains unchanged

## REMOVED Requirements

### Requirement: Ancestry attack profiles expose only authoritative player values
**Reason**: Feature attack profiles are removed (owner, 2026-12-17). Elemental Breath and Long Tongue offer their attack and their damage as rolls of the card, and Giant's Reach moves a weapon's range through its own declared rule.
**Migration**: Replaced by "Ancestry attacks are the rolls of their card" in this capability, which keeps the same values and boundaries.

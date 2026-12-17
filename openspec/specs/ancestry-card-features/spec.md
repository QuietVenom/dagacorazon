# Ancestry Card Features

## Purpose

Define the SRD-backed curation, player-owned automation, derived statistics and attacks, lifecycle behavior, and intentional manual boundaries for Ancestry Card features on the Character Sheet.
## Requirements
### Requirement: Every Ancestry feature is explicitly curated from the SRD
The catalog SHALL include exactly the 36 features from the 18 generated Ancestry Cards, preserve each feature's canonical source reference and `top` or `bottom` position, and explicitly classify every feature as `structured`, `partial`, or intentional `manual`. Generation SHALL reject an unaudited feature, a coverage mismatch, an intentional `manual` without a rationale, or an executable mechanic that owns ally, adversary, target, position, condition, or GM state.

#### Scenario: Validate Ancestry feature coverage
- **WHEN** the generated card catalog is checked
- **THEN** all 36 Ancestry features match the SRD-backed audit exactly and every represented mechanic stays within player-owned state

#### Scenario: SRD adds or renames an Ancestry feature
- **WHEN** the canonical Ancestry source no longer matches the explicit audit table
- **THEN** generation fails instead of silently assigning the default `manual` coverage

### Requirement: Deterministic Ancestry statistics project automatically
Shell SHALL add the character's current Proficiency to both damage thresholds, Endurance SHALL add one Hit Point slot, High Stamina SHALL add one Stress slot, and Nimble SHALL add +1 Evasion. Each value SHALL be derived from the active Ancestry definition with source provenance, SHALL recompute when base statistics change, and SHALL NOT be duplicated in persisted character state.

#### Scenario: Galapa Proficiency increases
- **WHEN** a Galapa character's Proficiency increases
- **THEN** Shell increases both resolved thresholds by the new Proficiency value without rewriting the base thresholds

#### Scenario: Human character reloads
- **WHEN** a Human character with High Stamina is saved and reloaded
- **THEN** the additional Stress slot is re-derived from the Ancestry Card and is not stored as a copied modifier

### Requirement: Incoming-damage aids apply only confirmed player costs
Scales SHALL offer a player-confirmed control that marks 1 Stress, Thick Skin SHALL offer a player-confirmed control that marks 2 Stress, and Increased Fortitude SHALL offer a player-confirmed control that spends 3 Hope. The Hit Point reduction, replacement, and physical-damage halving SHALL remain in the complete official text for the player and GM to apply. Each control SHALL use global resource bounds atomically and SHALL never activate solely because damage data exists.

#### Scenario: Goblin-like accidental damage entry does not activate an Ancestry
- **WHEN** qualifying damage is entered but the player does not invoke an Ancestry alternative
- **THEN** no Ancestry Hope, Stress, Hit Point, or card state changes

#### Scenario: Drakona lacks Stress capacity
- **WHEN** the player confirms Scales but cannot mark its required Stress
- **THEN** Stress is unchanged and the sheet claims no Hit Point reduction

#### Scenario: Dwarf confirms Thick Skin
- **WHEN** the player confirms Minor damage and chooses Thick Skin with capacity to mark 2 Stress
- **THEN** exactly 2 Stress is marked and the sheet leaves the replaced Hit Point to the player's ordinary damage marks

### Requirement: Ancestry costs, uses, and modes remain player-controlled
Quick Reactions, Wings, Kick, Charge, Death Connection, Adaptability, Fearless, Feline Instincts, and Tusks SHALL expose only their confirmed player-owned Hope or Stress operation while their contextual dice, movement, external effects, and narrative outcomes remain visible guidance. Luckbender SHALL additionally expose a correctable once-per-session use, Danger Sense SHALL expose a correctable once-per-rest use, and Retract SHALL expose a correctable owned mode with its entry Stress while physical resistance remains official guidance. An action and its usage consumption SHALL remain atomic, and every declared use or mode SHALL have a bounded correction path.

#### Scenario: Goblin uses Danger Sense
- **WHEN** the player confirms Danger Sense with an available use and Stress capacity
- **THEN** exactly 1 Stress and one use are marked while no adversary roll or identity is created

#### Scenario: Goblin corrects an accidental use
- **WHEN** the player accidentally marks Danger Sense used
- **THEN** the active card control allows the use mark to be restored within runtime bounds before any rest occurs

#### Scenario: Galapa retracts
- **WHEN** the player confirms Retract and can mark 1 Stress
- **THEN** the retracted mode becomes active while physical resistance, movement, and disadvantage remain player-managed from the official text

### Requirement: Ancestry roll outcomes never become authoritative events
A completed Hope, Fear, attack, reaction, damage, or feature roll SHALL NOT automatically spend resources, mark usage, enter modes, grant Hope, or execute an Ancestry feature. Halfling Luckbringer SHALL apply the owner's bounded Hope only through explicit session-start lifecycle handling, while the party benefit remains visible guidance. Any optional linked reroll or roll transformation SHALL require explicit player confirmation and SHALL preserve the original result.

#### Scenario: Human fails an Experience roll
- **WHEN** a Human completes a failed roll that used an Experience but does not invoke Adaptability
- **THEN** Stress and all card state remain unchanged

#### Scenario: Session starts for a Halfling
- **WHEN** the player explicitly starts a session with Luckbringer active
- **THEN** the owner's Hope increases within its global bound and no ally record or party resource is created

### Requirement: Contextual Ancestry rules remain intentional manual guidance
Purposeful Design, Efficient, Celestial Trance, Caprine Leap, Unshakable, Fungril Network, Surefooted, Internal Compass, Dread Visage, Retracting Claws, Sturdy, Amphibious, and Natural Climber SHALL preserve their complete official text as intentional `manual` features. The sheet SHALL rely on character creation, downtime choices, generic dice controls, visible resources, and player/GM narration instead of duplicating Experience state, counting downtime moves, enforcing contextual advantage, or mutating external conditions.

#### Scenario: Order-independent generic die use
- **WHEN** a Firbolg uses Unshakable or a Halfling uses Internal Compass
- **THEN** the player can resolve the die with generic dice controls and the Ancestry Card creates no dedicated roller or persistent mark

#### Scenario: Katari scratches an external target
- **WHEN** the player uses Retracting Claws
- **THEN** the official Agility Roll and Vulnerable rule remain visible without creating a target or condition record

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


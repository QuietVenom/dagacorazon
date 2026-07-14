## ADDED Requirements

### Requirement: Character Sheet displays derived Tier
The Character Sheet SHALL derive Tier from the resolved character Level using the canonical SRD bands: Level 1 is Tier 1, Levels 2–4 are Tier 2, Levels 5–7 are Tier 3, and Levels 8–10 are Tier 4. It SHALL display that Tier beside the Level on mobile and desktop without persisting a duplicate Tier value.

#### Scenario: Character reaches Level 5
- **WHEN** the Character Sheet resolves a character at Level 5
- **THEN** the Level badge displays Tier 3 and all Tier-based rules resolve from the same derived value

### Requirement: Character Sheet presents Beastform selection and active projection
The Character Sheet SHALL present only tier-eligible Beastforms, collect required Evolved or Hybrid selections, preview costs and derived statistics, and submit one atomic entry command. While active, it SHALL display the form's trait, Evasion, attack, advantages, features, restrictions, source, and leave action without horizontal scrolling on a narrow viewport.

#### Scenario: Enter Beastform on mobile
- **WHEN** a Druid selects an eligible standard form on a 390 px viewport
- **THEN** the entry cost and resulting statistics are readable, keyboard operable, and applied through one runtime command without horizontal page overflow

### Requirement: Character Sheet distinguishes form attacks and restricted actions
The Character Sheet SHALL present the active Beastform attack as the available derived attack and SHALL visibly disable weapon attacks and Domain spell actions with an accessible reason. Non-spell Domain features and other eligible card actions SHALL remain operable.

#### Scenario: Inspect a restricted Domain spell
- **WHEN** the transformed Druid views a Domain spell action
- **THEN** the action identifies Beastform as the disabled reason and does not appear consumed or applied

### Requirement: Character Sheet renders curated Foundation behavior
The Character Sheet SHALL render declared state, actions, roll handoffs, alternatives, usage, lifecycle, automation badges, manual rationales, and partial external instructions for every Foundation feature using the existing generic card controls whenever possible.

#### Scenario: Inspect Slayer Dice
- **WHEN** a Call of the Slayer Warrior has stored Slayer Dice
- **THEN** the Foundation card displays capacity, stored count, spend controls, session cleanup behavior, and source provenance accessibly

## MODIFIED Requirements

### Requirement: Character Sheet confirms partial external results
The Character Sheet MAY present typed unresolved instructions for allies, GM-owned resources, position, visibility, or other non-adversary table state. It SHALL NOT present an adversary as an executable target or imply that adversary Hit Points, Stress, Difficulty, conditions, position, attacks, or damage were changed. Adversary consequences remain readable in official feature text for the player to report to the GM.

#### Scenario: Make a Scene affects an adversary
- **WHEN** Make a Scene spends its player-owned Hope cost
- **THEN** no adversary result panel or target record is created and the feature text remains available for communication with the GM

# Touched Card Actions

## Purpose

Define typed, atomic execution for the nine official Touched cards and their trigger-derived results.

## Requirements

### Requirement: Touched actions use typed triggering context
The card mechanics contract SHALL represent only the roll, attack, damage, resource, and Fear-gain trigger contexts required by the nine official Touched cards. Trigger-derived numeric values SHALL use validated typed references rather than arbitrary property paths.

#### Scenario: Trigger context does not match
- **WHEN** a Touched action is executed without its required trigger type, timing, target, trait, or successful outcome
- **THEN** the runtime rejects the action without changing the character, cards, or triggering result

#### Scenario: Trigger result is referenced
- **WHEN** an action references the triggering Fear Die, trait value, or pending resource amount
- **THEN** the runtime resolves that value from the validated trigger context

### Requirement: Touched actions execute atomically
The runtime SHALL validate activation, usage, resource capacity, selected alternative, and trigger context before returning any changes. A rejected action SHALL return no partial character, card, usage, or triggering-result mutation.

#### Scenario: A cost cannot be paid
- **WHEN** a Touched action requires more Hope, Stress capacity, or Armor capacity than the character has available
- **THEN** the action fails and none of its costs, effects, or usage counters are applied

### Requirement: Arcana-Touched exchanges Duality Dice
When at least four Arcana Domain Cards count as active in the Loadout, Arcana-Touched SHALL grant its passive Spellcast Roll bonus and SHALL allow the player once per rest to exchange the resolved Hope Die and Fear Die results.

#### Scenario: Exchange Hope and Fear results
- **WHEN** the player activates Arcana-Touched for a resolved Duality Roll and its per-rest use is available
- **THEN** the returned roll result has the Hope Die and Fear Die values exchanged and the use is consumed

### Requirement: Bone-Touched can overturn an incoming attack
When at least four Bone Domain Cards count as active in the Loadout, Bone-Touched SHALL grant its passive Agility bonus and SHALL allow the player once per rest to spend 3 Hope after confirming that an attack succeeded against them. The Character Sheet SHALL consume only the player's Hope and usage; it SHALL NOT mutate or return a replacement for the GM-owned attack result.

#### Scenario: Declare that a successful attack fails
- **WHEN** an incoming attack against the character succeeded, the character has at least 3 Hope, and the use is available
- **THEN** the runtime spends 3 Hope, consumes the use, and leaves the attack result unchanged for the player to report to the GM

### Requirement: Sage-Touched doubles the selected roll trait
When at least four Sage Domain Cards count as active in the Loadout, Sage-Touched SHALL preserve its Natural Environment Spellcast Roll bonus and SHALL allow the player once per rest, before rolling, to double either Agility or Instinct for a roll using that trait.

#### Scenario: Double Agility before an Agility roll
- **WHEN** the player selects Agility before an unresolved Agility roll and the use is available
- **THEN** the runtime adds the character's resolved Agility value to that triggering roll and consumes the use

#### Scenario: Selected trait differs from the roll
- **WHEN** the player selects Agility for a roll that does not use Agility
- **THEN** the runtime rejects the action without consuming its use

### Requirement: Valor-Touched clears a marked Armor Slot
When at least four Valor Domain Cards count as active in the Loadout, Valor-Touched SHALL grant its passive Armor Score bonus and SHALL clear one marked Armor Slot whenever the character marks one or more Hit Points without marking an Armor Slot.

#### Scenario: Hit Points are marked without Armor
- **WHEN** a completed damage result marks at least one Hit Point and marks no Armor Slot
- **THEN** the runtime clears one marked Armor Slot, clamped at zero

### Requirement: Splendor-Touched substitutes incoming Hit Point marks
When at least four Splendor Domain Cards count as active in the Loadout, Splendor-Touched SHALL grant its passive Severe Threshold bonus and SHALL allow the player once per Long Rest to replace pending Hit Point marks from incoming damage with either the same amount of marked Stress or spent Hope.

#### Scenario: Replace Hit Points with Stress
- **WHEN** incoming damage would mark Hit Points, the player selects Stress, sufficient Stress capacity exists, and the use is available
- **THEN** no Hit Points are marked, the same amount of Stress is marked, and the use is consumed

#### Scenario: Replace Hit Points with Hope
- **WHEN** incoming damage would mark Hit Points, the player selects Hope, sufficient Hope exists, and the use is available
- **THEN** no Hit Points are marked, the same amount of Hope is spent, and the use is consumed

### Requirement: Midnight-Touched handles Fear and Fear Die damage
When at least four Midnight Domain Cards count as active in the Loadout, Midnight-Touched SHALL allow the player once per rest at 0 Hope to replace a pending GM Fear gain with gaining 1 Hope, and SHALL allow the player after a successful attack to mark 1 Stress and add that attack's Fear Die result to its damage roll.

#### Scenario: Replace GM Fear with Hope
- **WHEN** the character has 0 Hope, the GM would gain Fear, and the per-rest use is available
- **THEN** the runtime cancels that Fear gain, grants the character 1 Hope, and consumes the use

#### Scenario: Add Fear Die to damage
- **WHEN** the character makes a successful attack with a recorded Fear Die and has Stress capacity
- **THEN** the runtime marks 1 Stress and returns a damage modifier equal to the recorded Fear Die result

### Requirement: Grace-Touched substitutes only self-owned resources
When at least four Grace Domain Cards count as active in the Loadout, Grace-Touched SHALL allow the character to mark one Armor Slot instead of marking one Stress. Its official target-facing Hit Point-to-Stress substitution SHALL remain visible guidance and SHALL NOT create a target-resource mutation because the Character Sheet owns neither another player nor an adversary.

#### Scenario: Replace self Stress with an Armor Slot
- **WHEN** the character would mark 1 Stress and has an unmarked Armor Slot
- **THEN** the runtime cancels the Stress mark and marks 1 Armor Slot

#### Scenario: Grace affects an external target
- **WHEN** the player invokes the official rule that would replace a target's Hit Point mark with Stress
- **THEN** the Character Sheet applies no target mutation and the player reports the intended substitution to the GM

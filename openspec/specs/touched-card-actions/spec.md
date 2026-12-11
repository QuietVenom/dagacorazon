# Touched Card Actions

## Purpose

Define typed, atomic execution for the nine official Touched cards and their trigger-derived results.
## Requirements
### Requirement: Touched actions use typed triggering context
The card mechanics contract SHALL represent the roll, attack, damage, resource, and Fear-gain triggers of the nine official Touched cards as typed declarations that describe when each rule applies. A Touched action SHALL NOT be rejected for a missing or different trigger context. Splendor-Touched's substitution, whose effect depends on the Hit Points about to be marked, SHALL be an editable once-per-Long-Rest use mark that the player applies by hand; the Sheet SHALL NOT ask for or apply that amount. Sage-Touched's doubled trait SHALL be a once-per-rest use that prepares a Duality Roll at double the Agility or Instinct the player picks and opens the shared dice interface with it. Numeric values that remain in the contract SHALL use validated typed references rather than arbitrary property paths.

#### Scenario: No trigger context is supplied
- **WHEN** a Touched action is executed with its Loadout requirement met and no trigger context
- **THEN** the runtime applies its player-owned cost, use, and effect

#### Scenario: The Loadout requirement is not met
- **WHEN** a Touched action is executed with fewer than four cards of its Domain in the Loadout
- **THEN** the runtime rejects the action without changing the character or cards

#### Scenario: Splendor-Touched's substitution
- **WHEN** the player confirms Splendor-Touched's substitution
- **THEN** only the use is marked and the player marks the Stress or spends the Hope by hand

#### Scenario: Sage-Touched's doubled trait
- **WHEN** the player picks Agility or Instinct on Sage-Touched and confirms
- **THEN** the use is marked and the dice interface opens with a Duality Roll prepared at double that trait

### Requirement: Touched actions execute atomically
The runtime SHALL validate activation on Sheet-owned state, usage, resource capacity, the selected alternative, and entered values before returning any changes. It SHALL NOT validate a trigger context. A rejected action SHALL return no partial character, card, usage, or roll mutation.

#### Scenario: A cost cannot be paid
- **WHEN** a Touched action requires more Hope, Stress capacity, or Armor capacity than the character has available
- **THEN** the action fails and none of its costs, effects, or usage counters are applied

### Requirement: Arcana-Touched exchanges Duality Dice
When at least four Arcana Domain Cards count as active in the Loadout, Arcana-Touched SHALL grant its passive Spellcast Roll bonus and SHALL allow the player once per rest to exchange the resolved Hope Die and Fear Die results.

#### Scenario: Exchange Hope and Fear results
- **WHEN** the player activates Arcana-Touched with a Duality Roll made in the app linked and its per-rest use available
- **THEN** the returned roll result has the Hope Die and Fear Die values exchanged and the use is consumed

#### Scenario: Exchange with physical dice
- **WHEN** the player activates Arcana-Touched with no linked roll and its per-rest use available
- **THEN** the use is consumed and the exchange is reported for the player to apply

### Requirement: Bone-Touched can overturn an incoming attack
When at least four Bone Domain Cards count as active in the Loadout, Bone-Touched SHALL grant its passive Agility bonus and SHALL allow the player once per rest to spend 3 Hope by invoking its action, without the Sheet asking whether an attack succeeded. The Character Sheet SHALL consume only the player's Hope and usage; it SHALL NOT mutate or return a replacement for the GM-owned attack result.

#### Scenario: Declare that a successful attack fails
- **WHEN** the player invokes the action with at least 3 Hope and the use available, and no attack is recorded in the app
- **THEN** the runtime spends 3 Hope, consumes the use, and leaves the attack result unchanged for the player to report to the GM

### Requirement: Sage-Touched doubles the selected roll trait
When at least four Sage Domain Cards count as active in the Loadout, Sage-Touched SHALL add its Spellcast Roll bonus while the player has its Natural Environment toggle on, and SHALL allow the player once per rest to pick Agility or Instinct on the card and open the shared dice interface with a Duality Roll prepared at double the resolved value of that trait, sourced to Sage-Touched. Confirming SHALL consume the use, which is an editable mark that refreshes on either rest. The Sheet SHALL NOT require a roll in progress and SHALL NOT interpret the result.

#### Scenario: Double Agility
- **WHEN** the player picks Agility with the use available and resolved Agility is +2
- **THEN** the dice interface opens with a Duality Roll prepared at +4 and the use is consumed

#### Scenario: Double Instinct
- **WHEN** the player picks Instinct with the use available
- **THEN** the prepared roll uses double the resolved Instinct

#### Scenario: The use is spent
- **WHEN** the use is marked
- **THEN** the action is unavailable with the spent use as its reason, and the player can clear the mark

#### Scenario: Natural Environment
- **WHEN** the player turns the Natural Environment toggle on
- **THEN** Spellcast Rolls gain +2 until the player turns it off

### Requirement: Valor-Touched clears a marked Armor Slot
When at least four Valor Domain Cards count as active in the Loadout, Valor-Touched SHALL grant its passive Armor Score bonus and SHALL let the player clear one marked Armor Slot by invoking its action, which the rule allows when the character marks one or more Hit Points without marking an Armor Slot; the Sheet SHALL NOT ask for the marks taken and SHALL NOT clear the slot by itself.

#### Scenario: Hit Points are marked without Armor
- **WHEN** the player invokes the action with a marked Armor Slot and no damage recorded in the app
- **THEN** the runtime clears one marked Armor Slot, clamped at zero

### Requirement: Splendor-Touched substitutes incoming Hit Point marks
When at least four Splendor Domain Cards count as active in the Loadout, Splendor-Touched SHALL grant its passive Severe Threshold bonus and SHALL offer its once-per-Long-Rest substitution as an editable use mark. Confirming the action SHALL consume the use and SHALL change no Hit Point, Stress, or Hope: the player marks that much Stress or spends that much Hope with the Sheet's own controls. The Sheet SHALL NOT ask for the damage amount.

#### Scenario: Use the substitution
- **WHEN** the player confirms the substitution with the use available and no damage recorded in the app
- **THEN** the use is consumed and Hit Points, Stress, and Hope are unchanged

#### Scenario: The use refreshes on a Long Rest only
- **WHEN** a Short Rest is completed with the use marked
- **THEN** the use stays marked, and a Long Rest clears it

#### Scenario: The Severe threshold bonus
- **WHEN** four Splendor cards are in the Loadout
- **THEN** the Severe threshold is 3 higher without any action

### Requirement: Midnight-Touched handles Fear and Fear Die damage
When at least four Midnight Domain Cards count as active in the Loadout, Midnight-Touched SHALL offer, once per rest and only while the character has 0 Hope, a player-confirmed action that gains 1 Hope and consumes the use. The use SHALL be an editable mark that refreshes on either rest. The Character Sheet SHALL NOT record, cancel, or change the GM's Fear: whether that Fear gain is replaced is resolved by the GM. Midnight-Touched SHALL also offer a player-confirmed action that marks 1 Stress for its Fear Die damage benefit; adding the Fear Die result to the damage roll SHALL remain visible official text that the player applies.

#### Scenario: Gain Hope instead of the GM's Fear
- **WHEN** the character has 0 Hope, the per-rest use is available, and the player confirms the action
- **THEN** the character gains 1 Hope, the use is consumed, and no GM resource is stored or changed

#### Scenario: The character still has Hope
- **WHEN** the character has 1 or more Hope and the player tries the action
- **THEN** the action is unavailable and nothing changes

#### Scenario: The use returns on a rest
- **WHEN** a Short Rest or a Long Rest completes after the use was consumed
- **THEN** the use is available again

#### Scenario: Mark Stress for the Fear Die
- **WHEN** the player confirms the Stress action after a successful attack and has Stress capacity
- **THEN** 1 Stress is marked and the player adds the Fear Die result to the damage roll themselves

### Requirement: Grace-Touched substitutes only self-owned resources
When at least four Grace Domain Cards count as active in the Loadout, Grace-Touched SHALL allow the character to mark one Armor Slot instead of marking one Stress. Its official target-facing Hit Point-to-Stress substitution SHALL remain visible guidance and SHALL NOT create a target-resource mutation because the Character Sheet owns neither another player nor an adversary.

#### Scenario: Replace self Stress with an Armor Slot
- **WHEN** the character would mark 1 Stress and has an unmarked Armor Slot
- **THEN** the runtime cancels the Stress mark and marks 1 Armor Slot

#### Scenario: Grace affects an external target
- **WHEN** the player invokes the official rule that would replace a target's Hit Point mark with Stress
- **THEN** the Character Sheet applies no target mutation and the player reports the intended substitution to the GM


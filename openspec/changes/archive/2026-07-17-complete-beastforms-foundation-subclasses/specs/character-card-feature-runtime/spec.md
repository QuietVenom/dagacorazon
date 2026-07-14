## MODIFIED Requirements

### Requirement: Runtime returns typed partial external instructions
When a feature affects an ally, GM-owned resource, position, visibility, or other non-adversary state not owned by the Character Sheet, the runtime MAY return a typed unresolved instruction and SHALL NOT persist that consequence as applied. Adversary effects SHALL NOT produce an executable target or instruction; their official rules text remains the sole Character Sheet representation and the GM resolves the consequence externally.

#### Scenario: Bard distracts an adversary
- **WHEN** Make a Scene successfully spends its Hope cost
- **THEN** the Character Sheet records only the player's Hope spend and leaves the temporary adversary Difficulty consequence in the visible official rules text

### Requirement: Runtime manages declared advanced card state
The card runtime SHALL support typed operations required by curated features to set, clear, increment, decrement, spend, roll, and store declared counters, tokens, stored results, dice pools, step dice, toggles, modes, selected values, usages, and validated canonical auxiliary-definition selections. Operations SHALL address a card instance and declared state key rather than an arbitrary object path, and auxiliary selections SHALL resolve against their catalog before mutation.

#### Scenario: Prayer Dice are generated
- **WHEN** a session-start operation rolls the declared Prayer Dice pool
- **THEN** each result is stored on the Seraph card instance under its declared state key

#### Scenario: Undeclared state is targeted
- **WHEN** a command targets a state key or operation not declared by the feature definition
- **THEN** the runtime rejects the command without modifying the card instance

#### Scenario: Unknown Beastform is selected
- **WHEN** a command stores a Beastform ID absent from the auxiliary catalog
- **THEN** the runtime rejects the command without spending resources or changing active state

## ADDED Requirements

### Requirement: Runtime derives alternate attacks and access restrictions
The card runtime SHALL derive sourced alternate attack profiles and access restrictions from active curated features. It SHALL preserve Equipment definitions, reject restricted actions before consuming costs or uses, and remove derived profiles and restrictions when their source state clears.

#### Scenario: Beastform replaces available attack controls
- **WHEN** a Druid has an active Beastform
- **THEN** the runtime exposes the form attack, blocks weapon and Domain spell actions, and leaves unrelated card features available

### Requirement: Runtime processes qualifying character-owned events
The character-state boundary SHALL pass supported resolved roll, damage, resource, rest, scene, and session events through pure card runtime processing so declared automatic expirations and reactions apply exactly once after their qualifying event. Rejected or unrelated events SHALL preserve current card state.

#### Scenario: Severe damage ends a declared mode
- **WHEN** completed incoming damage is Severe and an active feature declares that expiration
- **THEN** the damage remains applied and the matching sourced mode clears exactly once afterward

### Requirement: Dice results require explicit feature confirmation
The runtime SHALL treat dice results as non-authoritative input. A completed roll with Hope, Fear, or any qualifying value SHALL NOT by itself gain or spend resources, activate a feature, or mutate card state. A player or GM SHALL explicitly invoke the applicable action, and the runtime SHALL validate its supplied trigger context before applying player-owned effects.

#### Scenario: Accidental roll with Fear
- **WHEN** a player completes a roll with Fear but does not invoke any card action
- **THEN** Hope, Stress, card state, and feature usages remain unchanged

### Requirement: Player resource operations use global bounds
Every card and Beastform action SHALL use the same atomic resource rules. Spending Hope with insufficient Hope or marking Stress, Hit Points, or Armor Slots beyond resolved capacity SHALL fail without applying any other action step. Resource gains and clears SHALL clamp to their resolved maximum or zero.

#### Scenario: Stress is already full
- **WHEN** a confirmed feature attempts to mark Stress while all resolved Stress slots are marked
- **THEN** no additional Stress or companion action effect is applied

### Requirement: Character Sheet never owns adversary state
The Character Sheet card runtime SHALL NOT model an adversary target or store or mutate adversary Hit Points, Stress, Difficulty, conditions, position, attacks, or damage resolution. Official rules that affect an adversary SHALL remain visible guidance. A confirmed action MAY apply only its player-owned cost or state; the player reports the declared result and the GM determines the external consequence.

#### Scenario: Player damages a Goblin
- **WHEN** the player reports a successful attack and damage total against a Goblin
- **THEN** the Character Sheet preserves the player's roll and resources without creating or mutating a Goblin record, and the GM resolves the consequence outside the sheet

#### Scenario: Card forces an adversary consequence
- **WHEN** official card text says an adversary marks a Hit Point, gains Stress, changes condition, moves, rerolls, or takes damage
- **THEN** the rule remains readable but the card contract exposes no executable adversary target or mutation

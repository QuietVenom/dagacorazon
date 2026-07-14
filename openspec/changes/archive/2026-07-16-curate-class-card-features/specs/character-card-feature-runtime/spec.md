## ADDED Requirements

### Requirement: Runtime executes declared card operations atomically
The card runtime SHALL validate activation, resources, usage, declared state, selections, trigger context, and referenced roll results before applying a feature command. A rejected command SHALL NOT return partial character, card-state, usage, roll, or lifecycle mutations.

#### Scenario: State operation cannot be completed
- **WHEN** a feature command attempts to spend more stored dice or resources than the character owns
- **THEN** the runtime rejects the command and preserves all pre-command state

### Requirement: Runtime manages declared advanced card state
The card runtime SHALL support typed operations required by curated features to set, clear, increment, decrement, spend, roll, and store declared counters, tokens, stored results, dice pools, step dice, toggles, modes, selected values, and usages. Operations SHALL address a card instance and declared state key rather than an arbitrary object path.

#### Scenario: Prayer Dice are generated
- **WHEN** a session-start operation rolls the declared Prayer Dice pool
- **THEN** each result is stored on the Seraph card instance under its declared state key

#### Scenario: Undeclared state is targeted
- **WHEN** a command targets a state key or operation not declared by the feature definition
- **THEN** the runtime rejects the command without modifying the card instance

### Requirement: Card actions exchange typed roll requests and results
A card feature SHALL be able to request a supported roll and SHALL reference completed roll results by immutable ID. The runtime SHALL validate the result's character, source, roll kind, dice, timing, and outcome before consuming or transforming it.

#### Scenario: Feature requests a Spellcast Roll
- **WHEN** Minor Illusion is activated
- **THEN** the runtime returns a Spellcast Roll request with its source feature and Difficulty 10

#### Scenario: Damage reroll uses an unrelated result
- **WHEN** Volatile Magic references a roll result that is not the character's qualifying magic attack damage roll
- **THEN** the runtime rejects the action without spending Hope or replacing dice

### Requirement: Roll transformations preserve provenance
Rerolls, added dice, selected-die replacements, and result bonuses SHALL return a new resolved roll result that references the prior result and the source card feature. A transformation that is consumable SHALL NOT be applied to the same triggering opportunity more than once.

#### Scenario: Damage dice are rerolled
- **WHEN** a valid Volatile Magic command selects damage dice from a qualifying result
- **THEN** the runtime returns a new damage result with the selected dice rerolled and identifies Volatile Magic as its source

### Requirement: Runtime applies explicit lifecycle transitions
The runtime SHALL apply declared state resets and expirations for session start, session end, scene end, Short Rest completion, Long Rest completion, next rest, and supported next-event triggers. A lifecycle event SHALL only affect matching card instance state and sourced modifiers.

#### Scenario: Session ends with unspent Rally Dice
- **WHEN** the session-end lifecycle event is applied
- **THEN** all unspent Rally Dice on the Bard card instance are cleared

#### Scenario: Scene ends while Unstoppable
- **WHEN** the scene-end lifecycle event is applied while Unstoppable is active
- **THEN** its mode and step die are cleared without changing unrelated card state

### Requirement: Runtime returns typed partial external instructions
When a feature affects an ally, adversary, GM-owned result, position, visibility, or other state not owned by the character sheet, the runtime SHALL return a typed external instruction and SHALL NOT claim or persist that consequence as applied.

#### Scenario: Bard distracts an adversary
- **WHEN** Make a Scene successfully spends its Hope cost
- **THEN** the runtime returns an instruction to apply the temporary Difficulty penalty to the selected external target

### Requirement: Derived effects include source provenance
Every modifier, action result, stored die, and external instruction produced by a card feature SHALL identify its card definition and feature. Temporary modifiers SHALL also identify their expiration or triggering condition.

#### Scenario: Warrior attack bonus is displayed
- **WHEN** No Mercy is active until the next rest
- **THEN** the resolved attack modifier identifies the Warrior card, No Mercy feature, value, and expiration

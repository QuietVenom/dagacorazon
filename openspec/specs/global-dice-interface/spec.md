# Global Dice Interface

## Purpose

Define the globally available dice shell, immutable manual and sourced roll
attempts, on-demand visual physics, reduced-motion fallback, and the boundary
that keeps completed results non-authoritative.

## Requirements

### Requirement: Global dice shell excludes visual physics from initial routes
The application SHALL keep the floating Dice Roller available from the root layout while its initial Client Component graph excludes Three.js, Cannon, visual-die construction, and physics-scene orchestration. The visual implementation SHALL be requested only after a non-reduced-motion visual throw is invoked; loading a route or opening the panel SHALL NOT request it.

#### Scenario: Route loads without rolling
- **WHEN** any application route completes its initial client load and the player has not requested a visual throw
- **THEN** the Dice Roller control is available and no initial route chunk contains or loads Three.js, Cannon, the visual-die implementation, or the physics overlay

#### Scenario: Player opens the panel
- **WHEN** the player opens the globally available Dice Roller without invoking a throw
- **THEN** the panel becomes operable without loading the visual physics module

#### Scenario: Player requests the first visual throw
- **WHEN** a player who does not prefer reduced motion invokes a valid roll
- **THEN** the application loads the isolated visual module on demand and keeps it reusable for subsequent throws

### Requirement: Roll planning preserves supported dice behavior and visual limits
The dice interface SHALL plan manual mixed pools, Duality, normalized damage expressions, and typed sourced requests through one pure boundary. A plan SHALL preserve ordered dice, tones, modifiers, and display purpose; SHALL expose no more than 12 visual dice; and SHALL resolve every additional die exactly once outside the visual simulation.

#### Scenario: Mixed pool exceeds the visual cap
- **WHEN** the player invokes a mixed pool containing 15 supported dice
- **THEN** the plan supplies the first 12 ordered dice to the visual throw, records exactly 3 stable nonvisual values, and includes all 15 values once in the final result

#### Scenario: Duality is planned
- **WHEN** the player invokes a Duality Roll
- **THEN** the plan preserves one Hope d12 followed by one Fear d12 and the completed result reports their individual values and Duality outcome

#### Scenario: Damage expression is planned
- **WHEN** a rollable table control requests a valid normalized damage expression
- **THEN** the plan preserves its dice count, sides, modifier, damage presentation, and final total without creating card provenance

### Requirement: Roll attempts are immutable and stale-safe
Every invoked roll SHALL create an immutable uniquely identified attempt. A visual result SHALL complete only the matching active attempt and SHALL be accepted at most once. Values, extras, purpose, and optional source captured by that attempt SHALL NOT change when another draft or request reaches the panel.

#### Scenario: Old overlay reports after replacement
- **WHEN** a visual callback reports values for an attempt that is no longer active
- **THEN** the controller ignores the callback and publishes no result for the current or stale attempt

#### Scenario: Overlay reports twice
- **WHEN** the visual implementation reports the same active attempt more than once
- **THEN** exactly the first valid result completes and later callbacks publish nothing

#### Scenario: New request arrives while dice settle
- **WHEN** a new manual, damage, or sourced request reaches the panel while another identified attempt is in flight
- **THEN** the active attempt retains its captured plan and provenance while the incoming request cannot overwrite its completion data

### Requirement: Sourced requests retain identity until changed
A typed sourced roll request SHALL preserve its request ID, character ID, roll type, ordered dice and tones, modifier, Difficulty, summary, damage type, and runtime source through planning and completion. Invoking an unchanged sourced draft SHALL publish exactly one immutable completed result with that provenance. Editing its dice, modifier, or roll purpose SHALL convert the draft to a manual roll and SHALL remove its source association before invocation.

#### Scenario: Sourced Spellcast completes unchanged
- **WHEN** an unchanged sourced Spellcast request with Hope and Fear dice completes
- **THEN** the published result preserves the original character, roll type, ordered tones, modifier, Difficulty outcome, and complete card source

#### Scenario: Player edits a sourced pool
- **WHEN** the player adds or removes a die or changes the modifier of a sourced request
- **THEN** the source badge and request association are removed immediately and the edited roll can complete only as a manual result

#### Scenario: Player chooses another roll purpose
- **WHEN** the player invokes generic Duality or clears and rebuilds the pool while a sourced draft is displayed
- **THEN** the original sourced request is detached and no result from the replacement roll is published under the old card source

### Requirement: Reduced motion and visual failure preserve functional rolling
The dice interface SHALL resolve a valid roll without loading or running the visual physics module when the player prefers reduced motion. If the on-demand module cannot load or initialize, the interface SHALL complete the same immutable attempt through the nonvisual random path, SHALL preserve any valid source, and SHALL present a recoverable localized notice.

#### Scenario: Reduced motion is enabled
- **WHEN** a player whose system prefers reduced motion invokes a valid sourced or manual roll
- **THEN** the interface completes it through the nonvisual path and does not request Three.js, Cannon, or the visual implementation

#### Scenario: Visual module fails to load
- **WHEN** a valid visual attempt cannot load or initialize the physics module
- **THEN** the same attempt completes once through the nonvisual path, retains its exact source when applicable, and reports the fallback without losing the result

### Requirement: Completed rolls remain non-authoritative
Completing a manual, damage, Duality, or sourced roll SHALL update only dice-result presentation and, for an unchanged sourced request, publish the existing immutable result event. A roll result by itself SHALL NOT spend or gain Hope, mark or clear Stress, Hit Points, or Armor Slots, consume or restore a use, activate a feature, apply damage, choose a target, or infer a narrative consequence.

#### Scenario: Accidental roll resolves with Fear
- **WHEN** a player completes a Duality or sourced roll with Fear and invokes no separate feature action
- **THEN** the result remains visible evidence and no character, card, companion, target, or resource state changes

### Requirement: Dice controls expose loading and recovery accessibly
The global Dice Roller SHALL remain keyboard operable and SHALL expose accessible names, visible focus, an announced busy state while the first visual module loads or a throw is active, and a localized recoverable fallback notice. Duplicate invocation controls SHALL be unavailable while they could create an ambiguous active attempt, without preventing a later reroll or manual draft correction.

#### Scenario: First visual module is loading
- **WHEN** a keyboard user invokes the first visual throw and its module has not finished loading
- **THEN** the interface announces the busy state, prevents an ambiguous duplicate submission, and retains focus and the planned attempt until completion or fallback

#### Scenario: Player rolls again after completion
- **WHEN** the prior attempt has completed and its visual lifecycle has closed
- **THEN** roll controls are operable again and the player may correct the pool or invoke another roll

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

### Requirement: A Duality Roll offers advantage and disadvantage
The dice interface SHALL offer one control with three positions (none, advantage, disadvantage) for the Duality Roll being prepared, for the Duality Roll its own button makes, and for two d12 the player puts in the pool by hand, which SHALL be rolled as a Duality Roll. It SHALL NOT offer the control while a damage or feature roll is prepared or while the pool holds any other dice. The control SHALL return to none after each roll. The player SHALL be able to change it at any time before rolling, whatever prepared the roll. With advantage the roll SHALL include one d6 added to the total; with disadvantage, one d6 subtracted from it. The roll SHALL never include more than one such die.

#### Scenario: Player sets advantage by hand
- **WHEN** the player prepares an Agility roll and sets the control to advantage
- **THEN** the roll is the two Duality Dice and one d6, and the total is the Duality Dice plus the modifier plus the d6

#### Scenario: Player sets disadvantage by hand
- **WHEN** the player sets the control to disadvantage and the d6 shows 4
- **THEN** the total is 4 lower than the Duality Dice plus the modifier

#### Scenario: A damage roll is prepared
- **WHEN** the roll being prepared is a Damage Roll or a Feature Roll
- **THEN** the control is not shown

#### Scenario: The prepared dice are edited
- **WHEN** the player removes a Duality Die from a prepared roll that had advantage
- **THEN** the roll becomes manual and the control returns to none

#### Scenario: The same roll is made again
- **WHEN** a prepared Duality Roll has been made and its two d12 are still in the pool
- **THEN** the control is offered, and rolling with advantage adds the d6 and reads Hope and Fear

#### Scenario: Other dice by hand
- **WHEN** the player adds a d8 to the pool
- **THEN** the control is not offered and returns to none

#### Scenario: The roll is made
- **WHEN** a roll with disadvantage is made
- **THEN** the control is on none for the next roll

### Requirement: The advantage die never decides Hope, Fear, or a critical
The d6 of advantage or disadvantage SHALL be told apart from the Duality Dice in the throw and in the result. Hope, Fear, and a critical success SHALL be read from the two Duality Dice alone. The result SHALL show the die, its value, and whether it was added or subtracted.

#### Scenario: Result with advantage
- **WHEN** a roll with advantage shows Hope 8, Fear 5, and 3 on the d6 with a modifier of +2
- **THEN** the result is 18 with Hope and its breakdown names the d6 as added

#### Scenario: Matching Duality Dice with disadvantage
- **WHEN** both Duality Dice show 7 on a roll with disadvantage
- **THEN** the roll is a critical success

### Requirement: A prepared roll names what gave it advantage or disadvantage
A roll request SHALL be able to carry named sources of advantage and of disadvantage. The control SHALL arrive on their sum: each advantage cancels one disadvantage, more advantages than disadvantages is advantage, fewer is disadvantage, and an equal number is none. The interface SHALL name each source under the control. A position the player sets SHALL replace the sum for that roll and SHALL keep the sources listed.

#### Scenario: One source of each
- **WHEN** a roll arrives with one source of advantage and one of disadvantage
- **THEN** the control is on none, both sources are named, and no d6 is rolled

#### Scenario: Player overrides a prepared disadvantage
- **WHEN** a roll arrives with disadvantage and the player sets the control to none
- **THEN** the roll has no d6 and the source stays named

#### Scenario: Reduced motion
- **WHEN** a roll with advantage is made with reduced motion or after the visual throw fails
- **THEN** the d6 is rolled and counted as in the visual throw


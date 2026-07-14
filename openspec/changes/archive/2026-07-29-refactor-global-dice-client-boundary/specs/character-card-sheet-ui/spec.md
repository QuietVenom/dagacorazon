## MODIFIED Requirements

### Requirement: Character Sheet coordinates card actions with dice rolls
The Character Sheet SHALL submit typed roll requests from card features to the existing dice interface and SHALL return immutable completed results to the runtime without requiring the player to re-enter die values. An unchanged sourced request SHALL preserve its request ID, character, roll type, ordered dice and tones, modifier, Difficulty, summary, damage type, and complete feature source through completion. If the player edits its dice, modifier, or roll purpose, the UI SHALL visibly detach the old source and SHALL treat the replacement as a manual roll rather than returning it to the feature. The sheet SHALL distinguish an unresolved sourced request, an in-flight identified attempt, a completed result, and an available post-roll action; completing a roll SHALL NOT invoke that post-roll action or mutate authoritative game state by itself.

#### Scenario: Resolve Minor Illusion from its feature
- **WHEN** the player activates Minor Illusion and completes its unchanged requested Spellcast Roll
- **THEN** exactly one immutable result is returned to that character and feature with its ordered Hope/Fear dice, source, modifier, and Difficulty intact

#### Scenario: Player replaces Minor Illusion dice
- **WHEN** the player changes the dice or modifier after Minor Illusion's sourced request reaches the dice interface
- **THEN** the UI removes the Minor Illusion source association before rolling and returns no completed result from the replacement roll to that feature

#### Scenario: Completed roll awaits player action
- **WHEN** a sourced roll completes with a value that could qualify for another card operation
- **THEN** the Character Sheet presents the immutable result as available context and changes no resource, usage, card state, target, or narrative outcome until the player explicitly invokes the applicable action

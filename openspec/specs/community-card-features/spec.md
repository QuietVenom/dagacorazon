# Community Card Features

## Purpose

Define the SRD-backed curation, editable player-owned trackers and uses, generic-dice boundary, lifecycle behavior, and persistence rules for Community Card features on the Character Sheet.

## Requirements

### Requirement: Every Community feature is explicitly curated from the SRD
The catalog SHALL include exactly the nine features from the nine generated Community Cards, preserve each canonical source reference, and explicitly classify every feature as `partial` or intentional `manual` under the tabletop-aid automation boundary. Generation SHALL reject an unaudited feature, a coverage mismatch, an intentional `manual` without a rationale, or executable ally, adversary, position, inventory-item, condition, or GM state.

#### Scenario: Validate Community feature coverage
- **WHEN** the generated card catalog is checked
- **THEN** all nine Community features match the SRD-backed audit exactly and every represented state belongs to the current player

### Requirement: Know the Tide is an editable Level-bounded tracker
Know the Tide SHALL expose player-correctable token state with a minimum of zero, a maximum equal to the character's resolved Level, explicit increment and decrement or spend operations, and session-end cleanup. A roll with Fear SHALL NOT add a token automatically, and spending tokens SHALL NOT automatically alter or resolve an action roll.

#### Scenario: Seaborne records a Fear token
- **WHEN** a Level 4 Seaborne player confirms that they earned a Know the Tide token
- **THEN** the player can increment the tracker up to four tokens without linking or rewriting the Fear roll

#### Scenario: Seaborne spends tokens
- **WHEN** the player spends two stored Know the Tide tokens before an action roll
- **THEN** exactly two tokens are removed and the official text remains visible for the player to apply the +2 bonus

#### Scenario: Fear roll is exploratory
- **WHEN** a Seaborne character completes a roll with Fear but does not adjust Know the Tide
- **THEN** the token count and all other card state remain unchanged

#### Scenario: Session ends with tokens
- **WHEN** the player explicitly ends the session with unspent Know the Tide tokens
- **THEN** all tokens clear without modifying Hope, Fear, or any roll result

### Requirement: Community limited uses are editable marks with canonical refresh windows
Dedicated SHALL expose a player-correctable once-per-rest use refreshed by either a completed Short Rest or Long Rest. Nomadic Pack SHALL expose a player-correctable once-per-session use and SHALL spend exactly 1 Hope when the player confirms activation; its use SHALL refresh only through explicit session-start lifecycle handling. Action consumption and resource costs SHALL be atomic, and neither feature SHALL remain locked solely because of an accidental click.

#### Scenario: Orderborne uses Dedicated
- **WHEN** the player marks Dedicated used after describing a principle
- **THEN** one use is recorded while the d20 Hope Die is assembled with generic dice controls

#### Scenario: Dedicated refreshes after a Short Rest
- **WHEN** a Short Rest completes while Dedicated is marked used
- **THEN** its use refreshes because the SRD says once per rest

#### Scenario: Wanderborne lacks Hope
- **WHEN** the player activates Nomadic Pack without available Hope
- **THEN** neither Hope nor its session use changes and no inventory item is created

#### Scenario: Wanderborne corrects a use
- **WHEN** Nomadic Pack was marked used accidentally
- **THEN** the active Community Card allows the player to restore the use before the next session

### Requirement: Community special dice use the generic roller
Dedicated's d20 Hope Die SHALL remain official visible guidance and SHALL NOT create a Community-specific Duality Roll implementation. The player SHALL be able to use the existing generic mixed-dice controls to roll the prescribed d20 Hope Die and d12 Fear Die, while the Community state records only the editable rest use.

#### Scenario: Orderborne prepares a Dedicated roll
- **WHEN** the player chooses to embody a recorded principle
- **THEN** the sheet does not force or automatically execute a d20+d12 roll and preserves the once-per-rest mark independently from dice results

### Requirement: Contextual Community advantages remain intentional manual guidance
Privilege, Well-Read, Steady, Scoundrel, Low-Light Living, and Lightfoot SHALL preserve their complete official text as intentional `manual` features. The Character Sheet SHALL NOT infer social standing, subject relevance, terrain, lighting, criminal context, silence, or advantage; the player and GM SHALL resolve those facts and use generic dice controls.

#### Scenario: Underborne enters a shadowed area
- **WHEN** the player believes Low-Light Living applies
- **THEN** the official advantage rule remains visible and no lighting state or automatic advantage is created

#### Scenario: Highborne negotiates a price
- **WHEN** the player invokes Privilege during negotiation
- **THEN** the table resolves relevance and advantage without creating an NPC, reputation, or transaction record

### Requirement: Community mutable state round-trips without derived duplication
Dedicated usage, Know the Tide tokens, and Nomadic Pack usage SHALL persist through the existing canonical card-instance state format and SHALL hydrate under the current record version. Limits and refresh behavior SHALL resolve from the current card definition and character Level; official Community names, descriptions, rules text, and derived limits SHALL NOT be copied into the character record.

#### Scenario: Reload a Seaborne character
- **WHEN** a Level 4 Seaborne character with three Know the Tide tokens is saved and reloaded
- **THEN** the three mutable tokens round-trip and the maximum of four is re-derived from the current Level

#### Scenario: Level changes below stored tokens
- **WHEN** the resolved Level becomes lower than the stored Know the Tide count
- **THEN** the runtime rejects further increments, preserves recoverable persisted data, and allows decrement or spend corrections until the count is within the new bound

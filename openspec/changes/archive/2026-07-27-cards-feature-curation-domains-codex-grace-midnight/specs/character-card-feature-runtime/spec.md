## ADDED Requirements

### Requirement: Runtime resolves selected quantities against owned resource bounds
A numeric card-action input SHALL be able to derive its maximum from the current character's available Hope or remaining Stress capacity. The runtime SHALL resolve the bound again when executing the action, SHALL accept only safe nonnegative integers within the resolved range, and SHALL reject the complete command before changing resources, usage, state, or rolls when the input is invalid. The UI and catalog SHALL NOT substitute an invented fixed gameplay maximum.

#### Scenario: Arcane Barrage spends available Hope
- **WHEN** the character has 3 Hope and confirms Arcane Barrage with a selected amount of 3
- **THEN** exactly 3 Hope is spent, the correctable rest use is marked, and one sourced `3d6` magic Damage Roll is requested

#### Scenario: Disintegration Wave exceeds remaining Stress
- **WHEN** the character can mark only 2 additional Stress and confirms a target count of 3
- **THEN** the command is rejected without marking Stress or consuming the Long Rest use

### Requirement: Runtime supports correctable nonnegative trackers with reviewed capacities
A card tracker SHALL accept only safe nonnegative integers. When the SRD defines no maximum, the state SHALL omit a gameplay capacity while retaining increment, decrement, clear, and spend operations. When a reviewed project adjudication supplies a temporary capacity, the runtime SHALL enforce it. Every spend SHALL reject underflow atomically.

#### Scenario: Twilight Toll accumulates beyond character Level
- **WHEN** the player corrects Twilight Toll from 9 to 10 tokens while the character is Level 6
- **THEN** the runtime accepts the value because the SRD declares no Level capacity and preserves decrement, clear, and spend correction paths

#### Scenario: Never Upstaged reaches its temporary project cap
- **WHEN** Never Upstaged has 25 current tokens and an increment is requested
- **THEN** the runtime rejects the increment and preserves 25 current tokens

### Requirement: Runtime composes selected token spending with dynamic Damage Rolls
A feature SHALL be able to declare a transient `spendTokens` amount bounded by its current token tracker and use that same amount as the dice count of one sourced Damage Roll. A confirmed command SHALL subtract exactly the selected tokens, request exactly that many declared damage dice, and reset the transient input without creating persistent pending-roll state. Invalid or excessive spending SHALL change neither tokens nor rolls.

#### Scenario: Spellcharge spends three tokens
- **WHEN** Spellcharge has 4 current tokens and the player confirms `Spend Tokens & Damage Roll` with 3 selected
- **THEN** one sourced `3d6` magic Damage Roll is requested, current tokens become 1, and the transient selection returns to zero

#### Scenario: Twilight Toll overspends
- **WHEN** Twilight Toll has 3 current tokens and the player attempts to spend 4
- **THEN** the command is rejected without changing tokens or producing a Damage Roll

### Requirement: Runtime derives ownership-active feature presentation from card provenance
A Domain Card SHALL be able to declare that its feature presentation belongs in the always-active Features collection while its canonical Domain Card ownership and placement rules remain authoritative. The projection SHALL retain source card and feature identifiers, SHALL expose the feature's approved actions, and SHALL NOT copy the feature into the character's persisted feature array.

#### Scenario: Owned Notorious is presented
- **WHEN** the character owns Notorious
- **THEN** its canonical text and Mark 1 Stress action resolve as an ownership-active Feature, it does not count against the Domain Loadout maximum, and no duplicate persisted character feature is created

### Requirement: Runtime exposes typed immunity declarations without inventing damage resolution
A card feature SHALL be able to declare physical or magic immunity conditioned on a correctable Boolean state owned by the current character. The declaration SHALL expose its source, type, active state, and lifecycle for UI warnings and future consumers. This increment SHALL NOT reject generic Hit Point, Stress, or Armor Slot operations because those operations do not carry an authoritative damage type or prove that the mark represents damage.

#### Scenario: Magic Immunity reaches a rest
- **WHEN** the character completes the next Short or Long Rest while Magic Immunity is active
- **THEN** its magic-immunity declaration clears and the prior Hope spend is not restored

#### Scenario: Spectral mode is corrected
- **WHEN** the player turns Spectral mode off after its narrative ending or to correct an accidental activation
- **THEN** the physical-immunity declaration becomes inactive and the prior Stress mark is not automatically cleared

`TODO(character-sheet-typed-damage-immunity)`: the future authoritative typed-damage workflow SHALL consult active immunity declarations before applying matching damage.

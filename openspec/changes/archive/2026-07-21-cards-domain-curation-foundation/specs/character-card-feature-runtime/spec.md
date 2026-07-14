## ADDED Requirements

### Requirement: Runtime validates executable mechanic reachability
Catalog validation SHALL reject every executable resource, roll, state, roll transformation, card movement, trigger mutation, or external-instruction mechanic that is not referenced by an action or another explicitly supported execution path. Actionless passive stat modifiers and usage-limit bonuses SHALL remain valid derived mechanics.

#### Scenario: Domain roll has no action
- **WHEN** a Domain feature declares a roll mechanic that no action or supported derived path references
- **THEN** validation fails with the card, feature, and mechanic identifiers

### Requirement: Runtime resolves declarative feature attack profiles
The runtime SHALL resolve feature attack profiles from catalog definitions rather than hard-coded card identifiers. A resolved profile SHALL identify its source card and feature, resolve the current character's applicable attack or Spellcast modifier, preserve canonical range, damage expression, and damage type, and respect existing action restrictions without mutating Equipment definitions.

#### Scenario: Grimoire spell defines an attack
- **WHEN** an active Grimoire feature declares a Spellcast attack and damage profile
- **THEN** the runtime returns a sourced resolved profile for that spell feature using current character statistics

### Requirement: Runtime keeps separate rule-window commands independent
The runtime SHALL permit a feature to expose independent confirmed commands for costs, sourced rolls, and later state changes when the SRD places them in different decision windows. Executing one command SHALL NOT imply, execute, or consume another command unless both are declared as steps of the same atomic action.

#### Scenario: Ground Pound Hope is spent
- **WHEN** the player invokes only Ground Pound's Hope-cost action
- **THEN** exactly 2 Hope is spent and no Strength Roll, Reaction Roll, damage roll, target consequence, or additional state mutation occurs

### Requirement: Runtime centralizes equivalent card state mutations
All generic card state corrections and mechanic-driven mutations SHALL pass through one validated state mutation boundary that resolves minimum, maximum, capacity, die faces, usage limits, and lifecycle restrictions from the active catalog. Compatibility helpers that duplicate this behavior SHALL NOT remain production mutation paths.

#### Scenario: Token capacity is exceeded
- **WHEN** a generic Domain token control or action attempts to exceed its resolved capacity
- **THEN** the shared runtime rejects the mutation without changing any card or character state

### Requirement: Runtime distinguishes sourced roll purposes
The runtime SHALL represent Spellcast, Feature, and Damage Roll requests as distinct sourced purposes. Spellcast requests SHALL preserve the selected available Spellcast trait and Duality context; Feature requests SHALL preserve their canonical dice expression and derived summary such as a highest face; Damage requests SHALL preserve their canonical dice and damage type. Completing any request SHALL NOT automatically invoke another request or apply an external consequence.

#### Scenario: Banish Feature Roll completes
- **WHEN** Banish completes its explicitly invoked Feature Roll
- **THEN** the result preserves every d20 and its highest face without making a Reaction Roll, applying Banished, or decrementing future Difficulty automatically

#### Scenario: Banish has a non-positive highest Spellcast trait
- **WHEN** every available Spellcast trait value is 0 or lower and the player invokes Banish's Feature Roll
- **THEN** the runtime requests `1d20` and can produce a highest-result Difficulty

### Requirement: Runtime supports correctable external-effect reminders without adversary state
The runtime SHALL permit a feature-owned toggle or scalar to act as a player-correctable table reminder when it stores no target identity and performs no adversary mutation. Such a reminder SHALL remain sourced to the card feature and SHALL NOT be reported as authoritative external state.

#### Scenario: Player marks Banish as active
- **WHEN** the player enables Banish's reminder and sets its current Difficulty
- **THEN** only the feature-owned reminder changes and no adversary identifier, condition, Stress, Difficulty, or Reaction Roll record is created

### Requirement: Transient action input is not persistent card state
Values collected only to calculate a current confirmed action SHALL remain transient unless the SRD requires them to persist. The runtime SHALL validate the resulting atomic player-owned mutation and SHALL NOT serialize transient target counts or external selections into the card instance.

#### Scenario: Disintegration Wave marks Stress
- **WHEN** the player confirms a target count for the current Disintegration Wave action
- **THEN** the runtime marks the same amount of Stress within capacity without storing that count or any targets after the command completes

### Requirement: Runtime stages Feature Rolls from confirmed token spending
The runtime SHALL support a shared action pattern that validates a transient selected amount, atomically spends that amount from a bounded token state, and returns a sourced Feature Roll request whose dice count equals the spent amount. Completing or rerolling that request SHALL NOT spend the tokens again, and a rejected token spend SHALL return no roll request.

#### Scenario: Thorn Skin prepares its dice
- **WHEN** the player confirms spending 3 of Thorn Skin's available tokens
- **THEN** exactly 3 tokens are spent and one sourced `3d6` Feature Roll request is prepared without applying incoming-damage reduction

### Requirement: Feature Rolls do not imply result processing
The runtime SHALL treat a Feature Roll as sourced dice evidence unless an independently approved persistent intermediate value is required. It SHALL NOT create pending/result modes, require a narrative trigger to already be represented by sheet state, or mutate player resources from the result merely to restate the official feature text.

#### Scenario: Honed Expertise rolls
- **WHEN** the player invokes Honed Expertise while using an Experience
- **THEN** the runtime requests `1d6` and neither tracks a pending check nor decides whether Hope is spent

#### Scenario: Bonded rolls before an HP mark is recorded
- **WHEN** Bonded is selected, the companion has unmarked Stress slots, and the owner's last Hit Point is not recorded as marked
- **THEN** the runtime still requests one d6 per unmarked Companion Stress slot and does not mark Companion Stress or clear an owner Hit Point

#### Scenario: Rally Die is used
- **WHEN** the Bard invokes their available Rally Die
- **THEN** the runtime requests the level/card-upgraded die and consumes only its correctable once-per-session use without transforming another roll or clearing Stress

### Requirement: Runtime supports bounded player reminder text
The shared card-state boundary SHALL support a bounded, editable, clearable text-note state for player reminders. It SHALL treat the value as opaque non-authoritative text and SHALL NOT parse it into identifiers, selections, mechanics, targets, or cross-character state.

#### Scenario: Copycat note is edited
- **WHEN** the player replaces Copycat's mimicked-feature note with another value within the configured length bound
- **THEN** only the sourced note state changes and no card definition or action is copied

### Requirement: Runtime resolves highest available Spellcast trait expressions
For reviewed non-roll references to “your Spellcast trait,” the runtime SHALL resolve the highest canonical Spellcast trait value available to the character independently of Foundation Card order and SHALL apply only the per-feature minimum declared by the curated definition. Spellcast Rolls SHALL continue to use the trait the player selected for that roll.

#### Scenario: Restoration resolves a multiclass capacity
- **WHEN** the available Spellcast trait values are 1 and 4
- **THEN** Restoration's Long Rest token reset resolves to 4 regardless of acquisition order

### Requirement: Runtime keeps added damage dice attached to damage guidance
When a curated feature spends persistent tokens to add dice to an existing Damage Roll, the runtime SHALL atomically spend the selected tokens and return sourced damage-dice guidance or a compatible damage-roll augmentation without creating an independent Feature Roll. It SHALL NOT infer the qualifying attack or apply external damage.

#### Scenario: Spellcharge spends tokens
- **WHEN** the player confirms spending 2 Spellcharge tokens
- **THEN** exactly 2 tokens are removed and the result remains associated with `2d6` added damage rather than a separate roll purpose

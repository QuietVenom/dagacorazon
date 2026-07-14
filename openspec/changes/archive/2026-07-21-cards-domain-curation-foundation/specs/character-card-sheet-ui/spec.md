## ADDED Requirements

### Requirement: Character Sheet presents feature-owned spell controls
The Character Sheet SHALL render a Spell card's sourced Spellcast controls within its spell feature and SHALL render each Grimoire spell's controls within that individual feature. An attack-style spell SHALL present its resolved Spellcast modifier and canonical damage expression with source provenance analogous to Equipment attack and damage controls, without reporting a hit or applied damage.

#### Scenario: Grimoire attack spells are active
- **WHEN** the player inspects two attack spells within the same active Grimoire
- **THEN** each spell displays its own Spellcast and damage controls and neither control applies movement, summons an object, or mutates a target

### Requirement: Character Sheet omits duplicate Trait and weapon rolls from cards
The Character Sheet SHALL NOT render a card action for an ordinary Agility, Strength, Finesse, Instinct, Presence, or Knowledge Roll or for an ordinary equipped-weapon attack mentioned by a feature. It SHALL keep the complete rules text visible and present only the feature's independently confirmed costs, uses, unique rolls, or owned state.

#### Scenario: Ground Pound is displayed
- **WHEN** the player inspects Ground Pound
- **THEN** the feature shows its Hope-cost and unique damage controls but no Strength Roll button

### Requirement: Generic card state controls expose resolved bounds
The Character Sheet SHALL use shared accessible controls for equivalent card state kinds and SHALL display their current value and resolved minimum, maximum, capacity, die size, or usage limit as applicable. A control SHALL disable an unavailable mutation with an accessible reason while retaining every runtime-valid correction path on an active card.

#### Scenario: Domain token pool is full
- **WHEN** an active Domain token state equals its resolved capacity
- **THEN** its add control is disabled, its remove control remains available, and the displayed capacity matches runtime validation

### Requirement: Card UI does not fabricate trigger context
The Character Sheet SHALL enable and submit a card action only with authoritative context supplied by the relevant character roll, damage, resource, or lifecycle surface or by explicit player input defined by that action. It SHALL NOT invent placeholder ranges, outcomes, damage, targets, or attack results to make an action executable.

#### Scenario: Action requires a successful attack
- **WHEN** no qualifying completed attack context is available
- **THEN** the card action is unavailable with a recoverable explanation instead of submitting a fabricated successful attack

### Requirement: Character Sheet labels spell roll purposes accurately
The Character Sheet SHALL visibly distinguish Spellcast Roll, Feature Roll, and Damage Roll controls within a spell feature. A Feature Roll SHALL show its resolved dice expression and relevant derived result without presenting it as a Duality, attack, or damage roll.

#### Scenario: Banish has two roll controls
- **WHEN** Banish is available to a character whose selected Spellcast trait value is 5
- **THEN** the card presents its sourced Spellcast Roll and a separate `5d20` Feature Roll, then permits player correction of the displayed Difficulty and `Banished` reminder

### Requirement: Character Sheet supports spend-to-roll token flows
The Character Sheet SHALL use a shared control flow for a feature that spends a selected number of bounded tokens to prepare a Feature Roll. It SHALL display Current Tokens, a transient Tokens Spent selector bounded by the current amount, an explicit spend confirmation, and the resulting sourced `NdX` Feature Roll without applying the roll's narrative or external consequence. A confirmed spend SHALL reset Tokens Spent to 0 so another spend requires a fresh selection.

#### Scenario: Thorn Skin prepares three dice
- **WHEN** Thorn Skin has 3 Current Tokens and the player selects and confirms 3 Tokens Spent
- **THEN** Current Tokens becomes 0 and a sourced `3d6` Feature Roll control becomes available while damage reduction and reflected damage remain rules text

#### Scenario: Thorn Skin token and usage correction remains visible
- **WHEN** Thorn Skin is active after Spend 1 Hope
- **THEN** Current Tokens exposes bounded `−/+` controls and the once-per-rest check remains visible and correctable independently of the transient Tokens Spent selector

### Requirement: Character Sheet supports transient amount actions
The Character Sheet SHALL collect an explicitly bounded amount when a feature's current player-owned cost depends on a table choice and display the resulting cost before confirmation. The runtime SHALL treat the value as transient and SHALL NOT persist it, target identities, or external selections in the character record. Confirmed token spends SHALL reset their selector to 0; broader resetting or re-clamping after unrelated persisted-state changes is deferred to the integrated gameplay Character Sheet.

#### Scenario: Disintegration Wave previews Stress
- **WHEN** the player changes its target count to 3
- **THEN** the card previews 3 Stress, confirms that cost through the shared resource action, and does not persist three targets

### Requirement: Reminder toggles remain non-authoritative and future-ready
The Character Sheet SHALL render feature-owned reminder toggles as correctable player aids and SHALL NOT imply that their narrative or external state has been validated. A reminder reserved for an incomplete future flow SHALL persist only the toggle and SHALL perform no speculative downstream mechanics.

#### Scenario: Safe Haven resting reminder is enabled
- **WHEN** the player enables `Resting` before downtime moves are implemented
- **THEN** the toggle remains correctable and no additional downtime choice is created

### Requirement: Character Sheet renders bounded reminder notes
The Character Sheet SHALL render a declared feature-owned text note as a labeled, bounded, editable, and clearable player reminder. It SHALL distinguish the note from canonical rules content and SHALL NOT interpret its text as a card selection or executable mechanic.

#### Scenario: Copycat records a mimicked name
- **WHEN** the player enters a copied card or feature name within the configured bound
- **THEN** the note persists on Copycat and remains editable without importing another card's controls

### Requirement: Character Sheet distinguishes Feature Rolls from added damage guidance
The Character Sheet SHALL render an auxiliary card procedure as a Feature Roll only when it is independently rolled for that feature. Dice added to an existing Damage Roll SHALL instead be labeled as sourced damage guidance or integrated with the existing Damage Roll surface, without presenting a second independent roll.

#### Scenario: Compare Confusing Aura and Spellcharge
- **WHEN** Confusing Aura has 3 layers and Spellcharge spends 3 tokens
- **THEN** Confusing Aura presents a `3d6` Feature Roll while Spellcharge presents `Add 3d6 to the Damage Roll`

### Requirement: Character Sheet keeps narrative Feature Roll outcomes manual
The Character Sheet SHALL render a feature-owned dice control without adding a result-resolution workflow when the official outcome can be applied through shared correctable sheet controls or table narration. A narrative trigger SHALL remain visible official text and SHALL NOT hide or disable the dice control solely because an intermediate mark is absent.

#### Scenario: Honed Expertise is visible
- **WHEN** a Wizard has Honed Expertise
- **THEN** the card displays a `1d6` Feature Roll without pending state, success/failure controls, or Hope processing

#### Scenario: Bonded is visible
- **WHEN** a Ranger Companion has Bonded and at least one unmarked Stress slot
- **THEN** the Companion panel displays its `Nd6` Feature Roll even if the owner's final Hit Point is not recorded as marked, and displays no result-processing control

#### Scenario: Rally is visible
- **WHEN** a Bard's once-per-session Rally use is available
- **THEN** the card displays one Rally Die at its resolved `d6`, `d8`, or `d10` size plus the correctable session-use control, without destination or Stress-clearing controls

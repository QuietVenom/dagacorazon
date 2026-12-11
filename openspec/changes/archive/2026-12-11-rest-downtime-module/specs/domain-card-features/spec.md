## MODIFIED Requirements

### Requirement: Trait and weapon rolls use shared Character Sheet controls
A Domain feature that calls for an Agility, Strength, Finesse, Instinct, Presence, or Knowledge Roll SHALL preserve the roll instruction and stated Difficulty without declaring a duplicate card roll action. A Domain feature that calls for an ordinary equipped-weapon attack SHALL use the corresponding Equipment attack control. Player-owned costs or marks surrounding either roll SHALL remain separate confirmed feature actions at the decision windows stated by the SRD. As an owner-approved exception, a feature whose rule changes how a Trait Roll is built MAY prepare that roll from its card; Sage-Touched's doubled Agility or Instinct is the reviewed case.

#### Scenario: Ground Pound calls for a Strength Roll
- **WHEN** Ground Pound is curated
- **THEN** its feature exposes no Strength Roll card action, preserves the instruction in official text, and keeps its Hope cost and unique damage roll as separate sourced actions

#### Scenario: Sage-Touched prepares a doubled roll
- **WHEN** Sage-Touched is curated
- **THEN** its once-per-rest action lets the player pick Agility or Instinct and requests a Duality Roll at double that trait, while its Spellcast bonus stays behind the Natural Environment toggle

### Requirement: Domain automation remains a player-owned tabletop aid
Domain features SHALL automate only deterministic current-character statistics and explicitly confirmed player-owned resources, usages, marks, modes, or sourced rolls. Official text SHALL remain the sole representation for narrative permissions, contextual advantage or disadvantage, temporary situational bonuses, ordinary generic-dice choices, movement, positioning, allies, adversaries, conditions, target selection, GM decisions, and external damage resolution. A temporary bonus MAY be represented only through an owner-approved, player-operated control: a manual toggle (Sage-Touched's Natural Environment) or a roll prepared from the card (Sage-Touched's doubled trait).

#### Scenario: A feature grants contextual advantage
- **WHEN** an audited Domain feature grants advantage only in a described situation
- **THEN** the feature preserves the official rule as intentional guidance and exposes no automatic advantage state or card-specific roll control

### Requirement: Midnight manifest completely curates its canonical features
The Midnight manifest SHALL exactly cover all 21 canonical Midnight features. It SHALL represent explicit current-character resources, usages, correctable trackers, sourced rolls, selected-token Damage Rolls, Duality transformations, charged reminders, and typed immunity declarations while leaving scene lighting, positions, targets, summoned spirits, external conditions, GM Countdowns, GM Fear, and external damage application in official text.

#### Scenario: Midnight Spirit rolls damage
- **WHEN** the highest available Spellcast trait is 0 or lower
- **THEN** Midnight Spirit requests at least `1d6` magic Damage Roll after its sourced Spellcast Roll

#### Scenario: Chokehold rolls extra damage
- **WHEN** the player invokes Chokehold's approved damage control
- **THEN** the feature requests one sourced `2d6` physical Damage Roll without selecting or mutating a target

#### Scenario: Midnight-Touched is active
- **WHEN** four or more Midnight cards are in the Loadout
- **THEN** the feature exposes its editable once-per-rest use and the Gain 1 Hope action available at 0 Hope, and leaves the GM's Fear, Fear Die damage, qualifying success, and GM consequences in the complete official text

#### Scenario: Spellcharge spends selected tokens
- **WHEN** Spellcharge has 4 current tokens and the player confirms spending 3
- **THEN** exactly 3 tokens are removed, one sourced `3d6` added-damage Damage Roll is requested, and the selected amount resets to zero without creating a Feature Roll

#### Scenario: Night Terror rolls selected dice
- **WHEN** the player selects 5 stolen-Fear dice
- **THEN** the feature requests one sourced `5d6` Damage Roll while its correctable Long Rest use remains independently controlled

#### Scenario: Twilight Toll spends selected tokens
- **WHEN** Twilight Toll has 4 current tokens and the player confirms spending 3
- **THEN** exactly 3 tokens are removed, one sourced `3d12` Damage Roll is requested, and the selected amount resets to zero without storing the target

#### Scenario: Specter of The Dark is corrected
- **WHEN** the player turns the Spectral declaration off after its narrative ending or to correct an accidental activation
- **THEN** the physical-immunity warning stops immediately and the prior Stress mark is not automatically cleared

#### Scenario: Midnight is declared audited
- **WHEN** `midnight` is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 21 SRD feature identifiers and every manual feature has a nonempty rationale

Enforcement against authoritative typed incoming damage remains deferred to the single runtime-owned typed-damage-immunity TODO; this domain requirement defines only the sourced declarations and their lifecycles.

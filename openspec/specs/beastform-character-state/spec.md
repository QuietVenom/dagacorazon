# Beastform Character State

## Purpose

Define the canonical Beastform catalog, selection, projection, lifecycle, and player-owned automation boundary for the Character Sheet.
## Requirements
### Requirement: Beastform catalog is canonical and complete
The system SHALL generate definitions and English content for all 24 Beastform categories in the Daggerheart SRD. Each definition SHALL use a stable English ID and declare its tier, trait bonus, Evasion bonus, attack range, attack trait, damage expression and type, advantages, features, source reference, and composition policy without duplicating visible rules text in mutable character state.

#### Scenario: Validate the generated Beastform catalog
- **WHEN** the catalog verification command runs
- **THEN** exactly 24 valid Beastform definitions resolve to their canonical English content and SRD source headings

### Requirement: Beastform selection enforces tier and composition rules
A Druid SHALL select a standard Beastform only from their character tier or lower. Evolved forms SHALL reference one eligible source form, and Hybrid forms SHALL validate their source tiers, additional Stress cost, advantage count, and feature count against the selected Hybrid definition.

#### Scenario: Select a Beastform above the character tier
- **WHEN** a Tier 1 Druid attempts to enter a Tier 2 Beastform
- **THEN** the runtime rejects the selection without marking Stress or changing active form state

#### Scenario: Configure a Legendary Hybrid
- **WHEN** a Tier 3 Druid selects two Tier 1–2 source forms, four distinct advantages, and two distinct features from those sources
- **THEN** the runtime accepts and records the canonical selection for the Legendary Hybrid

### Requirement: Beastform entry and exit are atomic
Standard Beastform entry SHALL mark 1 Stress, Evolution entry SHALL spend 3 Hope without marking the entry Stress and SHALL record its selected +1 trait. A Hybrid entry SHALL include its additional Stress cost, with Evolution too. The module SHALL show each entry's cost from the form's declaration as soon as the form is picked, before a Hybrid's parts are chosen. A failed cost, selection, or eligibility check SHALL leave the character and active form unchanged. Leaving Beastform SHALL clear its selection and Evolution state while retaining marked Armor Slots.

#### Scenario: Evolution enters an eligible form
- **WHEN** the Druid has at least 3 Hope and selects an eligible Beastform and Evolution trait
- **THEN** 3 Hope is spent atomically, no entry Stress is marked, and the active form and Evolution trait are recorded

#### Scenario: Evolution enters a Hybrid
- **WHEN** the Druid enters a Hybrid form with Evolution
- **THEN** 3 Hope is spent and only the Hybrid's additional Stress is marked

#### Scenario: A Hybrid is picked in the module
- **WHEN** the player picks Mythic Hybrid before choosing its parts
- **THEN** the normal entry reads 3 Stress and the Evolution entry reads 3 Hope and 2 Stress

#### Scenario: Hybrid entry exceeds available Stress
- **WHEN** the combined normal and Hybrid Stress cost cannot be marked
- **THEN** the runtime rejects the entry without spending resources or storing any form selection

### Requirement: Active Beastform projects player-owned statistics and attack
An active Beastform SHALL add its trait and Evasion bonuses, expose its canonical attack range, trait, damage expression, physical damage type, and character Proficiency, and apply its structured player-owned threshold or resistance effects with source provenance. The projected form SHALL NOT overwrite the character's persisted base statistics or equipment definitions.

#### Scenario: Agile Scout becomes active
- **WHEN** a Druid enters Agile Scout
- **THEN** the sheet derives Agility +1, Evasion +2, and a Melee Agility physical d4 attack using the Druid's current Proficiency

#### Scenario: Druid leaves Beastform
- **WHEN** the active form is cleared
- **THEN** all Beastform-derived modifiers, attack data, and restrictions disappear while base character and Equipment data remain unchanged

### Requirement: Active Beastform enforces access restrictions
While Beastform is active, the Character Sheet SHALL prevent weapon attacks and casting spells from Domain Cards while preserving non-spell Domain features, other card features, previously active spell state, communication, Armor Slots, and form-granted actions.

#### Scenario: Attempt a Domain spell action in Beastform
- **WHEN** a transformed Druid attempts to activate a Domain Card feature classified as a spell cast
- **THEN** the action is unavailable with a visible Beastform restriction and no cost or usage is consumed

### Requirement: Beastform exits react to character-owned events
The runtime SHALL leave Beastform when the Druid marks their last Hit Point. It SHALL NOT leave a form because of the severity of a hit: the Sheet holds the marks, never the damage behind them, so a form-specific exit that names a kind of damage, such as Fragile after Major-or-greater damage, SHALL stay as the feature's official text and the player leaves the form by hand. Rest, scene, and explicit leave transitions SHALL affect only matching Beastform and sourced state.

#### Scenario: Fragile form takes Major damage
- **WHEN** a Druid in a form with Fragile marks Hit Points that are not their last
- **THEN** the form stays active, Fragile's text is shown with the form, and the player leaves the form with its control

#### Scenario: Last Hit Point is marked
- **WHEN** a transformed Druid reaches their maximum marked Hit Points
- **THEN** the active form and Evolution bonus clear automatically without clearing marked Armor Slots

### Requirement: Beastform features preserve the automation boundary
Every Beastform feature SHALL be explicitly classified as `structured`, `partial`, or intentional `manual`. The active form's canonical trait, Evasion, attack profile, thresholds, resistance, and deterministic player-owned modifiers SHALL project automatically. Selected advantages and features SHALL persist by canonical ID and display their complete rules text. Explicit player-owned costs, usages, and modes MAY use confirmed controls; movement, extra situational dice, ally or adversary effects, positioning, GM questions, external damage, and narrative consequences SHALL remain player-managed without claiming automatic application.

#### Scenario: Pack Predator uses Hobbling Strike
- **WHEN** the Druid confirms a successful eligible attack and pays the declared Stress cost
- **THEN** the runtime records only the player-owned Stress cost while the target's Vulnerable consequence remains visible rules guidance managed by the player

#### Scenario: Resolve a Mythic Hybrid
- **WHEN** a valid Mythic Hybrid selection becomes active
- **THEN** Strength +3, Evasion +2, and its Strength Melee d12+10 physical attack project automatically while the five selected advantages and three selected features remain visible for player-managed contextual use


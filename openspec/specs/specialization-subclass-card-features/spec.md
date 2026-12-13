# Specialization Subclass Card Features

## Purpose

Define the explicit curation, deterministic amplification, executable owner costs, dice guidance, and intentional manual boundaries for Specialization Subclass Card features.
## Requirements
### Requirement: Every Specialization feature is explicitly curated
The catalog SHALL include the 24 features from the 18 Specialization Subclass Cards and SHALL explicitly classify each feature as `structured`, `partial`, or intentional `manual` in a generator-verified audit table. Every classification SHALL be reviewed against the canonical SRD and the explicit-confirmation, player-owned-state, no-adversary boundary, and every intentional `manual` SHALL record a rationale.

#### Scenario: Validate Specialization feature coverage
- **WHEN** the generated card catalog is checked
- **THEN** all 24 Specialization features have an explicit reviewed classification, valid owned mechanics or an intentional manual rationale, and no executable adversary target

### Requirement: Specialization amplifies the Foundation kit through aware resolvers
Deterministic numeric amplifications of player-owned state SHALL be resolved where the base value is already computed, with source provenance and without a generic cross-card modifier primitive. Devout SHALL raise the Sparing Touch usage limit to 2 per Long Rest while the card is active. Unrelenting SHALL add +2 to the character's damage thresholds. Conjure Shield SHALL add the character's Proficiency to Evasion while at least 2 Hope are unmarked. Perfect Recall SHALL offer a once-per-rest confirmed Recall Cost reduction of 1 inside the existing recall flow.

#### Scenario: Devout raises Sparing Touch uses
- **WHEN** a Seraph with the Divine Wielder Specialization card active consumes Sparing Touch once
- **THEN** one further use remains before the Long Rest refresh, and removing the card restores the limit of 1 without negative remaining uses

#### Scenario: Conjure Shield follows Hope in real time
- **WHEN** a School of War Wizard's unmarked Hope drops from 2 to 1
- **THEN** the sourced Proficiency bonus to Evasion is no longer projected

#### Scenario: Perfect Recall is never automatic
- **WHEN** a School of Knowledge Wizard recalls a Vault card without confirming Perfect Recall
- **THEN** the full Recall Cost applies and the once-per-rest use remains available

### Requirement: Owner-confirmed Specialization costs are executable
Warden's Protection SHALL spend 2 Hope once per Long Rest and request a 1d4 roll while the ally healing remains guidance. Partners-in-Arms SHALL mark 1 Armor Slot after explicit confirmation of a qualifying ally damage event, with the ally effect as guidance. Natural Evasion SHALL mark 1 Stress after confirming a successful incoming attack and request a d6 roll whose situational Evasion application remains guidance. Elemental Aura SHALL consume one use per rest with its aura effects as guidance. Dark Cloud SHALL request a Difficulty 15 Spellcast Roll with its area and visibility consequences as guidance. Eloquent and Contacts Everywhere SHALL each consume one use per session with their benefits as guidance. All costs SHALL be atomic under global resource bounds.

#### Scenario: Natural Evasion cost and roll
- **WHEN** the Elemental Origin Sorcerer confirms a successful attack against them and executes Natural Evasion
- **THEN** exactly 1 Stress is marked, a sourced d6 roll request is returned, and no attack, attacker, or resolution state is stored

#### Scenario: Session use is exhausted
- **WHEN** Contacts Everywhere has been used this session
- **THEN** the runtime rejects another activation until a new session starts

### Requirement: Dice manipulation remains player-side guidance
The sheet SHALL NOT execute Devout's extra Prayer Die and discard, Weapon Specialist's secondary damage die addition or Slayer Dice rerolls, or Rise to the Challenge's d20 Hope Die. These rules SHALL remain visible official text, and the player SHALL be able to apply them by correcting their own stored dice and rolls.

#### Scenario: Devout does not change Prayer Dice generation
- **WHEN** a session starts for a Seraph with Devout active
- **THEN** the generated Prayer Dice count still equals the resolved Spellcast trait and the Devout rule is visible as guidance

### Requirement: Intentional manual Specializations record their boundary rationale
Accomplished SHALL remain manual because card acquisition is deferred progression work. Regenerative Reach and Fueled by Fear SHALL remain manual because they amplify features that are intentional manual. Maestro's ally benefit, Adrenaline's Vulnerable context, Ethereal Visage's GM Fear interaction, Act of Reprisal's adversary memory, and the situational Evasion of Elusive Predator and Battle-Bonded SHALL remain guidance or partial without storing ally, adversary, condition, or positional state.

#### Scenario: Act of Reprisal stores no adversary
- **WHEN** a Vengeance Guardian reviews Act of Reprisal after an ally is damaged
- **THEN** the sheet shows the official rule and creates no adversary identity, bonus tracking, or executable Proficiency mutation

### Requirement: Elemental Aura waits for a chosen Channeling
The Warden of the Elements Specialization feature Elemental Aura ("once per rest while Channeling") SHALL be available only while the Channeling mode on the character's active Warden of the Elements Foundation card has an element chosen. The Channeling mode is the player's own mark on the Sheet, so this is Sheet-owned state, not table context. While no element is chosen, confirming the aura SHALL apply nothing, SHALL keep its use, and SHALL name the reason to the player ("Choose your Channeling first"). Once an element is chosen, the aura SHALL apply and mark its use as before. The condition SHALL be expressed with a reusable condition on a mode of another active card of the same character, not with a branch on a card name.

#### Scenario: Aura without a chosen element
- **WHEN** the player confirms Elemental Aura while Channeling is "none"
- **THEN** the use stays unmarked, no instruction for the table is produced, and the Sheet says to choose the Channeling first

#### Scenario: Aura with a chosen element
- **WHEN** the player channels an element on the Foundation card and then confirms Elemental Aura
- **THEN** the aura applies and its use is marked until the next rest


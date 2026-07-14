## ADDED Requirements

### Requirement: Six official Transformations are canonical, optional Heritage choices
The catalog SHALL contain Demigod, Ghost, Reanimated, Shapeshifter, Vampire, and Werewolf as distinct Transformation definitions with complete English rules, narrative text, benefit and drawback, and explicit official SRD 2.0 provenance. A character SHALL own zero or one Transformation, selected at creation or later with clear GM-discretion guidance. The Builder SHALL NOT present these as Ancestry or Community replacements.

#### Scenario: Select a Transformation
- **WHEN** the player confirms one of the six definitions
- **THEN** one canonical Transformation instance is owned and its complete official rules are available from the Builder and Character Sheet

#### Scenario: Replace a Transformation
- **WHEN** the player replaces or removes an owned Transformation
- **THEN** the change is atomic, unrelated Heritage and Domain choices persist, and only obsolete Transformation-owned state is removed

#### Scenario: Preview a Shapeshifter form
- **WHEN** a player previews a form outside their original Ancestry sources
- **THEN** the Builder shows the chosen form and complete selected feature without changing the saved form until confirmation, and the Character Sheet offers the same canonical form/feature choices for correction

### Requirement: Transformation ownership persists outside Domain Loadout limits
The record SHALL persist one nullable Transformation reference to one always-active card instance; older records SHALL migrate with no Transformation. The Character Sheet SHALL render the owned card in Heritage, including its official rules and player-owned state. The Transformation SHALL not count toward the maximum of five active Domain Cards, and invalid or duplicate references SHALL be rejected or reported by canonical assessment.

#### Scenario: Own a Transformation with full Domain Loadout
- **WHEN** a character has five active Domain Cards and gains a Transformation
- **THEN** all five Domain Cards remain active and the Transformation appears separately in Heritage

#### Scenario: Load an old character
- **WHEN** a pre-Transformation record is migrated
- **THEN** its ancestry, community, and cards are preserved and its Transformation selection is empty

### Requirement: Deterministic Transformation benefits use owned-card projection
The sheet SHALL project deterministic player-owned effects only while the corresponding Transformation is owned and its declared mode, if any, is active. Demigod Gifted SHALL contribute +1 to action, reaction, and damage rolls. Ghost's resistance to physical damage and double magic damage SHALL remain visible, and SHALL affect damage intake only where an existing owned damage-intake operation has authoritative type/context. No Transformation SHALL automatically mutate GM Fear, an adversary, a narrative condition, or another character.

#### Scenario: Remove Demigod
- **WHEN** the player removes Demigod
- **THEN** the +1 roll contributions disappear without changing base traits or previously recorded rolls

#### Scenario: View Ghost damage rules
- **WHEN** Ghost is owned and no typed damage intake is being confirmed
- **THEN** physical resistance and double magic damage are visible as rules guidance without a speculative HP mutation

### Requirement: Contextual Transformation effects remain explicit and correctable
The sheet SHALL preserve complete rules and provide bounded, player-correctable state only where useful: Vampire Feed tokens from 0 to 6 and Werewolf Wolf Form on/off. Vampire Fangs SHALL be a sourced Melee physical attack profile with damage `d6` using Proficiency and a player-selected trait; gaining Feed tokens SHALL require explicit player entry after table adjudication, spending one SHALL be explicit, and a Long Rest SHALL remove one token. When tokens are zero, the sheet SHALL show the disadvantage rule and SHALL apply it only to owned action/reaction rolls supported by the shared dice controls. Wolf Form entry and exit SHALL be player-confirmed; no roll result SHALL infer activation, Hope-triggered Stress, or Howling Rampage. Player-owned Stress costs SHALL use bounded, confirmed resource operations. Reanimated's Corpse and Won't Stay Dead, Shapeshifter's downtime shape change, and Ghost's Unfinished Business SHALL remain visible rather than initiating irreversible or narrative changes.

#### Scenario: Correct Vampire tokens
- **WHEN** the player adjusts Feed tokens after an erroneous mark
- **THEN** the tracker accepts corrections within 0–6 and rejects out-of-range values without changing any adversary record

#### Scenario: Take a Long Rest as Vampire
- **WHEN** a confirmed Long Rest completes with Vampire tokens above zero
- **THEN** exactly one token is removed and the remaining tokens stay correctable

#### Scenario: Toggle Wolf Form
- **WHEN** the player explicitly enters or leaves Wolf Form
- **THEN** the mode changes through a correctable control, its stated Stress cost is confirmed and bounded, and no adversary damage or situational die result is applied automatically

#### Scenario: Roll with Hope while in Wolf Form
- **WHEN** a Hope result is recorded while Wolf Form is active
- **THEN** no Stress is marked automatically and the rule remains visible for player confirmation

### Requirement: Transformation rules preserve source and translation boundaries
Canonical IDs and stored mechanic values SHALL remain stable English identifiers. The UI SHALL use reviewed translations and the project glossary where available, otherwise the existing English fallback; it SHALL not silently replace v1.0 Ancestry or Community definitions with SRD 2.0 variants. Transformation content SHALL identify SRD 2.0 as its source.

#### Scenario: Open a Transformation in another locale
- **WHEN** an owned Transformation is displayed in Spanish or Brazilian Portuguese
- **THEN** its selected ID and state remain unchanged while content resolves in that locale or the English fallback with source attribution

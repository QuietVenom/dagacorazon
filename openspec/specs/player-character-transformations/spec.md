# Player Character Transformations

## Purpose

Define optional canonical Transformations in Heritage, their persistence, presentation, and player-owned Character Sheet mechanics.
## Requirements
### Requirement: Six official Transformations are canonical, optional Heritage choices
The catalog SHALL contain Demigod, Ghost, Reanimated, Shapeshifter, Vampire, and Werewolf as distinct Transformation definitions with complete English rules, narrative text, benefit and drawback, and explicit official SRD 2.0 provenance. A character SHALL own zero or one Transformation, selected at creation or later with clear GM-discretion guidance. The Builder SHALL NOT present these as Ancestry or Community replacements.

#### Scenario: Select a Transformation
- **WHEN** the player confirms one of the six definitions
- **THEN** one canonical Transformation instance is owned and its complete official rules are available from the Builder and Character Sheet

#### Scenario: Replace a Transformation
- **WHEN** the player replaces or removes an owned Transformation
- **THEN** the change is atomic, unrelated Heritage and Domain choices persist, and only obsolete Transformation-owned state is removed

#### Scenario: Preview a Shapeshifter form
- **WHEN** a player previews a form in the Character Sheet's Change Shape module
- **THEN** the module shows the chosen Ancestry and the complete text of each of its features without changing the saved form until confirmation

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
The sheet SHALL preserve complete rules and provide bounded, player-correctable state only where useful: Vampire Feed tokens from 0 to 6, Werewolf Wolf Form on/off, and the Shapeshifter's current form. Vampire Fangs SHALL declare no attack profile: the card SHALL offer its Attack Roll, whose trait the player picks at each roll in the shared dice interface, and its physical Damage Roll of `d6` using Proficiency. Feed SHALL offer a "Feed" button that marks 1 Stress and changes no token; gaining Feed tokens SHALL require explicit player entry with the tracker's `−/+` after table adjudication, spending one SHALL be explicit, and a Long Rest SHALL remove one token. While the tokens are zero, the sheet SHALL show a notice that the character's action and reaction rolls are made with disadvantage, and every Duality Roll the Sheet prepares SHALL arrive in the shared dice interface with that disadvantage, named with Feed as its source. The player SHALL be able to change it in the dice interface before rolling, as for a reaction roll the rule does not reach. Wolf Form entry and exit SHALL be player-confirmed; no roll result SHALL infer activation, Hope-triggered Stress, or Howling Rampage. Player-owned Stress costs SHALL use bounded, confirmed resource operations. Shapeshifter form changes SHALL be player-confirmed and SHALL never be triggered by a rest or lifecycle event. Reanimated's Corpse and Won't Stay Dead and Ghost's Unfinished Business SHALL remain visible rather than initiating irreversible or narrative changes.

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

#### Scenario: Complete a rest as a Shapeshifter
- **WHEN** a Short Rest or Long Rest completes while a form is assumed
- **THEN** the assumed form and feature are unchanged and no downtime move is recorded by the sheet

#### Scenario: Vampire with no Feed token
- **WHEN** a Vampire's Feed tokens are zero and the player prepares a Duality Roll
- **THEN** the card shows the notice that action and reaction rolls are made with disadvantage, and the dice interface opens on disadvantage with Feed named as its source

#### Scenario: Vampire with a Feed token
- **WHEN** a Vampire with one Feed token prepares a Duality Roll
- **THEN** the roll arrives with no disadvantage from Feed

#### Scenario: Feed marks its Stress
- **WHEN** a Vampire with a free Stress slot presses Feed
- **THEN** exactly 1 Stress is marked and the Feed tokens are unchanged

#### Scenario: Fangs offers its rolls
- **WHEN** a Vampire's card is shown
- **THEN** Fangs offers an Attack Roll whose trait is picked in the dice interface and a `d6` physical Damage Roll using Proficiency, and no other attack entry exists for it

### Requirement: Transformation rules preserve source and translation boundaries
Canonical IDs and stored mechanic values SHALL remain stable English identifiers. The UI SHALL use reviewed translations and the project glossary where available, otherwise the existing English fallback; it SHALL not silently replace v1.0 Ancestry or Community definitions with SRD 2.0 variants. Transformation content SHALL identify SRD 2.0 as its source.

#### Scenario: Open a Transformation in another locale
- **WHEN** an owned Transformation is displayed in Spanish or Brazilian Portuguese
- **THEN** its selected ID and state remain unchanged while content resolves in that locale or the English fallback with source attribution

### Requirement: Shapeshifter form is a player-activated mode managed from the Character Sheet
Owning the Shapeshifter Transformation SHALL NOT by itself change the character's effective Ancestry. A Shapeshifter SHALL be in exactly one of two states: original form, the default, in which the birth Ancestry resolves with all its ordinary features; or assumed form, in which one canonical Ancestry and exactly one of its features, both explicitly confirmed by the player, are in effect and the birth Ancestry's benefits are suspended. The Builder SHALL NOT request, require, or display a form or feature choice for Shapeshifter, and canonical assessment SHALL NOT report a pending or invalid node for the absence of an assumed form. Assuming a form, changing the assumed form or feature, and returning to the original form SHALL each be an atomic, player-confirmed operation available from the Character Sheet at any time as a correction path, with the official rest and downtime-move wording kept visible; the sheet SHALL NOT infer a rest, consume a downtime move, or change form automatically.

#### Scenario: Select Shapeshifter in the Builder
- **WHEN** the player confirms Shapeshifter in Heritage with a valid Ancestry and Community
- **THEN** Heritage is complete, no form or feature choice is requested, and the character is in original form

#### Scenario: Shapeshifter in original form
- **WHEN** a Shapeshifter who has not assumed a form opens the Character Sheet
- **THEN** every feature of the birth Ancestry is effective and the Shapeshifter card states that the original form is in effect

#### Scenario: Assume a form
- **WHEN** the player confirms an Ancestry and one of its features in the Change Shape module
- **THEN** only that feature is effective as Ancestry benefit, the birth Ancestry's features are suspended, and the card names the assumed Ancestry and feature

#### Scenario: Return to the original form
- **WHEN** the player confirms returning to the original form
- **THEN** the assumed feature stops applying and the birth Ancestry's features apply again with the marks they had before the form was assumed

#### Scenario: Load a character saved with a required form
- **WHEN** a record written before this change has Shapeshifter and a saved form and feature
- **THEN** it loads in that assumed form without data loss and the player can return to the original form from the Character Sheet

#### Scenario: Load a character whose form was pending
- **WHEN** a record written before this change has Shapeshifter and no chosen form
- **THEN** it loads in original form with the full birth Ancestry and no pending Builder decision

### Requirement: Howling Rampage offers its Damage Roll
Howling Rampage SHALL offer a physical Damage Roll of one d20 per tier of the character, prepared in the shared dice interface. The roll SHALL NOT end Wolf Form, apply damage, or depend on a recorded Stress mark.

#### Scenario: Tier 2 Werewolf
- **WHEN** a tier 2 Werewolf presses Howling Rampage's Damage Roll
- **THEN** the dice interface opens with 2d20 physical, named by the card and the feature, and Wolf Form stays as the player left it


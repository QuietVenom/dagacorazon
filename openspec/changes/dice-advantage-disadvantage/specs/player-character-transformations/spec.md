## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Share The Burden is bounded by Stress capacity
Share The Burden SHALL let the player take any number of Stress up to the character's free Stress slots. The Hope gained SHALL stop at the Hope maximum and SHALL NOT limit the Stress taken or make the action unavailable.

#### Scenario: Full Hope
- **WHEN** a character with full Hope and three free Stress slots uses Share The Burden for 2 Stress
- **THEN** 2 Stress are marked, the use is marked, and Hope stays at its maximum

#### Scenario: No free Stress slot
- **WHEN** the character has no free Stress slot
- **THEN** the action is unavailable and names the Stress as the reason

### Requirement: Reviewed Domain controls are named for what they do
Wild Surge's die SHALL carry a name distinct from its limited use. Stunning Sunlight's two Damage Rolls SHALL be named by the outcome of the targets' Reaction Roll they serve, in every language, and SHALL NOT state a number of targets.

#### Scenario: Wild Surge shows two different names
- **WHEN** Wild Surge is in the Loadout
- **THEN** its die and its use are shown under different names

#### Scenario: Stunning Sunlight names the outcome
- **WHEN** the player opens Stunning Sunlight's controls
- **THEN** one Damage Roll is named for targets who succeed (3d20+3) and the other for targets who fail (4d20+5)

### Requirement: Reviewed Domain cards offer a control for each player-owned cost the text names
A reviewed Domain card SHALL offer a button for a player-owned cost or recovery its text names and SHALL keep a limited use as its own correctable check box when the limit belongs to the effect and not to that cost. Signature Move SHALL offer a "Clear 1 Stress" button that does not ask whether the roll succeeded, and its once-per-rest use SHALL be its own check box. Rune Ward SHALL offer a "Spend 1 Hope" button, pressed when the character holds the ward, beside its Charged switch and its `1d8` ward roll. Splintering Strike's button SHALL spend 1 Hope every time it is pressed and SHALL NOT consume the once-per-Long-Rest use, which is its own check box. Sensory Projection's once-per-rest use SHALL be spent by its Spellcast Roll, and its Projecting switch SHALL be a plain change with no action.

#### Scenario: Signature Move
- **WHEN** a character with 2 Stress marked presses Signature Move's Clear 1 Stress
- **THEN** 1 Stress is cleared, and the once-per-rest use stays as the player marked it in its check box

#### Scenario: Rune Ward
- **WHEN** a character with 2 Hope presses Rune Ward's Spend 1 Hope
- **THEN** exactly 1 Hope is spent and the Charged switch and the ward roll are unchanged

#### Scenario: Splintering Strike pressed twice
- **WHEN** a character with 3 Hope presses Splintering Strike's button twice
- **THEN** 2 Hope are spent and the once-per-Long-Rest use is not marked by either press

#### Scenario: Sensory Projection
- **WHEN** the player presses Sensory Projection's Spellcast Roll with the use available
- **THEN** the once-per-rest use is marked and the dice interface opens, and turning Projecting on or off marks no use and costs nothing

### Requirement: Champion's Edge takes one to three distinct options
Champion's Edge SHALL offer one control in which the player picks one to three distinct options among clearing a Hit Point, clearing an Armor Slot, and the target marking an additional Hit Point. Each option picked SHALL cost 1 Hope, and the cost and the options SHALL apply atomically. The target's Hit Point SHALL remain guidance for the table. With no option picked, or with less Hope than options picked, the action SHALL NOT apply and SHALL name the reason. The action SHALL NOT be gated on a recorded critical success.

#### Scenario: Two options
- **WHEN** a character with 3 Hope, 2 Hit Points marked, and 1 Armor Slot marked applies Champion's Edge with clear a Hit Point and clear an Armor Slot picked
- **THEN** 2 Hope are spent, 1 Hit Point and 1 Armor Slot are cleared, and nothing else changes

#### Scenario: Three options
- **WHEN** the same character picks all three options
- **THEN** 3 Hope are spent, both marks are cleared, and the additional Hit Point is reported for the table without any target record

#### Scenario: More options than Hope
- **WHEN** a character with 1 Hope picks two options
- **THEN** nothing is spent or cleared and the control names the Hope as the reason

#### Scenario: No option or a repeated option
- **WHEN** the action is submitted with no option, or with the same option twice
- **THEN** it is refused without any change

### Requirement: Preservation Blast rolls at least one damage die
Preservation Blast's Damage Roll SHALL roll a number of d8 equal to the highest available Spellcast trait value, never fewer than one, plus 3 magic damage. The roll SHALL NOT fail or be unavailable because the trait is 0 or less.

#### Scenario: Spellcast trait of 0
- **WHEN** a character whose highest available Spellcast trait is 0 presses Preservation Blast's Damage Roll
- **THEN** the dice interface opens with 1d8+3 magic damage

#### Scenario: Spellcast trait of 3
- **WHEN** the highest available Spellcast trait is 3
- **THEN** the Damage Roll is 3d8+3

### Requirement: Mass Disguise's countdown stays official text
Mass Disguise SHALL offer its Mark 1 Stress control and SHALL keep its countdown as official text: the countdown belongs to the GM, and the card SHALL NOT hold a countdown tracker or reminder.

#### Scenario: Mass Disguise is shown
- **WHEN** Mass Disguise is in the Loadout
- **THEN** the card shows its complete text and the Mark 1 Stress control, and no countdown control

## MODIFIED Requirements

### Requirement: Spell and Grimoire features own their Spellcast controls
A Spell card's spell feature and every individual spell feature parsed from a Grimoire SHALL be eligible to expose its own sourced Spellcast Roll. When the same spell defines an attack and canonical damage, the feature SHALL expose them as its own Spellcast Roll (Attack) and Damage Roll controls, analogous to a weapon's attack and damage plates. The rolls of the card SHALL be the one description of that attack: no spell feature SHALL declare a separate attack profile. Completing either roll SHALL NOT confirm success, choose targets, apply external damage, or trigger another action automatically.

#### Scenario: Grimoire contains several spells
- **WHEN** a Grimoire contains two attack spells and one non-attack spell
- **THEN** each attack spell can expose its own Spellcast and damage controls while the non-attack spell receives no invented attack or damage control

### Requirement: Grace manifest completely curates its canonical features
The Grace manifest SHALL exactly cover all 21 canonical Grace features. It SHALL represent explicit current-character resources, recovery, usages, tokens, sourced rolls, roll transformations, permanent-Vault disposition, and Loadout or ownership-presentation policies while leaving persuasion context, advantage, allies, adversaries, external conditions, senses, reputation, prices, Experience selection, Experience modifier projection, and roll-result consequences in official text or documented advanced-sheet work. Never Upstaged SHALL offer the action that marks 1 Stress and adds as tokens the number of Hit Points marked that the player enters, SHALL hold those tokens with no maximum, and while it holds any SHALL add +5 per token to every Damage Roll the Sheet shows, named with the card as its source. It SHALL offer no action that spends tokens: the player clears them with the tracker's own `−/+` after the attack.

#### Scenario: Inspirational Words completes a Long Rest
- **WHEN** resolved Presence is 3 and the character completes a Long Rest
- **THEN** its correctable token tracker resets to 3 without selecting or mutating an ally

#### Scenario: Never Upstaged adds its tokens to damage
- **WHEN** Never Upstaged has 4 current tokens and the player presses a Damage Roll the Sheet offers
- **THEN** the roll adds 20 named with Never Upstaged, the tokens stay at 4, and no attack or target is stored

#### Scenario: Never Upstaged with no token
- **WHEN** Never Upstaged has no token
- **THEN** no Damage Roll adds or names anything for the card

#### Scenario: Never Upstaged gains tokens
- **WHEN** the player confirms the Mark 1 Stress action entering 3 Hit Points marked
- **THEN** 1 Stress is marked and the tokens grow by 3, with no maximum refusing them

#### Scenario: Never Upstaged is cleared by the player
- **WHEN** the attack is over
- **THEN** the player removes the tokens with the tracker's own `−/+`, and the card offers no Spend control

#### Scenario: Master of The Craft enters permanent Vault
- **WHEN** the character acquires Master of The Craft
- **THEN** the card remains permanently in the Vault with complete canonical Experience benefit text and an empty, correctable Experience choice that grants nothing until it is confirmed

#### Scenario: Master of The Craft grants its chosen bonus
- **WHEN** the player confirms one of the character's Experiences, or two of them, on Master of The Craft
- **THEN** the chosen Experience gains `+3`, or each of the two gains `+2`, while the card is owned; only the chosen Experience IDs are stored, the bonus is derived, and the choice stays correctable from the Vault

#### Scenario: Master of The Craft choice outside its bounds
- **WHEN** the player submits no Experience, three Experiences, a repeated Experience, or an Experience the character does not have
- **THEN** the choice is refused and the previous confirmed choice stays in effect

#### Scenario: Notorious is owned
- **WHEN** the character owns Notorious
- **THEN** it does not count against the Domain Loadout maximum, cannot enter the Vault, and projects its canonical text and Mark 1 Stress control into always-active Features without duplicating persisted feature data

#### Scenario: Grace is declared audited
- **WHEN** `grace` is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 21 SRD feature identifiers, declares Master of The Craft's permanent-Vault policy and its one-at-`+3` or two-at-`+2` Experience bonus tiers, applies Notorious's generic ownership presentation, and gives every manual feature a nonempty rationale

### Requirement: Sage manifest completely curates its canonical features
The Sage manifest SHALL exactly cover all 21 canonical Sage features. It SHALL represent approved Spellcast, Feature, and Damage Rolls; explicit current-character resources; correctable usages, tokens, counters, and transformation reminders; owned-domain token initialization; and lifecycle changes while leaving tracking facts, natural environments, targets, positions, summoned creatures or structures, allies, adversaries, conditions, GM decisions, external damage, and inferred roll outcomes in official text. Conjure Swarm's Armored Beetles switch and Force of Nature's Transformed switch SHALL each be the activation their text states: turning the switch on SHALL mark 1 Stress, neither card SHALL offer a separate Mark 1 Stress control, and turning the switch off SHALL be a plain change that refunds nothing.

#### Scenario: Fane of The Wilds completes a Long Rest
- **WHEN** the character owns 3 Sage cards in the Loadout and 2 Sage cards in the Vault and completes a Long Rest
- **THEN** Fane of The Wilds sets its correctable Current Tokens to 5 without imposing a maximum, granting a Spellcast bonus, or inferring a critical success

#### Scenario: Corrosive Projectile rolls canonical damage
- **WHEN** Corrosive Projectile is available to a character with Proficiency 4
- **THEN** it presents a sourced `4d6+4` magic Damage Roll and does not replace that Proficiency-derived count with a fixed one

#### Scenario: Conjure Swarm beetles are active
- **WHEN** the player turns on the Armored Beetles Active switch with a free Stress slot
- **THEN** 1 Stress is marked and the switch is on, the card offers no separate Mark 1 Stress control, Spend 1 Hope keeps its own control, and no incoming damage severity is changed automatically

#### Scenario: Conjure Swarm with no free Stress slot
- **WHEN** every Stress slot is marked and the Armored Beetles Active switch is off
- **THEN** the switch is unavailable and names the Stress as the reason

#### Scenario: Force of Nature is transformed
- **WHEN** the player turns on the Transformed switch with a free Stress slot
- **THEN** 1 Stress is marked, +10 is added to every Damage Roll while the switch is on, and the feature exposes Spend 1 Hope and Clear 1 Armor Slot controls while leaving creature defeat, Restrained immunity, and ending under player control

#### Scenario: Force of Nature is turned off
- **WHEN** the player turns the Transformed switch off
- **THEN** only the switch changes: no Stress is cleared and the +10 is no longer added

#### Scenario: Tempest presents its three fixed expressions
- **WHEN** the player inspects Tempest
- **THEN** the feature presents one Spellcast Roll and separately labeled `2d20+8`, `3d10+10`, and `5d6+9` magic Damage Rolls without adding Proficiency

#### Scenario: Sage is declared audited
- **WHEN** `sage` is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 21 SRD feature identifiers and every manual feature has a nonempty rationale

### Requirement: Valor manifest completely curates its canonical features
The Valor manifest SHALL exactly cover all 21 canonical Valor features. It SHALL represent equipment-conditioned statistics, current-character resources and recovery, correctable usages and persistent modes, approved Feature and Damage Rolls, and deterministic trait or threshold modifiers while leaving ordinary Trait and weapon rolls, successful-hit interpretation, allies, adversaries, movement, conditions, incoming severity, and result-driven Vault movement in official text. Unbreakable's placement in the Vault does not depend on its roll: invoking its `1d6` Feature Roll SHALL also place the card in the Vault, as its text says, while the result is not interpreted and no Hit Point is cleared automatically.

#### Scenario: Bare Bones has no Armor equipped
- **WHEN** Bare Bones is active and the character has no equipped Armor
- **THEN** the runtime automatically applies Armor Score `3 + Strength` and the canonical tier thresholds without requiring or persisting a manual unarmored toggle

#### Scenario: Bare Bones loses its condition
- **WHEN** the character equips Armor while Bare Bones is active
- **THEN** all Bare Bones Armor Score and threshold replacements stop immediately

#### Scenario: Full Surge is activated
- **WHEN** the player confirms Full Surge with capacity to mark 3 Stress and an available Long Rest use
- **THEN** exactly 3 Stress is marked, the correctable active toggle is enabled, the use is consumed, and all six character traits receive +2

#### Scenario: Full Surge reaches a Short Rest
- **WHEN** the character completes a Short Rest while Full Surge is active
- **THEN** its active toggle and six trait bonuses clear while its once-per-Long-Rest use remains consumed

#### Scenario: Unbreakable rolls without processing its result
- **WHEN** the player invokes Unbreakable
- **THEN** the feature requests one sourced `1d6` Feature Roll and the card is placed in the Vault, without requiring a recorded final Hit Point, reading the result, or clearing Hit Points

#### Scenario: Ground Pound preserves the shared Trait boundary
- **WHEN** the player inspects Ground Pound
- **THEN** the feature presents Spend 2 Hope, its Attack Roll with Strength, and a fixed `4d10+8` physical Damage Roll, without a Reaction Roll control

#### Scenario: Valor is declared audited
- **WHEN** `valor` is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 21 SRD feature identifiers and every manual feature has a nonempty rationale

### Requirement: Reviewed complex features use minimal shared controls
The foundation SHALL encode the agreed player-aid boundary for its reviewed complex Domain examples. Sigil of Retribution SHALL expose only a token counter capped by character Level. Thorn Skin SHALL expose visible correctable once-per-rest usage, Spend 1 Hope activation, Current Tokens initialized and capped by the higher of 1 or the highest available Spellcast trait value, bounded `−/+` corrections, a transient Tokens Spent selection, and a sourced `Nd6` Feature Roll after confirmed token spending; a completed Short or Long Rest SHALL clear its use and tokens. Wild Surge SHALL expose one switch: turning it on SHALL mark 1 Stress and the once-per-Long-Rest use and SHALL set its d6 step die to 1. The die SHALL have its own `−/+`, and advancing it past its maximum SHALL end the mode. While the mode is on, the die's current value SHALL be added to every Duality Roll the Sheet prepares, named with the card; the Sheet SHALL NOT move the die for a roll. A completed Short or Long Rest SHALL clear the mode and the die, the use SHALL refresh only on a Long Rest, and the Stress marked when the form drops SHALL remain official text. Safe Haven SHALL expose Spend 2 Hope and a correctable `Resting` reminder without downtime effects. Disintegration Wave SHALL expose its Spellcast Roll, transient target count, matching confirmed Stress cost, and once-per-Long-Rest usage without persisting targets. Banish SHALL expose its Spellcast Roll, a derived-count Feature Roll of at least `1d20`, correctable Difficulty and `Banished` reminder, and once-per-rest usage without storing an adversary identity.

#### Scenario: Sigil of Retribution reaches its Level limit
- **WHEN** its token counter equals the current character Level
- **THEN** the shared token control rejects another token and offers no card-specific d8 roll action

#### Scenario: Wild Surge counter changes
- **WHEN** the player turns Wild Surge on and later advances its die with `+`
- **THEN** turning it on marks 1 Stress and the use and sets the die to 1, each Duality Roll the Sheet prepares adds the die's current value, no roll moves the die, and advancing it past 6 ends the mode without marking Stress

#### Scenario: Wild Surge reaches a rest
- **WHEN** the character completes either a Short Rest or Long Rest
- **THEN** Wild Surge's mode and die clear while its once-per-Long-Rest usage refreshes only when the completed rest is Long

#### Scenario: Thorn Skin spends selected tokens
- **WHEN** Thorn Skin has 3 Current Tokens and the player confirms spending 2
- **THEN** Current Tokens becomes 1, Tokens Spent resets to 0, and the card stages a sourced `2d6` Feature Roll without reducing incoming damage or damaging an attacker

#### Scenario: Thorn Skin activates
- **WHEN** the highest available Spellcast trait value is 3 and the player confirms Thorn Skin's activation
- **THEN** exactly 1 Hope is spent, the correctable once-per-rest use is marked, and Current Tokens becomes 3

#### Scenario: Thorn Skin corrects an accidental token change
- **WHEN** the player mistakenly reduces Current Tokens after activation
- **THEN** the active card's bounded `+` control can restore the token without spending Hope again or changing the once-per-rest check

#### Scenario: Thorn Skin has no positive Spellcast trait
- **WHEN** the highest available Spellcast trait value is 0 or lower and the player confirms activation
- **THEN** Current Tokens becomes 1 under the documented player-favorable adjudication

#### Scenario: Disintegration Wave selects three targets
- **WHEN** the player sets the transient target count to 3 and confirms the feature's Stress action
- **THEN** exactly 3 Stress is marked atomically, the Long Rest use can be marked, and no target identity or defeat state is persisted

#### Scenario: Safe Haven is used before downtime exists
- **WHEN** the player spends 2 Hope and enables the `Resting` reminder
- **THEN** the card preserves that correctable reminder without adding or selecting a downtime move

### Requirement: Trait and weapon rolls use shared Character Sheet controls
A Domain feature that calls for an Agility, Strength, Finesse, Instinct, Presence, or Knowledge Roll SHALL preserve the roll instruction and stated Difficulty without declaring a duplicate card roll action. A Domain feature that calls for an ordinary equipped-weapon attack SHALL use the corresponding Equipment attack control. Player-owned costs or marks surrounding either roll SHALL remain separate confirmed feature actions at the decision windows stated by the SRD. A feature whose rule makes its own attack with a stated trait and deals its own damage MAY offer that Attack Roll beside its Damage Roll: it is an Attack Roll of the card, not the character's ordinary Trait Roll. As an owner-approved exception, a feature whose rule changes how a Trait Roll is built MAY prepare that roll from its card; Sage-Touched's doubled Agility or Instinct is the reviewed case.

#### Scenario: Ground Pound calls for a Strength Roll
- **WHEN** Ground Pound is curated
- **THEN** its feature keeps its Hope cost, its Attack Roll with Strength, and its `4d10+8` physical Damage Roll as separate sourced actions, duplicates no ordinary Strength Trait Roll, and offers no control for the GM's Reaction Roll

#### Scenario: Sage-Touched prepares a doubled roll
- **WHEN** Sage-Touched is curated
- **THEN** its once-per-rest action lets the player pick Agility or Instinct and requests a Duality Roll at double that trait, while its Spellcast bonus stays behind the Natural Environment toggle

### Requirement: Derived token features share one correctable pattern
Uncanny Disguise and Invisibility SHALL initialize correctable tokens to the higher of 1 or the highest available Spellcast trait value when their explicitly confirmed activation occurs. Invisibility SHALL expose Spellcast Roll (10) before its separate Mark 1 Stress activation; Uncanny Disguise SHALL expose Mark 1 Stress without inventing a Spellcast Roll. Restoration SHALL reset its correctable tokens after each completed Long Rest to the same resolved value. Spellcharge SHALL expose correctable Current Tokens from zero through that same resolved capacity while leaving token gains from incoming magic damage under player control. Its transient Spend Tokens selection SHALL be bounded by Current Tokens, and one `Spend Tokens and Roll` action SHALL atomically remove the selection, request the same number of d6s as a sourced Feature Roll, and reset the selection to zero. Those dice are added by the player to another roll: they SHALL NOT be a Damage Roll and SHALL take no bonus. None of these features SHALL store a target or automatically apply disguise, invisibility, healing, conditions, ailments, advantage, or incoming-damage triggers.

#### Scenario: Invisibility is confirmed after its roll
- **WHEN** the player confirms Invisibility after its Spellcast Roll and the highest available Spellcast trait value is 3
- **THEN** exactly 1 Stress is marked and its correctable token state becomes 3 without storing the invisible creature

#### Scenario: Restoration completes a Long Rest
- **WHEN** Restoration has 1 token remaining, the highest available Spellcast trait value is 4, and a Long Rest completes
- **THEN** its token state resets to 4 instead of adding 4 or preserving the previous token

#### Scenario: Spellcharge spends damage dice
- **WHEN** the player confirms spending 2 Spellcharge tokens for a successful attack
- **THEN** exactly 2 tokens are removed, one sourced `2d6` Feature Roll with no bonus is requested, Spend Tokens resets to zero, and no Damage Roll, target, or adversary mutation is created

### Requirement: Midnight manifest completely curates its canonical features
The Midnight manifest SHALL exactly cover all 21 canonical Midnight features. It SHALL represent explicit current-character resources, usages, correctable trackers, sourced rolls, selected-token Feature Rolls, Damage Rolls, Duality transformations, charged reminders, and typed immunity declarations while leaving scene lighting, positions, targets, summoned spirits, external conditions, GM Countdowns, GM Fear, and external damage application in official text.

#### Scenario: Midnight Spirit rolls damage
- **WHEN** the highest available Spellcast trait is 0 or lower
- **THEN** Midnight Spirit requests at least `1d6` magic Damage Roll after its sourced Spellcast Roll

#### Scenario: Chokehold rolls extra damage
- **WHEN** the player invokes Chokehold's approved damage control
- **THEN** the feature requests one sourced `2d6` Feature Roll with no bonus, which the player adds to the damage, without selecting or mutating a target

#### Scenario: Midnight-Touched is active
- **WHEN** four or more Midnight cards are in the Loadout
- **THEN** the feature exposes its editable once-per-rest use and the Gain 1 Hope action available at 0 Hope, and leaves the GM's Fear, Fear Die damage, qualifying success, and GM consequences in the complete official text

#### Scenario: Spellcharge spends selected tokens
- **WHEN** Spellcharge has 4 current tokens and the player confirms spending 3
- **THEN** exactly 3 tokens are removed, one sourced `3d6` Feature Roll with no bonus is requested, and the selected amount resets to zero without creating a Damage Roll

#### Scenario: Night Terror rolls selected dice
- **WHEN** the player selects 5 stolen-Fear dice
- **THEN** the feature requests one sourced `5d6` Damage Roll while its correctable Long Rest use remains independently controlled

#### Scenario: Twilight Toll spends selected tokens
- **WHEN** Twilight Toll has 4 current tokens and the player confirms spending 3
- **THEN** exactly 3 tokens are removed, one sourced `3d12` Feature Roll with no bonus is requested, and the selected amount resets to zero without storing the target

#### Scenario: Specter of The Dark is corrected
- **WHEN** the player turns the Spectral declaration off after its narrative ending or to correct an accidental activation
- **THEN** the physical-immunity warning stops immediately and the prior Stress mark is not automatically cleared

#### Scenario: Midnight is declared audited
- **WHEN** `midnight` is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 21 SRD feature identifiers and every manual feature has a nonempty rationale

Enforcement against authoritative typed incoming damage remains deferred to the single runtime-owned typed-damage-immunity TODO; this domain requirement defines only the sourced declarations and their lifecycles.

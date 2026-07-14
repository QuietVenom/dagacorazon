## ADDED Requirements

### Requirement: Domain curation is explicit and incremental
The Domain catalog SHALL support one authoritative curation manifest per domain keyed by canonical card and feature identifiers. A domain SHALL count as audited only when its manifest exactly covers every feature parsed for that domain from the canonical SRD, assigns `structured`, `partial`, or intentional `manual` coverage to each feature, and supplies a nonempty rationale for every intentional `manual` feature. Unreviewed legacy fallback content SHALL NOT count as audited.

#### Scenario: A domain increment omits one SRD feature
- **WHEN** a domain is declared audited but its curation manifest omits or adds a card feature
- **THEN** catalog generation fails with the unmatched canonical feature identifier

### Requirement: Domain automation remains a player-owned tabletop aid
Domain features SHALL automate only deterministic current-character statistics and explicitly confirmed player-owned resources, usages, marks, modes, or sourced rolls. Official text SHALL remain the sole representation for narrative permissions, contextual advantage or disadvantage, temporary situational bonuses, ordinary generic-dice choices, movement, positioning, allies, adversaries, conditions, target selection, GM decisions, and external damage resolution.

#### Scenario: A feature grants contextual advantage
- **WHEN** an audited Domain feature grants advantage only in a described situation
- **THEN** the feature preserves the official rule as intentional guidance and exposes no automatic advantage state or card-specific roll control

### Requirement: Trait and weapon rolls use shared Character Sheet controls
A Domain feature that calls for an Agility, Strength, Finesse, Instinct, Presence, or Knowledge Roll SHALL preserve the roll instruction and stated Difficulty without declaring a duplicate card roll action. A Domain feature that calls for an ordinary equipped-weapon attack SHALL use the corresponding Equipment attack control. Player-owned costs or marks surrounding either roll SHALL remain separate confirmed feature actions at the decision windows stated by the SRD.

#### Scenario: Ground Pound calls for a Strength Roll
- **WHEN** Ground Pound is curated
- **THEN** its feature exposes no Strength Roll card action, preserves the instruction in official text, and keeps its Hope cost and unique damage roll as separate sourced actions

### Requirement: Spell and Grimoire features own their Spellcast controls
A Spell card's spell feature and every individual spell feature parsed from a Grimoire SHALL be eligible to expose its own sourced Spellcast Roll. When the same spell defines an attack and canonical damage, the feature SHALL expose its Spellcast attack and damage expression as one sourced spell attack profile analogous to a weapon profile. Completing either roll SHALL NOT confirm success, choose targets, apply external damage, or trigger another action automatically.

#### Scenario: Grimoire contains several spells
- **WHEN** a Grimoire contains two attack spells and one non-attack spell
- **THEN** each attack spell can expose its own Spellcast and damage controls while the non-attack spell receives no invented attack profile

### Requirement: Spellcast, Feature, and Damage Rolls remain distinct
A Domain spell SHALL classify each sourced roll according to its SRD purpose. A Spellcast Roll SHALL use Duality Dice and an explicitly selected available Spellcast trait; a Feature Roll SHALL use the auxiliary dice expression defined by the feature; and a Damage Roll SHALL use the spell or feature's canonical damage expression. A Feature Roll SHALL be exposed only when its result participates in a feature-specific procedure, not merely because generic dice are mentioned. Situational extra dice, rerolls, advantage, disadvantage, and temporary roll bonuses SHALL remain visible guidance unless a separately approved integration mutates reliable player-owned state.

#### Scenario: Ground Pound defines unique damage
- **WHEN** the player reaches Ground Pound's damage window
- **THEN** the card can request `4d10+8` damage with Ground Pound provenance without exposing the preceding Strength or GM Reaction Rolls

#### Scenario: Banish derives a rule-facing Difficulty
- **WHEN** Banish performs its Feature Roll after a confirmed successful Spellcast Roll
- **THEN** it rolls a number of d20s equal to the higher of `1` or the highest available Spellcast trait value and offers the highest result as a correctable Difficulty without making the GM's Reaction Roll

### Requirement: Domain actions preserve distinct decision windows
Costs, uses, rolls, and state changes SHALL share one atomic action only when the SRD places them in the same player decision window. A roll result SHALL never activate a Domain feature, spend a resource, consume a use, or mutate card state without a separate explicit player invocation.

#### Scenario: Cost precedes table resolution
- **WHEN** a feature spends Hope before a player roll and offers damage only after a later GM-controlled reaction
- **THEN** the Hope spend and damage roll are separate actions and neither action resolves the intervening table events

### Requirement: Equivalent Domain state uses shared semantic primitives
Domain features SHALL use the shared `tokens`, `dicePool`, `storedResults`, `stepDie`, `usage`, `toggle`, `mode`, `selectedValue`, and bounded opaque `textNote` primitives according to their rules meaning. They SHALL use the shared state mutation and lifecycle paths, remain player-correctable within resolved bounds while active, and SHALL NOT introduce card-named copies of equivalent runtime or UI behavior.

#### Scenario: Two cards hold ordinary tokens
- **WHEN** two curated Domain features each store indistinguishable bounded tokens
- **THEN** both use the same token state contract and generic controls even when their capacity expressions and lifecycle resets differ

### Requirement: Reviewed complex features use minimal shared controls
The foundation SHALL encode the agreed player-aid boundary for its reviewed complex Domain examples. Sigil of Retribution SHALL expose only a token counter capped by character Level. Thorn Skin SHALL expose visible correctable once-per-rest usage, Spend 1 Hope activation, Current Tokens initialized and capped by the higher of 1 or the highest available Spellcast trait value, bounded `−/+` corrections, a transient Tokens Spent selection, and a sourced `Nd6` Feature Roll after confirmed token spending; a completed Short or Long Rest SHALL clear its use and tokens. Wild Surge SHALL expose once-per-Long-Rest usage, Mark 1 Stress, and a player-correctable counter from 0 through 6 that clears on a completed Short or Long Rest, without automatically modifying rolls or marking overflow Stress. Safe Haven SHALL expose Spend 2 Hope and a correctable `Resting` reminder without downtime effects. Disintegration Wave SHALL expose its Spellcast Roll, transient target count, matching confirmed Stress cost, and once-per-Long-Rest usage without persisting targets. Banish SHALL expose its Spellcast Roll, a derived-count Feature Roll of at least `1d20`, correctable Difficulty and `Banished` reminder, and once-per-rest usage without storing an adversary identity.

#### Scenario: Sigil of Retribution reaches its Level limit
- **WHEN** its token counter equals the current character Level
- **THEN** the shared token control rejects another token and offers no card-specific d8 roll action

#### Scenario: Wild Surge counter changes
- **WHEN** the player activates or advances Wild Surge
- **THEN** the player explicitly marks Stress and corrects the 0–6 counter while the card performs no automatic roll bonus or additional Stress mutation

#### Scenario: Wild Surge reaches a rest
- **WHEN** the character completes either a Short Rest or Long Rest
- **THEN** Wild Surge's counter clears while its once-per-Long-Rest usage refreshes only when the completed rest is Long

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

### Requirement: Multiclass Spellcast choices are never silently collapsed
When a character has Foundation Cards with different Spellcast traits, Domain Spellcast Rolls SHALL accept the player's choice among the available canonical traits for that roll. As an explicit player-favorable project adjudication for an ambiguity not resolved by the SRD, a non-roll Domain value derived from “your Spellcast trait” SHALL use the highest available Spellcast trait value and SHALL NOT depend on Foundation Card order.

#### Scenario: Multiclass character casts a Domain spell
- **WHEN** the character has two different available Spellcast traits
- **THEN** the Spellcast Roll uses the trait explicitly selected for that roll rather than array or acquisition order

#### Scenario: Multiclass character activates Thorn Skin
- **WHEN** the character's available Spellcast trait values are 2 and 3
- **THEN** Thorn Skin initializes and caps Current Tokens at 3 regardless of Foundation Card order

### Requirement: Derived token features share one correctable pattern
Uncanny Disguise and Invisibility SHALL initialize correctable tokens to the higher of 1 or the highest available Spellcast trait value when their explicitly confirmed activation occurs. Invisibility SHALL expose Spellcast Roll (10) before its separate Mark 1 Stress activation; Uncanny Disguise SHALL expose Mark 1 Stress without inventing a Spellcast Roll. Restoration SHALL reset its correctable tokens after each completed Long Rest to the same resolved value. Spellcharge SHALL use the same resolved capacity while leaving token gains from incoming magic damage under player control. None of these features SHALL store a target or automatically apply disguise, invisibility, healing, conditions, ailments, advantage, or incoming-damage triggers.

#### Scenario: Invisibility is confirmed after its roll
- **WHEN** the player confirms Invisibility after its Spellcast Roll and the highest available Spellcast trait value is 3
- **THEN** exactly 1 Stress is marked and its correctable token state becomes 3 without storing the invisible creature

#### Scenario: Restoration completes a Long Rest
- **WHEN** Restoration has 1 token remaining, the highest available Spellcast trait value is 4, and a Long Rest completes
- **THEN** its token state resets to 4 instead of adding 4 or preserving the previous token

#### Scenario: Spellcharge spends damage dice
- **WHEN** the player confirms spending 2 Spellcharge tokens for a successful attack
- **THEN** exactly 2 tokens are removed and the card displays `Add 2d6 to the Damage Roll` without creating a separate Feature Roll or modifying an adversary

### Requirement: Confusing Aura tracks layers without resolving attacks
Confusing Aura SHALL expose Spellcast Roll (14), correctable once-per-Long-Rest usage, a correctable active-layer counter initialized to 1 after explicit success confirmation, and a variable confirmed action that marks N Stress and adds N layers atomically. It SHALL expose a sourced Feature Roll of one d6 per active layer, while layer removal, spell ending, attack failure, and incoming damage remain explicit player corrections or table resolution.

#### Scenario: Confusing Aura adds two layers
- **WHEN** the player confirms marking 2 Stress after successful activation
- **THEN** exactly 2 Stress is marked and the layer counter increases by 2 without rolling dice or resolving an attack

#### Scenario: Confusing Aura checks four layers
- **WHEN** its active-layer counter is 4 and the player invokes the check
- **THEN** the card requests a sourced `4d6` Feature Roll and does not automatically decrement layers or cancel incoming damage

### Requirement: Cross-feature spells stop at current-character aids
Invigoration SHALL accept a selected Hope amount, atomically spend it, and request the same number of d6 as a sourced Feature Roll; any usage restoration after a 6 SHALL remain a manual correction. Copycat SHALL expose correctable once-per-Long-Rest usage, accept a transient copied-card Level from 1 through 8, atomically spend half that Level in Hope rounded up, and store only a bounded editable text note naming the mimicked card or feature. It SHALL NOT inspect another player's Loadout or copy card definitions, state, actions, or mechanics.

#### Scenario: Invigoration rolls with three Hope
- **WHEN** the player confirms spending 3 Hope for Invigoration
- **THEN** exactly 3 Hope is spent and a sourced `3d6` Feature Roll is requested without restoring any usage automatically

#### Scenario: Copycat records a Level 7 card
- **WHEN** the player enters Level 7, confirms Copycat, and records a mimicked card name
- **THEN** 4 Hope is spent, the Long Rest use is marked, and only the editable name note is persisted

### Requirement: Minimal spells expose only approved player controls
Resurrection SHALL expose Spellcast Roll (20) followed by a sourced `1d6` Feature Roll and SHALL leave success consequences, permanent Vault movement, and the one-week failure restriction in official text. Natural Familiar SHALL expose repeatable Spend 1 Hope, Mark 1 Stress, and Spellcast Roll controls while preserving summoning, optional flight, duration, position, commands, and situational damage as official text without an auxiliary familiar record or active-state automation. Create Construct SHALL expose Spend 1 Hope, its command Spellcast Roll, and its fixed `2d10+3` Physical Damage Roll while preserving the construct as official narrative text without an active toggle, entity record, derived statistics, Hit Points, position, or autonomous behavior.

#### Scenario: Resurrection rolls its follow-up die
- **WHEN** the player invokes Resurrection's follow-up after its Spellcast Roll
- **THEN** the card requests `1d6` and does not move itself, start a cooldown, or mutate another creature

#### Scenario: Natural Familiar uses player resources
- **WHEN** the player invokes its Hope or Stress control
- **THEN** exactly the confirmed current-character resource changes and no familiar state or external consequence is created

#### Scenario: Create Construct attacks
- **WHEN** the player invokes Create Construct's attack damage control
- **THEN** the card requests sourced `2d10+3` Physical damage without creating a construct entity, resolving its command Spellcast Roll, or applying damage externally

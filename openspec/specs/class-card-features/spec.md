# Class Card Features

## Purpose

Define the curated automation boundary and canonical behavior for every feature on the nine official Class Cards.
## Requirements
### Requirement: Every official Class feature is explicitly curated
The catalog SHALL include the 24 features from the nine official Class Cards and SHALL explicitly classify each feature as `structured`, `partial`, or intentional `manual`. Every feature SHALL be re-audited against the canonical SRD and the current explicit-confirmation, player-owned-state, no-adversary boundary. Curated mechanics SHALL be independent of localized rules text, and validation SHALL reject a manual classification without a rationale or an executable mechanic that depends on unverified narrative, ally, or adversary state.

#### Scenario: Validate Class feature coverage
- **WHEN** the generated card catalog is checked
- **THEN** all 24 official Class features have an explicit reviewed classification, valid owned mechanics or an intentional manual rationale, and no executable adversary target

### Requirement: Bard features manage Hope and Rally Dice
Make a Scene SHALL spend 3 Hope after player confirmation and SHALL leave its adversary Difficulty consequence only in visible official text. Rally SHALL expose exactly one player-owned Rally Die Feature Roll at its resolved `d6`, `d8`, or `d10` size. Rolling the Rally Die SHALL be free: it SHALL NOT consume the once-per-session use and SHALL NOT be unavailable because the use is marked. The once-per-session use SHALL be its own correctable check box, which the player marks when giving out the dice and which refreshes when a new session starts. Rally SHALL NOT store a separate die or pool, choose a destination, transform another roll, clear Stress, or interpret the result. Every permitted application of the die and every ally Rally Die SHALL remain complete official guidance without persisted ally state.

#### Scenario: Bard uses Make a Scene
- **WHEN** the Bard confirms Make a Scene with at least 3 Hope
- **THEN** exactly 3 Hope is spent and no adversary Difficulty or target state is created

#### Scenario: Bard rolls their Rally Die
- **WHEN** a Level 5 Bard invokes their Rally Die
- **THEN** the runtime requests one sourced `1d8` Feature Roll, leaves the session use as it was, and does not select or apply a destination

#### Scenario: Rally Die is rolled after the use is marked
- **WHEN** Rally's once-per-session use is already marked and the Bard invokes the Rally Die
- **THEN** the roll is requested and the use stays marked

#### Scenario: Bard gives allies Rally Dice
- **WHEN** the Bard gives out Rally Dice for the current session
- **THEN** the player marks the once-per-session check box, and ally Rally Dice remain visible instructions without persisted ally records

### Requirement: Druid features preserve the Beastform boundary
Evolution SHALL spend 3 Hope, record the selected temporary trait bonus, and enter an eligible canonical Beastform without marking the normal entry Stress. Beastform SHALL validate normal and Hybrid costs, store the canonical active selection, project player-owned statistics, attack data, restrictions, and curated form features, and clear derived state on explicit or qualifying automatic exits. External, positional, ally, adversary, and GM-owned consequences SHALL remain partial or manual. Wildtouch SHALL remain manual.

#### Scenario: Evolution enters Beastform
- **WHEN** the Druid has sufficient Hope and selects an eligible Beastform and trait
- **THEN** 3 Hope is spent, no normal entry Stress is marked, and the selected form statistics and +1 Evolution trait are projected with source provenance

#### Scenario: Druid drops out after marking the last Hit Point
- **WHEN** the transformed Druid marks their last Hit Point
- **THEN** the Beastform mode and Evolution trait bonus are cleared while marked Armor Slots remain unchanged

### Requirement: Guardian features automate self-owned defensive state
Frontline Tank SHALL spend 3 Hope to clear up to 2 marked Armor Slots. Unstoppable SHALL expose one action, Become Unstoppable, which turns the mode on, sets its level-appropriate step die to 1, and marks its once-per-Long-Rest use. The die SHALL advance only when the player advances it with the die's own correction control; the Sheet SHALL NOT require a damage roll or ask what it marked. Unstoppable SHALL end when the step would exceed its maximum, when the player turns the mode off with the mode's own control, when the scene ends, or when any rest completes. The die's bonus to damage rolls, the reduced severity of incoming physical damage, and the Restrained and Vulnerable immunity change no state the Sheet holds: they SHALL remain complete official text with the die's current value visible, and SHALL NOT be offered as actions. Unstoppable SHALL NOT offer a separate action that only repeats the die's or the mode's own control.

#### Scenario: Damage roll alone does not advance Unstoppable
- **WHEN** the Guardian completes an outgoing damage roll but does not advance the Unstoppable Die
- **THEN** the Unstoppable Die and all card state remain unchanged

#### Scenario: Unstoppable advances after damage
- **WHEN** the Guardian advances the Unstoppable Die with its control, with no damage roll recorded in the app and the die below its maximum
- **THEN** the Unstoppable Die advances by one without storing or mutating the target

#### Scenario: Unstoppable offers one action
- **WHEN** the Guardian card is shown on the Sheet
- **THEN** Unstoppable offers Become Unstoppable only, beside its mode, its die, and its use, each correctable with its own control

#### Scenario: Unstoppable exceeds its maximum
- **WHEN** a qualifying advance would exceed the Unstoppable Die maximum
- **THEN** Unstoppable ends and its step die and sourced effects are cleared

#### Scenario: Unstoppable clears when a rest completes
- **WHEN** a Short or Long Rest completes while Unstoppable is active
- **THEN** the Unstoppable mode ends and its step die resets to its initial face

### Requirement: Ranger features combine player automation with external targets
Hold Them Off SHALL spend 3 Hope only when the player invokes it, without requiring a recorded attack, and SHALL leave additional adversary attacks to player and GM resolution. Ranger's Focus SHALL spend 1 Hope through an explicit feature workflow and store only the owner's active Focus mode when the player invokes it; the focused creature SHALL not be identified or persisted. The explicit reroll option SHALL end Focus when invoked; it SHALL transform a linked attack roll when one exists and otherwise report the reroll for the player to make.

#### Scenario: Ranger activates Hold Them Off
- **WHEN** the Ranger invokes Hold Them Off with no attack recorded in the app and spends 3 Hope
- **THEN** no additional adversary target, attack, damage, or condition state is created

#### Scenario: Successful roll does not automatically create Focus
- **WHEN** a Ranger completes a successful attack without invoking Ranger's Focus
- **THEN** Hope and Focus state remain unchanged

#### Scenario: Ranger ends Focus to reroll
- **WHEN** the Ranger chooses to end Focus to reroll and an attack roll made in the app is linked
- **THEN** Focus clears and a sourced replacement Duality Roll is returned without a persisted target

#### Scenario: Ranger ends Focus with physical dice
- **WHEN** the Ranger chooses to end Focus to reroll and no roll is linked
- **THEN** Focus clears and the reroll is reported for the player to make

### Requirement: Rogue features track temporary defense and contextual damage
Rogue's Dodge SHALL spend 3 Hope and add +2 Evasion until the next successful incoming attack or the next rest. Cloaked SHALL expose a player-controlled contextual mode and SHALL remain partial because visibility cannot be verified.

#### Scenario: Rogue's Dodge expires on a hit
- **WHEN** an incoming attack succeeds while the Rogue's Dodge modifier is active
- **THEN** that attack resolves against the increased Evasion and the sourced modifier expires afterward

### Requirement: Seraph features manage Prayer Dice and partial ally effects
Life Support SHALL spend 3 Hope after confirmation and SHALL leave the ally Hit Point clear as unresolved guidance. Prayer Dice SHALL generate and store session-start d4 results using the resolved Spellcast trait count and SHALL clear unspent results at session end. The stored dice SHALL be the feature's only control: the player removes the die they spend and adds or removes dice to correct the pool, within its resolved capacity. The feature SHALL declare no action: adding a spent die's value to a roll, reducing incoming damage, gaining Hope, and aiding an ally SHALL remain in the official text, and the player applies them by hand with the Sheet's ordinary controls.

#### Scenario: Seraph spends a Prayer Die
- **WHEN** the Seraph removes one stored Prayer Die
- **THEN** that exact stored value leaves the pool and Hope, Stress, Hit Points, and every roll are unchanged

#### Scenario: Seraph gains Hope from a Prayer Die
- **WHEN** the Seraph spends a die to gain Hope
- **THEN** the player removes the die and raises Hope by its value with the Hope control, within the Hope maximum

#### Scenario: Seraph corrects the pool
- **WHEN** a die was removed by mistake
- **THEN** the player can add a die of that value back, up to the pool's resolved capacity

#### Scenario: No Prayer Dice actions
- **WHEN** the Seraph card is inspected
- **THEN** it shows the official text and the stored dice, and no action to apply a die to a roll, to damage, to Hope, or to an ally

### Requirement: Sorcerer features execute rolls and card movement where owned
Volatile Magic SHALL spend 3 Hope to reroll selected dice from the character's qualifying magic attack damage roll. Arcane Sense SHALL remain manual. Minor Illusion SHALL request its Difficulty 10 Spellcast Roll and return the illusion consequence as partial. Channel Raw Power SHALL be usable once per Long Rest, move one eligible Domain Card from Loadout to Vault, and apply the selected Hope gain or sourced spell damage bonus based on card level.

#### Scenario: Channel Raw Power gains Hope
- **WHEN** the Sorcerer selects an eligible active Domain Card and the Hope alternative
- **THEN** the card moves to Vault atomically and the Sorcerer gains Hope equal to its level up to capacity

#### Scenario: Channel Raw Power cannot move the card
- **WHEN** the selected Domain Card cannot enter the Vault
- **THEN** neither the card movement, usage, Hope, nor damage enhancement is applied

### Requirement: Warrior features automate persistent player modifiers
No Mercy SHALL spend 3 Hope and add +1 to the character's attack rolls until the next rest. Attack of Opportunity SHALL remain visible player/GM-resolved rules text because its movement, target, damage, and success choices are not Character Sheet state. Combat Training SHALL apply its bonus equal to the character's Level as an always-on modifier of physical damage: the Sheet SHALL add it to every physical damage it shows or rolls (a weapon, a Beastform attack, a card's physical Damage Roll), SHALL NOT add it to magic damage, and SHALL NOT offer a control to apply it.

#### Scenario: Combat Training modifies physical damage
- **WHEN** a Level 10 Warrior has a physical weapon whose damage is d10+3
- **THEN** the weapon's damage reads with one flat modifier of +13 and the card offers no Combat Training control

#### Scenario: Combat Training leaves magic damage alone
- **WHEN** the same Warrior equips a weapon that deals magic damage
- **THEN** its damage does not include the Level

#### Scenario: Warrior uses Attack of Opportunity
- **WHEN** an adversary attempts to leave Melee range
- **THEN** the Character Sheet creates no adversary target or result and the player and GM resolve the reaction from the visible feature text

### Requirement: Wizard features separate external magic from owned triggers
Not This Time SHALL spend 3 Hope after explicit confirmation and SHALL leave the adversary reroll to the GM without emitting or mutating an adversary result. Prestidigitation SHALL remain manual. Strange Patterns SHALL retain its player-owned selected number and explicitly confirmed Hope-gain or Stress-clear options.

#### Scenario: Wizard uses Not This Time
- **WHEN** the Wizard confirms the feature and can spend 3 Hope
- **THEN** exactly 3 Hope is spent while the adversary attack or damage roll remains entirely GM-owned

#### Scenario: Strange Patterns matches a Duality Die
- **WHEN** the Wizard invokes Strange Patterns, with or without a roll made in the app
- **THEN** exactly one chosen Hope-gain or Stress-clear result is applied within its bounds, and the Sheet does not check the dice

#### Scenario: Strange Patterns number changes outside Long Rest
- **WHEN** the player attempts to change the selected number without a Long Rest change window
- **THEN** the runtime rejects the change and preserves the previous selection

### Requirement: Rogue Sneak Attack remains player-confirmed guidance
The Character Sheet SHALL derive and display the character's canonical Tier from their Level. Sneak Attack SHALL preserve its complete official rule text, but SHALL NOT automatically add or roll its contextual damage dice. The player SHALL confirm whether Cloaked or ally positioning applies and manually add a number of d6 equal to the displayed Tier.

#### Scenario: Rogue consults Sneak Attack damage
- **WHEN** a Level 5 Rogue reviews Sneak Attack after a qualifying successful attack
- **THEN** the sheet displays Tier 3 and the official Sneak Attack text without creating an executable damage action


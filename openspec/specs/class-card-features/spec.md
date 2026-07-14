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
Make a Scene SHALL spend 3 Hope after player confirmation and SHALL leave its adversary Difficulty consequence only in visible official text. Rally SHALL expose exactly one player-owned Rally Die Feature Roll at its resolved `d6`, `d8`, or `d10` size and SHALL consume one correctable use per session when invoked. Rally SHALL NOT store a separate die or pool, choose a destination, transform another roll, clear Stress, or interpret the result. Every permitted application of the die and every ally Rally Die SHALL remain complete official guidance without persisted ally state.

#### Scenario: Bard uses Make a Scene
- **WHEN** the Bard confirms Make a Scene with at least 3 Hope
- **THEN** exactly 3 Hope is spent and no adversary Difficulty or target state is created

#### Scenario: Bard rolls their Rally Die
- **WHEN** a Level 5 Bard invokes their available Rally Die
- **THEN** the runtime requests one sourced `1d8` Feature Roll, marks only the correctable session use, and does not select or apply a destination

#### Scenario: Rally is used again in one session
- **WHEN** Rally's once-per-session use is already marked
- **THEN** the runtime rejects another activation until a new session starts

#### Scenario: Bard gives allies Rally Dice
- **WHEN** Rally is activated for the current session
- **THEN** the owner receives their sourced Rally Die Feature Roll and ally Rally Dice remain visible instructions without persisted ally records

### Requirement: Druid features preserve the Beastform boundary
Evolution SHALL spend 3 Hope, record the selected temporary trait bonus, and enter an eligible canonical Beastform without marking the normal entry Stress. Beastform SHALL validate normal and Hybrid costs, store the canonical active selection, project player-owned statistics, attack data, restrictions, and curated form features, and clear derived state on explicit or qualifying automatic exits. External, positional, ally, adversary, and GM-owned consequences SHALL remain partial or manual. Wildtouch SHALL remain manual.

#### Scenario: Evolution enters Beastform
- **WHEN** the Druid has sufficient Hope and selects an eligible Beastform and trait
- **THEN** 3 Hope is spent, no normal entry Stress is marked, and the selected form statistics and +1 Evolution trait are projected with source provenance

#### Scenario: Druid drops out after marking the last Hit Point
- **WHEN** the transformed Druid marks their last Hit Point
- **THEN** the Beastform mode and Evolution trait bonus are cleared while marked Armor Slots remain unchanged

### Requirement: Guardian features automate self-owned defensive state
Frontline Tank SHALL spend 3 Hope to clear up to 2 marked Armor Slots. Unstoppable SHALL activate once per Long Rest with its level-appropriate step die, add its current value to an explicitly connected owner damage roll, reduce incoming physical damage severity for the owner, and end when the step would exceed its maximum, the scene ends, or any rest completes. The die SHALL advance only after the player confirms that a qualifying damage roll marked at least one target Hit Point; Restrained and Vulnerable immunity SHALL remain visible guidance until the sheet owns condition state.

#### Scenario: Damage roll alone does not advance Unstoppable
- **WHEN** the Guardian completes an outgoing damage roll but does not confirm that it marked at least one target Hit Point
- **THEN** the Unstoppable Die and all card state remain unchanged

#### Scenario: Unstoppable advances after damage
- **WHEN** the Guardian confirms that the connected damage roll marked at least one target Hit Point and the die is below its maximum
- **THEN** the Unstoppable Die advances by one without storing or mutating the target

#### Scenario: Unstoppable exceeds its maximum
- **WHEN** a qualifying advance would exceed the Unstoppable Die maximum
- **THEN** Unstoppable ends and its step die and sourced effects are cleared

#### Scenario: Unstoppable clears when a rest completes
- **WHEN** a Short or Long Rest completes while Unstoppable is active
- **THEN** the Unstoppable mode ends and its step die resets to its initial face

### Requirement: Ranger features combine player automation with external targets
Hold Them Off SHALL spend 3 Hope only after the player confirms a qualifying successful weapon attack and SHALL leave additional adversary attacks to player and GM resolution. Ranger's Focus SHALL spend 1 Hope through an explicit feature workflow and store only the owner's active Focus mode after the player confirms success; the focused creature SHALL not be identified or persisted. The explicit reroll option MAY transform the owner's linked failed attack roll only after the player confirms it was against their Focus.

#### Scenario: Ranger activates Hold Them Off
- **WHEN** the Ranger confirms a successful weapon attack and spends 3 Hope
- **THEN** no additional adversary target, attack, damage, or condition state is created

#### Scenario: Successful roll does not automatically create Focus
- **WHEN** a Ranger completes a successful attack without invoking Ranger's Focus
- **THEN** Hope and Focus state remain unchanged

#### Scenario: Ranger ends Focus to reroll
- **WHEN** the Ranger confirms a failed attack was against their Focus and chooses to end the feature
- **THEN** Focus clears and a sourced replacement Duality Roll is returned without a persisted target

### Requirement: Rogue features track temporary defense and contextual damage
Rogue's Dodge SHALL spend 3 Hope and add +2 Evasion until the next successful incoming attack or the next rest. Cloaked SHALL expose a player-controlled contextual mode and SHALL remain partial because visibility cannot be verified.

#### Scenario: Rogue's Dodge expires on a hit
- **WHEN** an incoming attack succeeds while the Rogue's Dodge modifier is active
- **THEN** that attack resolves against the increased Evasion and the sourced modifier expires afterward

### Requirement: Seraph features manage Prayer Dice and partial ally effects
Life Support SHALL spend 3 Hope after confirmation and SHALL leave the ally Hit Point clear as unresolved guidance. Prayer Dice SHALL generate and store session-start d4 results using the resolved Spellcast trait count, allow selected stored values to modify the owner's linked roll or incoming damage or to gain Hope, and clear unspent results at session end. Applying a Prayer Die to an ally SHALL remain unresolved guidance and SHALL not create ally state.

#### Scenario: Seraph gains Hope from a Prayer Die
- **WHEN** the Seraph spends one stored Prayer Die to gain Hope
- **THEN** that exact stored value is consumed and Hope increases by that value up to capacity

#### Scenario: Seraph applies Prayer Die to own roll
- **WHEN** the Seraph spends a selected stored Prayer Die on a valid linked owner roll
- **THEN** the runtime returns a sourced transformed result and consumes exactly that stored value

#### Scenario: Seraph aids an ally with Prayer Die
- **WHEN** the Seraph chooses an ally application
- **THEN** the stored value is consumed only after confirmation and the ally consequence remains a visible unresolved instruction

### Requirement: Sorcerer features execute rolls and card movement where owned
Volatile Magic SHALL spend 3 Hope to reroll selected dice from the character's qualifying magic attack damage roll. Arcane Sense SHALL remain manual. Minor Illusion SHALL request its Difficulty 10 Spellcast Roll and return the illusion consequence as partial. Channel Raw Power SHALL be usable once per Long Rest, move one eligible Domain Card from Loadout to Vault, and apply the selected Hope gain or sourced spell damage bonus based on card level.

#### Scenario: Channel Raw Power gains Hope
- **WHEN** the Sorcerer selects an eligible active Domain Card and the Hope alternative
- **THEN** the card moves to Vault atomically and the Sorcerer gains Hope equal to its level up to capacity

#### Scenario: Channel Raw Power cannot move the card
- **WHEN** the selected Domain Card cannot enter the Vault
- **THEN** neither the card movement, usage, Hope, nor damage enhancement is applied

### Requirement: Warrior features automate persistent player modifiers
No Mercy SHALL spend 3 Hope and add +1 to the character's attack rolls until the next rest. Attack of Opportunity SHALL remain visible player/GM-resolved rules text because its movement, target, damage, and success choices are not Character Sheet state. Combat Training SHALL continue to apply its deterministic player-owned physical damage bonus.

#### Scenario: Combat Training modifies physical damage
- **WHEN** the Warrior resolves a physical damage roll
- **THEN** the result includes a sourced bonus equal to the character's current level

#### Scenario: Warrior uses Attack of Opportunity
- **WHEN** an adversary attempts to leave Melee range
- **THEN** the Character Sheet creates no adversary target or result and the player and GM resolve the reaction from the visible feature text

### Requirement: Wizard features separate external magic from owned triggers
Not This Time SHALL spend 3 Hope after explicit confirmation and SHALL leave the adversary reroll to the GM without emitting or mutating an adversary result. Prestidigitation SHALL remain manual. Strange Patterns SHALL retain its player-owned selected number and explicitly confirmed Hope-gain or Stress-clear options.

#### Scenario: Wizard uses Not This Time
- **WHEN** the Wizard confirms the feature and can spend 3 Hope
- **THEN** exactly 3 Hope is spent while the adversary attack or damage roll remains entirely GM-owned

#### Scenario: Strange Patterns matches a Duality Die
- **WHEN** either die of a resolved Duality Roll equals the selected number
- **THEN** the Wizard may apply exactly one offered Hope-gain or Stress-clear result for that roll

#### Scenario: Strange Patterns number changes outside Long Rest
- **WHEN** the player attempts to change the selected number without a Long Rest change window
- **THEN** the runtime rejects the change and preserves the previous selection

### Requirement: Rogue Sneak Attack remains player-confirmed guidance
The Character Sheet SHALL derive and display the character's canonical Tier from their Level. Sneak Attack SHALL preserve its complete official rule text, but SHALL NOT automatically add or roll its contextual damage dice. The player SHALL confirm whether Cloaked or ally positioning applies and manually add a number of d6 equal to the displayed Tier.

#### Scenario: Rogue consults Sneak Attack damage
- **WHEN** a Level 5 Rogue reviews Sneak Attack after a qualifying successful attack
- **THEN** the sheet displays Tier 3 and the official Sneak Attack text without creating an executable damage action

## ADDED Requirements

### Requirement: Every official Class feature is explicitly curated
The catalog SHALL include the 24 features from the nine official Class Cards and SHALL explicitly classify each feature as `structured`, `partial`, or `manual`. Curated mechanics SHALL be declared independently of localized rules text, and manual classification SHALL be an intentional override rather than a generator default.

#### Scenario: Validate Class feature coverage
- **WHEN** the generated card catalog is checked
- **THEN** every official Class feature has an explicit automation classification and valid declared mechanics or an intentional manual rationale

### Requirement: Bard features manage Hope and Rally Dice
Make a Scene SHALL spend 3 Hope and return its temporary external-target Difficulty penalty as partial automation. Rally SHALL be usable once per session, generate the level-appropriate Rally Die for the Bard, expose self-spend options, represent ally dice as partial external results, and clear unspent dice at session end.

#### Scenario: Bard spends their Rally Die on Stress
- **WHEN** the Bard spends a stored Rally Die to clear Stress
- **THEN** the die is rolled and consumed and the resulting Stress clear is clamped to the character's marked Stress

#### Scenario: Rally is used again in one session
- **WHEN** Rally has already generated dice during the current session
- **THEN** the runtime rejects another activation until a new session starts

### Requirement: Druid features preserve the Beastform boundary
Evolution SHALL spend 3 Hope, record the selected temporary trait bonus, and return a partial Beastform transformation instruction without marking Stress. Beastform SHALL manage its active mode, entry cost, exit conditions, and player-owned restrictions while treating Beastform statistics and granted features as partial until auxiliary definitions exist. Wildtouch SHALL remain manual.

#### Scenario: Evolution enters Beastform
- **WHEN** the Druid has sufficient Hope and selects a trait and eligible Beastform
- **THEN** 3 Hope is spent, no Stress is marked, the selected +1 trait mode is recorded, and the unresolved Beastform data is presented as partial

#### Scenario: Druid drops out after marking the last Hit Point
- **WHEN** the transformed Druid marks their last Hit Point
- **THEN** the Beastform mode and Evolution trait bonus are cleared while marked Armor Slots remain unchanged

### Requirement: Guardian features automate self-owned defensive state
Frontline Tank SHALL spend 3 Hope to clear up to 2 marked Armor Slots. Unstoppable SHALL activate once per Long Rest with its level-appropriate step die, add its current value to damage, reduce physical damage severity by one threshold, prevent the character from being Restrained or Vulnerable, advance after qualifying damage, and end when the step would exceed its maximum or the scene ends.

#### Scenario: Unstoppable advances after damage
- **WHEN** the Guardian deals at least 1 Hit Point while Unstoppable and the die is below its maximum
- **THEN** the step die advances by one and subsequent qualifying damage rolls use the new value

#### Scenario: Unstoppable exceeds its maximum
- **WHEN** a qualifying advance would exceed the Unstoppable Die maximum
- **THEN** Unstoppable ends and its step die and sourced effects are cleared

### Requirement: Ranger features combine player automation with external targets
Hold Them Off SHALL spend 3 Hope only for a successful weapon attack and return partial instructions to reuse that attack roll against up to two additional in-range adversaries. Ranger's Focus SHALL spend 1 Hope, use a qualifying attack result to record one external target reference, expose its player-owned reroll option, and return target Stress and direction effects as partial instructions.

#### Scenario: Ranger ends Focus to reroll
- **WHEN** the Ranger fails an attack against the recorded Focus and chooses to end the feature
- **THEN** the Focus is cleared and a replacement Duality Roll linked to the failed roll is returned

### Requirement: Rogue features track temporary defense and contextual damage
Rogue's Dodge SHALL spend 3 Hope and add +2 Evasion until the next successful incoming attack or the next rest. Cloaked SHALL expose a player-controlled contextual mode and SHALL remain partial because visibility cannot be verified. Sneak Attack SHALL add tier d6 damage dice when Cloaked is confirmed or when the player confirms an ally is within Melee range of the target.

#### Scenario: Rogue's Dodge expires on a hit
- **WHEN** an incoming attack succeeds while the Rogue's Dodge modifier is active
- **THEN** that attack resolves against the increased Evasion and the sourced modifier expires afterward

#### Scenario: Sneak Attack context is absent
- **WHEN** the Rogue is not Cloaked and no nearby ally is confirmed
- **THEN** Sneak Attack dice are not added to the damage roll

### Requirement: Seraph features manage Prayer Dice and partial ally effects
Life Support SHALL spend 3 Hope and return a partial instruction to clear 1 Hit Point on an ally within Close range. Prayer Dice SHALL generate and store the session-start d4 results using the resolved Spellcast trait count, allow stored dice to modify player-owned damage, rolls, or Hope, return ally applications as partial instructions, and clear unspent results at session end.

#### Scenario: Seraph gains Hope from a Prayer Die
- **WHEN** the Seraph spends one stored Prayer Die to gain Hope
- **THEN** that exact stored value is consumed and Hope increases by that value up to capacity

### Requirement: Sorcerer features execute rolls and card movement where owned
Volatile Magic SHALL spend 3 Hope to reroll selected dice from the character's qualifying magic attack damage roll. Arcane Sense SHALL remain manual. Minor Illusion SHALL request its Difficulty 10 Spellcast Roll and return the illusion consequence as partial. Channel Raw Power SHALL be usable once per Long Rest, move one eligible Domain Card from Loadout to Vault, and apply the selected Hope gain or sourced spell damage bonus based on card level.

#### Scenario: Channel Raw Power gains Hope
- **WHEN** the Sorcerer selects an eligible active Domain Card and the Hope alternative
- **THEN** the card moves to Vault atomically and the Sorcerer gains Hope equal to its level up to capacity

#### Scenario: Channel Raw Power cannot move the card
- **WHEN** the selected Domain Card cannot enter the Vault
- **THEN** neither the card movement, usage, Hope, nor damage enhancement is applied

### Requirement: Warrior features automate persistent player modifiers
No Mercy SHALL spend 3 Hope and add +1 to the character's attack rolls until the next rest. Attack of Opportunity SHALL request a reaction roll with a selected trait and expose its success-dependent external choices as partial instructions. Combat Training SHALL ignore weapon burden for equipment validation and add the character's level to physical damage rolls.

#### Scenario: Combat Training modifies physical damage
- **WHEN** the Warrior resolves a physical damage roll
- **THEN** the result includes a sourced bonus equal to the character's current level

#### Scenario: Attack of Opportunity critically succeeds
- **WHEN** its linked reaction roll critically succeeds
- **THEN** the UI permits two distinct external effects to be selected and reported

### Requirement: Wizard features separate external magic from owned triggers
Not This Time SHALL spend 3 Hope and return a partial instruction for an in-range adversary to reroll an attack or damage roll. Prestidigitation SHALL remain manual. Strange Patterns SHALL store a selected number from 1 through 12, detect it on either die of the character's Duality Roll, offer Hope gain or Stress clear, and allow the selection to change on Long Rest.

#### Scenario: Strange Patterns matches a Duality Die
- **WHEN** either die of a resolved Duality Roll equals the selected number
- **THEN** the Wizard may apply exactly one offered Hope-gain or Stress-clear result for that roll

#### Scenario: Strange Patterns number changes outside Long Rest
- **WHEN** the player attempts to change the selected number without a Long Rest change window
- **THEN** the runtime rejects the change and preserves the previous selection

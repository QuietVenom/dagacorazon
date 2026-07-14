## MODIFIED Requirements

### Requirement: Bard features manage Hope and Rally Dice
Make a Scene SHALL spend 3 Hope after player confirmation and SHALL leave its adversary Difficulty consequence in visible official text without emitting an adversary target. Rally SHALL retain its player-owned usage and stored die behavior; ally applications remain unresolved table guidance.

#### Scenario: Bard uses Make a Scene
- **WHEN** the Bard confirms Make a Scene with at least 3 Hope
- **THEN** exactly 3 Hope is spent and no adversary Difficulty or target state is created

### Requirement: Ranger features combine player automation with external targets
Hold Them Off SHALL spend 3 Hope only after the player confirms a qualifying successful weapon attack and SHALL leave additional adversary attacks to player/GM resolution. Ranger's Focus SHALL spend 1 Hope and store only its player-owned active mode; the focused adversary is remembered by the player, while the character's explicit reroll option may remain linked to their own attack roll.

#### Scenario: Ranger activates Hold Them Off
- **WHEN** the Ranger confirms a successful weapon attack and spends 3 Hope
- **THEN** no additional adversary target, attack, damage, or condition state is created

### Requirement: Warrior features automate persistent player modifiers
No Mercy SHALL spend 3 Hope and add +1 to the character's attack rolls until the next rest. Attack of Opportunity SHALL remain visible player/GM-resolved rules text because its movement, target, damage, and success choices are not Character Sheet state. Combat Training SHALL continue to apply its deterministic player-owned physical damage bonus.

#### Scenario: Warrior uses Attack of Opportunity
- **WHEN** an adversary attempts to leave Melee range
- **THEN** the Character Sheet creates no adversary target or result and the player and GM resolve the reaction from the visible feature text

### Requirement: Wizard features separate external magic from owned triggers
Not This Time SHALL spend 3 Hope after explicit confirmation and SHALL leave the adversary reroll to the GM without emitting or mutating an adversary result. Prestidigitation SHALL remain manual. Strange Patterns SHALL retain its player-owned selected number and explicitly confirmed Hope-gain or Stress-clear options.

#### Scenario: Wizard uses Not This Time
- **WHEN** the Wizard confirms the feature and can spend 3 Hope
- **THEN** exactly 3 Hope is spent while the adversary attack or damage roll remains entirely GM-owned

### Requirement: Druid features preserve the Beastform boundary
Evolution SHALL spend 3 Hope, record the selected temporary trait bonus, and enter an eligible canonical Beastform without marking the normal entry Stress. Beastform SHALL validate normal and Hybrid costs, store the canonical active selection, project player-owned statistics, attack data, restrictions, and curated form features, and clear derived state on explicit or qualifying automatic exits. External, positional, ally, adversary, and GM-owned consequences SHALL remain partial or manual. Wildtouch SHALL remain manual.

#### Scenario: Evolution enters Beastform
- **WHEN** the Druid has sufficient Hope and selects an eligible Beastform and trait
- **THEN** 3 Hope is spent, no normal entry Stress is marked, and the selected form statistics and +1 Evolution trait are projected with source provenance

#### Scenario: Druid drops out after marking the last Hit Point
- **WHEN** the transformed Druid marks their last Hit Point
- **THEN** the active Beastform and Evolution trait bonus are cleared while marked Armor Slots remain unchanged

### Requirement: Rogue Sneak Attack remains player-confirmed guidance
The Character Sheet SHALL derive and display the character's canonical Tier from their Level. Sneak Attack SHALL preserve its complete official rule text, but SHALL NOT automatically add or roll its contextual damage dice. The player SHALL confirm whether Cloaked or ally positioning applies and manually add a number of d6 equal to the displayed Tier.

#### Scenario: Rogue consults Sneak Attack damage
- **WHEN** a Level 5 Rogue reviews Sneak Attack after a qualifying successful attack
- **THEN** the sheet displays Tier 3 and the official Sneak Attack text without creating an executable damage action

## ADDED Requirements

### Requirement: Character Sheet presents audited Arcana controls without spell simulation
The Character Sheet SHALL present Arcana's sourced Spellcast, Feature, and Damage Rolls, explicit Hope/Stress operations, correctable tokens/usages/reminders, and resolved bounds through shared controls. It SHALL keep locations, targets, movement, visibility, structures, conditions, reactions, chained adversaries, and external damage in the complete official text.

#### Scenario: Player inspects Unleash Chaos
- **WHEN** Unleash Chaos has 3 tokens
- **THEN** the sheet displays its Spellcast Roll, bounded Current Tokens, refill cost, selected token spend, and resulting Damage Roll without a target selector or adversary result

#### Scenario: Player inspects Counterspell
- **WHEN** Counterspell is active on the Character Sheet
- **THEN** the card displays one sourced Spellcast Roll control and complete official text, with no separate Reaction Roll, success control, or automatic Vault action

### Requirement: Character Sheet presents audited Blade controls with explicit context boundaries
The Character Sheet SHALL present Blade's confirmed resource/use controls, eligible completed-damage dice, persistent equipped-Armor effects, a correctable Frenzy mode toggle, and permanent-Vault choices through generic controls. It SHALL display the toggle's accessible active state, accessible reasons for ineligible reroll dice and Frenzy's Armor restriction, and SHALL NOT fabricate criticals, failed attacks, defeated enemies, allies, or weapon targets.

#### Scenario: Player selects Not Good Enough dice
- **WHEN** a completed Damage Roll contains results 1, 2, and 5
- **THEN** the UI permits selection of 1 and 2, identifies 5 as ineligible, and submits no reroll until the player explicitly confirms

#### Scenario: Player controls Frenzy
- **WHEN** Frenzy is available on the active Character Sheet
- **THEN** the UI presents an accessible on/off toggle for the Frenzied mode and a separate correctable once-per-Long-Rest usage mark, and changing the toggle visibly refreshes the applicable modifiers and Armor Slot availability without silently changing the usage mark

#### Scenario: Player configures Vitality
- **WHEN** owned Vitality is unconfigured in the Vault
- **THEN** the UI labels it as permanent in the Vault, offers three accessible checkboxes, prevents selecting a third option, enables confirmation only with exactly two selected options, and offers no Recall or Loadout action

#### Scenario: Player corrects Vitality
- **WHEN** the player chooses to edit a confirmed Vitality selection
- **THEN** the UI starts a draft from the current pair, leaves applied benefits unchanged until a valid pair is confirmed, and permits cancelling without changing persisted state

### Requirement: Character Sheet presents audited Bone controls without duplicate combat rolls
The Character Sheet SHALL present Bone's derived persistent statistics, Long Rest tokens, sourced Feature Rolls, explicit resources, usages, and valid resource alternatives. It SHALL NOT add card buttons for ordinary Agility, Instinct, weapon, Help an Ally, or Tag Team Rolls and SHALL leave contextual advantage and added damage dice in official guidance.

#### Scenario: Player inspects Wrangle
- **WHEN** Wrangle is active
- **THEN** the card displays its Spend 1 Hope control and complete Agility Roll instruction but no card-owned Agility Roll button or target movement state

#### Scenario: Player inspects Untouchable
- **WHEN** Untouchable is equipped in the active domain Loadout
- **THEN** the sheet reflects its derived Evasion contribution automatically and presents no toggle, activation action, usage mark, or editable active state on the card

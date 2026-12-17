## ADDED Requirements

### Requirement: Clarity of Nature is bounded by Instinct
The Stress a Warden of Renewal clears on themself with Clarity of Nature SHALL be bounded by the character's resolved Instinct, as a declared bound and not a branch by card.

#### Scenario: Instinct 2
- **WHEN** a Druid with Instinct 2 uses Clarity of Nature
- **THEN** the amount to clear on themself cannot be set above 2

### Requirement: A control names the target the rule names
A control of a Foundation feature SHALL NOT name a narrower target than its rule. Regeneration and Wings of Light's carry SHALL name a creature, not an ally, in every language.

#### Scenario: Regeneration
- **WHEN** the player sees Regeneration's control in English, Spanish, or Portuguese
- **THEN** its name does not restrict the target to an ally

## MODIFIED Requirements

### Requirement: Rogue Foundation features separate movement from owned modes
Shadow Stepper SHALL mark 1 Stress and turn on the Rogue class's Cloaked mark while shadow-to-shadow movement remains player-managed. The class's Cloaked mark is the only one: Shadow Stepper SHALL keep no Cloaked state of its own and SHALL offer no action to end it. The mark SHALL be ended with the class's switch and cleared when the character rests. When the Rogue class card is not active, the action SHALL be unavailable, SHALL name that reason, and SHALL mark no Stress. Well-Connected SHALL remain intentional manual narrative content because the application cannot verify towns, NPC relationships, or selected facts.

#### Scenario: Shadow Stepper succeeds
- **WHEN** the Rogue invokes Shadow Stepper and can mark 1 Stress
- **THEN** Stress is marked and the class's Cloaked mark is on, while the shadow-to-shadow movement remains player-managed and the Nightwalker card holds no Cloaked state

#### Scenario: Cloaked is ended on the class
- **WHEN** Shadow Stepper has turned Cloaked on and the player turns the class's Cloaked switch off, or the character rests
- **THEN** the one Cloaked mark is off and no Stress is restored

#### Scenario: The class card is not active
- **WHEN** Shadow Stepper is invoked and the Rogue class card is not active
- **THEN** the action is unavailable, names the inactive card as the reason, and marks no Stress

### Requirement: Seraph Foundation features apply owned costs and partial targets
Spirit Weapon SHALL declare no attack profile and no change of range: its reach to Close for an equipped Melee or Very Close weapon SHALL remain official text, the weapon SHALL keep its own range for every rule that reads it, and the attack SHALL be made with the weapon's own attack and damage controls. Spirit Weapon SHALL offer an explicit 1 Stress control for its additional target without mutating that target. Sparing Touch SHALL track one Long Rest use and mutate only self-owned Hit Points or Stress when self is selected. Wings of Light SHALL expose flight as a contextual mode and offer explicit 1 Stress and 1 Hope controls while carry and extra d8 damage resolution remain player-managed. The flight mode SHALL clear when the character rests; turning it on again is free.

#### Scenario: Wings of Light adds damage
- **WHEN** the flying Seraph spends 1 Hope after a successful attack
- **THEN** exactly 1 Hope is spent and the visible feature text guides the player to add the d8 manually

#### Scenario: Spirit Weapon leaves the weapon's range alone
- **WHEN** a Divine Wielder with Body Basher in the Loadout has a Melee weapon equipped
- **THEN** the weapon is shown with Melee range, Body Basher's bonus is still added to its damage, and Spirit Weapon offers only its 1 Stress control beside its official text

#### Scenario: Wings of Light after a rest
- **WHEN** a Seraph with the Flying switch on completes a Short Rest or a Long Rest
- **THEN** the switch is off and the player can turn it on again at no cost

### Requirement: Wizard Foundation features preserve acquisition and Experience boundaries
Prepared SHALL remain explicitly partial because additional Domain Card acquisition belongs to character creation and progression. Adept SHALL offer one control that lists the character's Experiences. Applying it with one Experience chosen SHALL mark 1 Stress, SHALL spend no Hope, and SHALL add that Experience at twice its modifier to the Duality Roll being prepared in the shared dice interface, as pressing an Experience on the Sheet adds it once. Adept SHALL NOT ask for a number, and SHALL NOT apply with no Experience chosen. Battlemage SHALL permanently add one Hit Point slot. Face Your Fear SHALL remain intentional manual behavior because the player confirms the qualifying attack and adds the extra damage die without changing a canonical player statistic.

#### Scenario: Adept doubles an Experience
- **WHEN** the Wizard opens Adept, chooses an Experience of +2, and can mark 1 Stress
- **THEN** 1 Stress is marked, Hope is unchanged, and the roll being prepared receives +4 named with that Experience

#### Scenario: Adept with no Experience chosen
- **WHEN** Adept is applied without an Experience
- **THEN** nothing is marked and no roll is prepared

#### Scenario: Adept asks for no number
- **WHEN** the Wizard opens Adept
- **THEN** the control lists the character's Experiences by name and modifier and shows no modifier number to enter

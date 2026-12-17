# Foundation Subclass Card Features

## Purpose

Define the reviewed automation boundary for all official Foundation Subclass Card features.
## Requirements
### Requirement: Every Foundation Subclass feature is explicitly curated
The catalog SHALL include the 27 features from the 18 official Foundation Subclass Cards and SHALL explicitly classify each feature as `structured`, `partial`, or intentional `manual`. Each classification SHALL preserve official rules text and SHALL declare validated mechanics or a nonempty manual rationale. Qualifying dice outcomes SHALL require explicit confirmation and SHALL never trigger resource or state mutations merely because a roll completed.

#### Scenario: Validate Foundation feature coverage
- **WHEN** the generated catalog is checked
- **THEN** all 27 Foundation features have an explicit reviewed automation classification and valid declared mechanics or an intentional manual rationale

### Requirement: Bard Foundation features track uses and owned results
Gifted Performer SHALL track each song's independent Long Rest use and apply only its self-owned Hit Point clear or Hope gain; ally and adversary consequences SHALL remain visible rules guidance. Rousing Speech SHALL track its Long Rest use without mutating allies. Heart of a Poet SHALL spend 1 Hope only when the player invokes it, without requiring a recorded roll, while its situational d4 remains player-managed.

#### Scenario: Troubadour repeats one song
- **WHEN** the Bard has already used Relaxing Song since their last Long Rest but has not used the other songs
- **THEN** Relaxing Song is unavailable while Epic Song and Heartbreaking Song remain available

### Requirement: Druid Foundation features combine owned state with external consequences
Elemental Incarnation SHALL preserve its exclusive selected element, entry Stress cost, expiration on a rest, and owned Earth thresholds; its expiration on Severe damage SHALL stay in the official text and the player clears the element by hand; Fire, Water, and Air consequences SHALL remain visible rules guidance. Clarity of Nature SHALL track its Long Rest use and allow the Druid's selected self Stress clear while ally allocation remains player-managed. Regeneration SHALL spend 3 Hope after confirmation while its target and d4 Hit Point clear remain player-managed.

#### Scenario: Earth incarnation ends on Severe damage
- **WHEN** the Druid takes Severe damage while channeling Earth
- **THEN** the Sheet changes nothing by itself, and the channeling mode and its threshold bonuses clear when the player clears the element or completes a rest

### Requirement: Guardian Foundation features apply persistent defenses and reactions
Unwavering SHALL permanently add 1 to both damage thresholds. Iron Will SHALL expose the optional extra Armor Slot cost whenever the player invokes it, without asking for the damage type, while the related severity reduction remains player-managed. At Ease SHALL permanently add one Stress slot. Revenge SHALL mark 2 Stress when the player invokes it, without asking whether the attack succeeded or its range, while the attacker's Hit Point consequence remains player-managed.

#### Scenario: Iron Will lacks an Armor Slot
- **WHEN** the Guardian cannot mark the additional Armor Slot required by Iron Will
- **THEN** the runtime rejects that option, the reason names the Armor Slot, and nothing changes

#### Scenario: Iron Will with no damage recorded
- **WHEN** the Guardian invokes Iron Will with an Armor Slot available and no damage recorded in the app
- **THEN** the additional Armor Slot is marked

### Requirement: Ranger Foundation features preserve the Companion boundary
Companion SHALL remain `partial` because command outcomes, positioning, and narrative behavior require player and GM judgment, but it SHALL connect to the validated Ranger Companion auxiliary state owned by the Beastbound character. The Foundation feature SHALL expose the companion's canonical profile, mutable state, and confirmed player-owned actions without creating ally or adversary records. Ruthless Predator SHALL mark 1 Stress to add 1 Proficiency to a selected damage roll while the conditional target Stress remains player-managed. Path Forward SHALL remain intentional manual narrative guidance.

#### Scenario: Beastbound resolves Companion state
- **WHEN** a character has the Beastbound Companion Foundation card and a valid Companion record
- **THEN** the Companion profile and available confirmed actions resolve from that record and canonical definitions while external consequences remain player-managed

#### Scenario: Ruthless Predator modifies damage
- **WHEN** the Ranger marks 1 Stress for a valid damage roll
- **THEN** the transformed result uses one additional Proficiency die and identifies Ruthless Predator as its source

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

### Requirement: Sorcerer Foundation features use explicit modes and alternatives
Elementalist SHALL store one canonical selected element independently of localization, spend 1 Hope, and apply exactly one selected +2 action-roll or +3 damage-roll bonus while leaving harmless elemental narration manual. Manipulate Magic SHALL mark 1 Stress after a qualifying spell or magic-weapon attack and apply the selected owned roll or damage transformation while returning range and additional-target choices as partial.

#### Scenario: Manipulate Magic doubles a damage die
- **WHEN** the Sorcerer selects one die from the qualifying magic damage result and marks 1 Stress
- **THEN** the runtime returns a new sourced damage result with that die doubled and preserves the original result

### Requirement: Warrior Foundation features track Hope triggers and Slayer Dice
Courage SHALL gain 1 Hope after a confirmed failed roll with Fear. Battle Ritual SHALL track one Long Rest use and atomically clear up to 2 Stress and gain up to 2 Hope after its narrative precondition is confirmed. Slayer SHALL store d6 Slayer Dice up to Proficiency instead of Hope on qualifying Hope rolls, spend selected stored dice on attack or damage rolls, and convert every unspent die to 1 Hope at session end.

#### Scenario: Session ends with Slayer Dice
- **WHEN** the Warrior has three unspent Slayer Dice at session end
- **THEN** all three dice clear and the Warrior gains 3 Hope up to maximum Hope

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


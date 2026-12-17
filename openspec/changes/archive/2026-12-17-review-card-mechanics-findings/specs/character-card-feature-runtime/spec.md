## ADDED Requirements

### Requirement: A state mechanic may change a state another card holds
A state mechanic SHALL be able to name the card and the feature that hold the state it changes, instead of a state of its own feature. The runtime SHALL apply the change to the character's active instance of that card, atomically with the other steps of the action. When that card is not active, the action SHALL be unavailable with the inactive card as its specific reason and SHALL apply no cost. The feature that declares the mechanic SHALL keep no copy of the state; the state's bounds, lifecycle transitions, and control SHALL remain those of the card that holds it. The runtime SHALL resolve this from the declaration and SHALL NOT branch on a card's identity.

#### Scenario: Two cards turn on the Rogue's Cloaked
- **WHEN** a Nightwalker Rogue invokes Shadow Stepper or Vanishing Act with the Rogue class card active and a free Stress slot
- **THEN** 1 Stress is marked and the class card's Cloaked mark is on, and neither subclass card holds a Cloaked state

#### Scenario: A rest clears the one mark
- **WHEN** the character rests after either card turned Cloaked on
- **THEN** the class card's Cloaked mark is cleared by its own transition

#### Scenario: The holder is not active
- **WHEN** the action is invoked and the card that holds the state is not active
- **THEN** the runtime rejects the action as an inactive card and marks no Stress

### Requirement: An action may take several distinct alternatives
An action SHALL be able to declare that it takes several of its alternatives at once. The runtime SHALL then accept one or more distinct alternative IDs, SHALL run the action's own steps once for each alternative taken and each taken alternative's steps once, and SHALL apply everything atomically. It SHALL reject the action without any change when no alternative is given, when one is repeated or unknown, or when the character cannot pay the total, naming the resource. An action that does not declare this SHALL keep taking exactly one alternative.

#### Scenario: Champion's Edge with two options
- **WHEN** a character with 3 Hope submits Champion's Edge with two distinct alternatives
- **THEN** its 1 Hope cost is applied twice and both alternatives' effects are applied

#### Scenario: Not enough Hope for the pick
- **WHEN** a character with 1 Hope submits two alternatives
- **THEN** the action is rejected for insufficient Hope and no alternative is applied

#### Scenario: None or a repeat
- **WHEN** the action is submitted with no alternative or with one alternative twice
- **THEN** the action is rejected as an invalid alternative and nothing changes

### Requirement: An action may prepare a chosen Experience's roll
An action SHALL be able to declare a selection of one of the character's Experiences and a mechanic that adds that Experience, at a declared multiple of its modifier, to the Duality Roll being prepared in the shared dice interface, named with the Experience. The mechanic SHALL spend no Hope by itself: the action's declared costs are its only costs. The request SHALL join the roll being prepared as pressing an Experience on the Sheet does, and SHALL NOT resolve the roll. The runtime SHALL reject the action without any change when no Experience is selected or the selected one is not the character's.

#### Scenario: Adept
- **WHEN** a Wizard submits Adept with an Experience of +2 selected and a free Stress slot
- **THEN** 1 Stress is marked, Hope is unchanged, and a bonus of +4 named with that Experience is requested for the roll being prepared

#### Scenario: No Experience selected
- **WHEN** Adept is submitted with no Experience
- **THEN** the action is rejected as an invalid selection and no Stress is marked

### Requirement: An action may place its own card in the Vault
An action SHALL be able to declare, as one of its steps, that its card is placed in the Vault when its text says so without condition. The runtime SHALL move the card atomically with the action's other steps and SHALL NOT read a roll result to decide it. A placement that depends on a roll's result SHALL NOT be declared this way and stays in the official text.

#### Scenario: Unbreakable
- **WHEN** the player invokes Unbreakable's Feature Roll from the Loadout
- **THEN** one `1d6` Feature Roll is requested and the card is in the Vault, with no Hit Point cleared and the result not interpreted

### Requirement: Dice added to another roll are a Feature Roll
When a curated feature adds dice to another roll, with or without spending persistent tokens, the runtime SHALL request those dice as a sourced Feature Roll and SHALL never request them as a Damage Roll. They SHALL receive no bonus. The tabletop aid rolls those dice separately and the player adds them; the runtime SHALL NOT infer the qualifying attack, store a target, or apply external damage.

#### Scenario: Spellcharge spends tokens
- **WHEN** Spellcharge has 3 Current Tokens and the player confirms `Spend Tokens and Roll` with 2 selected
- **THEN** exactly 2 tokens are removed, one sourced `2d6` Feature Roll is requested, the transient selection returns to zero, and no Damage Roll is created

#### Scenario: Chokehold
- **WHEN** a character with +1 to damage rolls invokes Chokehold's roll
- **THEN** one sourced `2d6` Feature Roll is requested with no bonus

### Requirement: Runtime composes selected token spending with a dynamic roll
A feature SHALL be able to declare a transient `spendTokens` amount bounded by its current token tracker and use that same amount as the dice count of one sourced roll of the kind the feature declares. A confirmed command SHALL subtract exactly the selected tokens, request exactly that many declared dice, and reset the transient input to zero without creating persistent pending-roll state. Invalid or excessive spending SHALL change neither tokens nor rolls. Dice the rule adds to another roll SHALL be requested as a Feature Roll, as Spellcharge and Twilight Toll do. Spellcharge SHALL use a correctable Current Tokens tracker bounded from zero through the higher of 1 or the highest available Spellcast trait value; gains from incoming magic damage remain explicit player corrections.

#### Scenario: Spellcharge spends three tokens
- **WHEN** Spellcharge has 4 current tokens and the player confirms `Spend Tokens and Roll` with 3 selected
- **THEN** one sourced `3d6` Feature Roll is requested, current tokens become 1, and the transient selection returns to zero

#### Scenario: Twilight Toll overspends
- **WHEN** Twilight Toll has 3 current tokens and the player attempts to spend 4
- **THEN** the command is rejected without changing tokens or producing a roll

## MODIFIED Requirements

### Requirement: Runtime derives alternate attacks and access restrictions
The card runtime SHALL derive an active Beastform's attack and the access restrictions of active curated features. It SHALL NOT derive an alternate attack profile from a card feature: a feature that works as a weapon is described only by the rolls it declares. It SHALL preserve Equipment definitions, changing the range a weapon is shown with only through a declared attack-range rule, SHALL reject restricted actions before consuming costs or uses, and SHALL remove the form's attack and the restrictions when their source state clears.

#### Scenario: Beastform replaces available attack controls
- **WHEN** a Druid has an active Beastform
- **THEN** the runtime exposes the form attack, blocks weapon and Domain spell actions, and leaves unrelated card features available

#### Scenario: A card feature that works as a weapon
- **WHEN** a character holds an active card whose feature works as a weapon, such as Elemental Breath or Ice Spike
- **THEN** the runtime resolves no alternate attack for it, and the feature's Attack Roll or Spellcast Roll (Attack) and its Damage Roll are its only attack controls

#### Scenario: Spirit Weapon
- **WHEN** a Divine Wielder has a Melee weapon equipped
- **THEN** the weapon resolves with its own Melee range and no second attack is derived from Spirit Weapon

### Requirement: Feature Rolls do not imply result processing
The runtime SHALL treat a Feature Roll as sourced dice evidence unless an independently approved persistent intermediate value is required. It SHALL NOT create pending/result modes, require a narrative trigger to already be represented by sheet state, or mutate player resources from the result merely to restate the official feature text.

#### Scenario: Honed Expertise rolls
- **WHEN** the player invokes Honed Expertise while using an Experience
- **THEN** the runtime requests `1d6` and neither tracks a pending check nor decides whether Hope is spent

#### Scenario: Bonded rolls before an HP mark is recorded
- **WHEN** Bonded is selected, the companion has unmarked Stress slots, and the owner's last Hit Point is not recorded as marked
- **THEN** the runtime still requests one d6 per unmarked Companion Stress slot and does not mark Companion Stress or clear an owner Hit Point

#### Scenario: Rally Die is used
- **WHEN** the Bard invokes their Rally Die, with the once-per-session use marked or not
- **THEN** the runtime requests the level/card-upgraded die, leaves the use as the player marked it, and neither transforms another roll nor clears Stress

### Requirement: Runtime supports correctable nonnegative trackers with reviewed capacities
A card tracker SHALL accept only safe nonnegative integers. When the SRD defines no maximum, the state SHALL omit a gameplay capacity while retaining increment, decrement, clear, and spend operations. When a reviewed project adjudication supplies a temporary capacity, the runtime SHALL enforce it. Every spend SHALL reject underflow atomically.

#### Scenario: Twilight Toll accumulates beyond character Level
- **WHEN** the player corrects Twilight Toll from 9 to 10 tokens while the character is Level 6
- **THEN** the runtime accepts the value because the SRD declares no Level capacity and preserves decrement, clear, and spend correction paths

#### Scenario: Never Upstaged has no capacity
- **WHEN** Never Upstaged has 25 current tokens and an increment is requested
- **THEN** the runtime accepts the increment and the card holds 26 tokens, because the SRD declares no maximum and the earlier project cap of 25 is removed

### Requirement: Composed features participate in every generic runtime path
Selected Mixed Ancestry features SHALL use the same declared state, bounds, actions, modifiers, declared rolls, lifecycle transitions, placement conditions, resource operations, and automation boundary as their source features. Runtime SHALL NOT add ancestry-name or source-definition branches to approximate selected-feature behavior.

#### Scenario: Selected feature refreshes on rest
- **WHEN** a selected source feature declares a per-rest usage and the applicable rest completes
- **THEN** the composed instance refreshes that usage through the generic lifecycle transition

#### Scenario: Selected feature contributes a modifier
- **WHEN** a valid selected source feature declares a deterministic always-active player modifier
- **THEN** projection includes the modifier once with composed-instance and source-feature provenance

### Requirement: A feature that works as a weapon offers its Damage Roll
A card feature whose rule deals a stated die of damage using the character's Proficiency SHALL declare that damage as a Damage Roll of the card, with the die, modifier, and damage type the rule states, and the Sheet SHALL offer it on the card. Its attack SHALL be offered beside the damage as a roll of the card, as the roll bonuses capability defines: an Attack Roll with the trait the card states or lets the player choose, or the spell's own Spellcast Roll (Attack). Those rolls SHALL be the only description of the feature's attack: no card feature SHALL declare an attack profile. The Damage Roll SHALL take the bonuses the Sheet adds to damage of its type, SHALL be named in the dice interface by the card and the feature as written on the card, and SHALL NOT establish a hit, choose a target, or apply damage. The catalog SHALL fail verification when a feature's official text deals a die of damage using the character's Proficiency and the feature declares no Damage Roll for it; the check SHALL read the card's text, not another declaration.

#### Scenario: Roll the damage of Fangs
- **WHEN** a Level 10 Warrior with the Vampire transformation and Proficiency 4 uses the Damage Roll of Fangs
- **THEN** the dice interface opens named "Vampire · Fangs" with 4d6 and the Level added by Combat Training, and no mark on the Sheet changes

#### Scenario: Roll the damage of Elemental Breath
- **WHEN** a Drakona with Proficiency 2 uses the Damage Roll of Elemental Breath
- **THEN** the dice interface opens with 2d8 magic damage and no bonus that applies only to physical damage

#### Scenario: The attack is offered beside the damage
- **WHEN** a Vampire's Fangs or a Drakona's Elemental Breath is shown
- **THEN** the card offers the feature's Attack Roll and its Damage Roll, and nothing else describes the attack

#### Scenario: A text with damage and no Damage Roll
- **WHEN** a card's text deals a die of damage using Proficiency and its feature declares no Damage Roll
- **THEN** the catalog verification fails and names the feature

### Requirement: Runtime keeps separate rule-window commands independent
The runtime SHALL permit a feature to expose independent confirmed commands for costs, sourced rolls, and later state changes when the SRD places them in different decision windows. Executing one command SHALL NOT imply, execute, or consume another command unless both are declared as steps of the same atomic action.

#### Scenario: Ground Pound Hope is spent
- **WHEN** the player invokes only Ground Pound's Hope-cost action
- **THEN** exactly 2 Hope is spent and no Attack Roll, Reaction Roll, Damage Roll, target consequence, or additional state mutation occurs

## REMOVED Requirements

### Requirement: Runtime resolves declarative feature attack profiles
**Reason**: Feature attack profiles are removed (owner, 2026-12-17). Every feature that declared one already offers its Attack Roll or Spellcast Roll (Attack) and its Damage Roll as rolls of the card; the profile repeated those values and no screen showed it.
**Migration**: A card feature that works as a weapon declares its roll mechanics only. See "A feature that works as a weapon offers its Damage Roll" in this capability and "An attack the Sheet knows offers its Attack Roll" in `sheet-roll-bonuses`. A weapon's range is moved only by a declared attack-range rule (Giant's Reach).

### Requirement: Runtime keeps added damage dice attached to damage guidance
**Reason**: It classified dice added to another roll as an "added-damage Damage Roll" and forbade a Feature Roll. The owner decided on 2026-12-16 that such dice are a Feature Roll and take no bonus; declared as a Damage Roll they would receive the damage bonuses a second time.
**Migration**: Replaced by "Dice added to another roll are a Feature Roll" in this capability; see also "A Damage Roll receives the damage bonuses and a Feature Roll receives none" in `sheet-roll-bonuses`.

### Requirement: Runtime composes selected token spending with dynamic Damage Rolls
**Reason**: The dice Spellcharge and Twilight Toll request for spent tokens are a Feature Roll, not a Damage Roll (owner, 2026-12-16).
**Migration**: Replaced by "Runtime composes selected token spending with a dynamic roll" in this capability, with the same spending rules.

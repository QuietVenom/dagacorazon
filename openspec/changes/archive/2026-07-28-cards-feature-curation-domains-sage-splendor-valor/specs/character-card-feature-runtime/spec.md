## ADDED Requirements

### Requirement: Runtime resolves owned Domain Card counts across canonical locations
A card numeric expression SHALL be able to resolve the number of owned cards for one canonical Domain across both Loadout and Vault. The count SHALL derive from validated card instances rather than persisted totals, SHALL count each owned definition once, and SHALL remain unchanged when an owned card moves between canonical locations.

#### Scenario: Fane counts Loadout and Vault cards
- **WHEN** the character owns 3 Sage cards in the Loadout and 2 Sage cards in the Vault
- **THEN** `ownedDomainCount(Sage)` resolves to 5

#### Scenario: An owned Sage card moves to the Vault
- **WHEN** one owned Sage card moves from Loadout to Vault
- **THEN** `ownedDomainCount(Sage)` remains unchanged

### Requirement: Runtime conditions effects on Armor absence and resolved resource capacity
The card condition contract SHALL derive whether no Armor is equipped from canonical Equipment state and whether a current player resource equals its resolved maximum. These conditions SHALL be reevaluated from current character state, SHALL NOT persist duplicate Boolean facts, and SHALL remove their sourced effects immediately when the condition stops matching.

#### Scenario: Bare Bones observes Armor absence
- **WHEN** the last equipped Armor is unequipped
- **THEN** `armorUnequipped` becomes true and Bare Bones can project its sourced Armor Score and threshold replacements without a state mutation

#### Scenario: Voice of Reason observes maximum Stress
- **WHEN** marked Stress equals resolved maximum Stress
- **THEN** `resourceAtCapacity("stress")` becomes true, including after another card changes maximum Stress

### Requirement: Runtime scopes Proficiency modifiers to canonical Damage Roll dice counts
A card feature SHALL be able to add to resolved Proficiency only while evaluating a Damage Roll expression that canonically derives its dice count from Proficiency. The scoped value SHALL NOT change the character's global Proficiency, fixed Damage Roll expressions, Feature Rolls, usages, token capacities, or other Proficiency-derived values.

#### Scenario: Voice of Reason modifies Proficiency-scaled damage
- **WHEN** Voice of Reason is active at maximum Stress, base Proficiency is 3, and Bolt Beacon requests its `d8+2 using Proficiency` Damage Roll
- **THEN** the runtime requests `4d8+2` magic damage and identifies Voice of Reason as the additional-die source

#### Scenario: Voice of Reason does not modify fixed Tempest damage
- **WHEN** Voice of Reason is active at maximum Stress and Tempest requests Blizzard damage
- **THEN** the runtime requests the unchanged fixed `2d20+8` expression

#### Scenario: Voice of Reason does not modify a Feature Roll
- **WHEN** Voice of Reason is active at maximum Stress and Unyielding Armor requests its Proficiency-scaled Feature Roll
- **THEN** the Feature Roll uses base Proficiency without the Damage-Roll-only bonus

# ranger-companion-character-state Specification

## Purpose

Define the canonical Ranger Companion profile, Training-derived statistics, player-owned mutable state, resource and lifecycle operations, sourced rolls, and the boundary that leaves narrative and external consequences under player and GM control.
## Requirements
### Requirement: Ranger Companion uses canonical definitions and player-owned state
The system SHALL expose Ranger Companion as an auxiliary state owned by a character with the Beastbound Companion Foundation feature. Official base values, Training option definitions, limits, and rules text SHALL resolve from canonical definitions, while the persisted record SHALL contain only player-authored identity, canonical selections, and mutable state.

#### Scenario: Non-Beastbound character has no companion runtime
- **WHEN** a character does not have an active Beastbound Companion Foundation card
- **THEN** the Character Sheet exposes no executable Ranger Companion state or actions

#### Scenario: Companion definitions are updated
- **WHEN** official Companion Training content changes without changing a canonical option ID
- **THEN** hydration preserves the selected option IDs and resolves the updated official definition without a duplicated persisted copy

### Requirement: Ranger Companion resolves its base sheet profile
A new Ranger Companion SHALL start with Evasion 10, three Stress slots, two player-authored Companion Experiences at +2, and a player-authored standard attack using a d6 damage die at Melee range with a selected physical or magic damage type. Derived values SHALL not overwrite these canonical base values or persist duplicate totals.

#### Scenario: Resolve a new companion
- **WHEN** a valid Beastbound character has a newly configured Ranger Companion with no Training selections
- **THEN** the resolved profile shows Evasion 10, three unmarked Stress slots, two +2 Experiences, and its d6 Melee standard attack

### Requirement: Companion Training selections are bounded and derived
The system SHALL validate one base Training selection for each character level gained after the Level at which the Companion joined, SHALL add one additional selection to the budget while the Beastbound Specialization card's Expert Training feature is active, and SHALL add two further selections while the Beastbound Mastery card's Advanced Training feature is active, each with source provenance. `Intelligent`, `Vicious`, `Resilient`, and `Aware` SHALL each allow at most three selections; `Light in the Dark`, `Creature Comfort`, `Armored`, and `Bonded` SHALL each allow at most one. Each selection SHALL store only its canonical option ID and required canonical target or branch.

#### Scenario: Level 4 companion exceeds base training allowance
- **WHEN** a Level 4 Beastbound character attempts to store more than three base Training selections
- **THEN** validation rejects the update and preserves the previous companion state

#### Scenario: Repeated Intelligent training
- **WHEN** Intelligent is selected for a valid Companion Experience
- **THEN** that Experience gains a sourced permanent +1 modifier per selection up to the three-selection limit

#### Scenario: Expert Training extends the budget
- **WHEN** a Level 4 Beastbound character has the Expert Training Specialization card active
- **THEN** a fourth Training selection validates, and removing the card makes the stored fourth selection fail validation without corrupting the record

#### Scenario: Advanced Training stacks on Expert Training
- **WHEN** a Level 4 Beastbound character has both the Specialization and Mastery Beastbound cards active
- **THEN** the resolved budget is six selections (three base, one Expert Training, two Advanced Training), each amplification carrying its own source provenance

#### Scenario: Multiclass Companion exceeds its allowance
- **WHEN** a Level 6 character whose Companion joined at Level 5 attempts to store a second base Training selection
- **THEN** validation rejects the update and preserves the previous companion state

### Requirement: Passive Companion Training projects deterministic values
`Light in the Dark` SHALL add one Hope slot to the owning character, `Vicious` SHALL apply each selected damage-die or range step to the companion attack, `Resilient` SHALL add one Companion Stress slot per selection, and `Aware` SHALL add +2 Companion Evasion per selection. Projection SHALL be pure, sourced, and recomputed from base state plus canonical selections.

#### Scenario: Resolve trained companion values
- **WHEN** a companion has Light in the Dark, one damage-die Vicious selection, two Resilient selections, and one Aware selection
- **THEN** the owner has one sourced additional Hope slot and the companion resolves to d8 damage, five Stress slots, and Evasion 12

### Requirement: Companion damage and availability are explicit player-owned operations
When the player confirms that the companion takes any amount of damage, the runtime SHALL mark exactly one Companion Stress. Marking the last available Companion Stress SHALL make the companion unavailable for the scene. The next Long Rest lifecycle SHALL return the companion with exactly one Stress cleared, and SHALL do so before that Long Rest's downtime moves are applied. A confirmed downtime Stress-clear operation on the character SHALL clear from the Companion the number that the move clears (the amount entered, or all of it for Clear All Stress), bounded by the Companion's own marked Stress and independent of how much the character had left to clear, and SHALL NOT change the Companion's availability: an unavailable Companion SHALL remain unavailable until the next Long Rest. A direct correction of the Companion's Stress or availability by the player SHALL remain possible at any time. The stored Companion SHALL be valid when it is unavailable with unmarked Stress, and SHALL NOT be available with all of its Stress marked. While the Beastbound Mastery card is active, Loyal Friend SHALL additionally allow, once per Long Rest after explicit confirmation, redirecting a qualifying final blow so that only the chosen owner Hit Point or Companion Stress is marked instead of the other's last box; it SHALL mutate no other state and SHALL never store the attack, attacker, or position.

#### Scenario: Companion marks its last Stress
- **WHEN** a companion with one unmarked Stress slot confirms incoming damage
- **THEN** one Stress is marked and the companion becomes unavailable without creating an adversary or external target record

#### Scenario: Long Rest returns an unavailable companion
- **WHEN** the next Long Rest lifecycle is processed for an unavailable companion with all Stress marked
- **THEN** the companion becomes available and exactly one Companion Stress is cleared

#### Scenario: Short Rest downtime does not return the companion
- **WHEN** the owner has 2 marked Stress, the companion is unavailable with 3 of 3 Stress marked, and the owner confirms a Short Rest with Clear Stress and amount 2
- **THEN** the owner has 0 marked Stress, the companion has 1 of 3 Stress marked, and the companion is still unavailable

#### Scenario: Long Rest return comes before the moves
- **WHEN** the owner has 3 marked Stress, the companion is unavailable with 3 of 3 Stress marked, and the owner confirms a Long Rest with Clear All Stress
- **THEN** the companion is available with 0 Stress marked and the owner has 0 marked Stress

#### Scenario: The owner had less to clear than the move clears
- **WHEN** the owner has 1 marked Stress, the companion has 3 marked Stress, and the owner confirms Clear Stress with amount 5
- **THEN** the owner has 0 marked Stress and the companion has 0 marked Stress

#### Scenario: The move clears less than the companion has
- **WHEN** the owner has 4 marked Stress, the companion has 3 marked Stress, and the owner confirms Clear Stress with amount 2
- **THEN** the owner has 2 marked Stress and the companion has 1 marked Stress

#### Scenario: An absent companion with cleared Stress is saved
- **WHEN** a rest leaves the companion unavailable with 0 of 3 Stress marked
- **THEN** the character is saved and reopens with the companion still unavailable

#### Scenario: The player corrects availability
- **WHEN** the player clears one Stress from the Companion's own tracker while the companion is unavailable
- **THEN** the companion becomes available, as a player-owned correction

#### Scenario: Loyal Friend redirects a final blow
- **WHEN** the player confirms Loyal Friend with an available use and chooses who absorbs the qualifying hit
- **THEN** exactly the chosen owner Hit Point or Companion Stress is marked, the use is consumed until the next Long Rest, and no attack or attacker state is stored

### Requirement: Companion actions reuse global player resource rules
Confirmed Companion actions SHALL reuse the same bounded and atomic Hope, Stress, Hit Point, and Armor Slot operations as other Character Sheet mechanics. `Creature Comfort` SHALL track one use per rest and offer either player Hope gain or bounded Stress clear for both owner and companion. `Armored` SHALL atomically mark one owner Armor Slot instead of Companion Stress. A failed cost SHALL apply no Companion or owner mutation.

#### Scenario: Armored has no available Armor Slot
- **WHEN** the player chooses Armored for incoming Companion damage but cannot mark an owner Armor Slot
- **THEN** the command fails without marking an Armor Slot or Companion Stress

#### Scenario: Creature Comfort clears Stress
- **WHEN** Creature Comfort is unused, the narrative precondition is confirmed, and the Stress alternative is selected
- **THEN** owner and Companion Stress each clear by one within their bounds and the rest use is consumed atomically

### Requirement: Companion rolls never imply external resolution
The system SHALL support a player-initiated Companion Spellcast Roll, optional confirmed Hope spend for one applicable Companion Experience, and the companion's derived attack using the owner's Proficiency. A Companion's command roll and attack roll are Spellcast Rolls: they SHALL offer the character's Spellcast sources through the shared dice interface, exactly as a spell's Spellcast Roll does, and SHALL NOT add a source selector to the Companion controls. With one source the roll is prepared with it; with several the roll is prepared with none and the dice interface asks which. A character with no Spellcast source SHALL be told that specific reason. The dice interface SHALL name the roll by the Companion's name. Both rolls SHALL add the bonuses the Sheet adds to a spell's Spellcast Roll (the bonus to every action and reaction roll, and the bonus to Spellcast Rolls), each once; the attack roll is a Spellcast Roll that is an attack and SHALL also add the bonus to attack rolls. The companion's damage SHALL be prepared as the character's own damage of the companion's damage type: it SHALL add the bonus to damage rolls, the bonus to physical damage rolls when that type is physical, and SHALL use the resolved Proficiency with every bonus to Proficiency for damage. The Companion's controls SHALL show each roll's number and SHALL name each bonus with its source, as a weapon's plates do. A roll result SHALL NOT automatically gain Hope, activate a feature, grant follow-up advantage, mutate an adversary, or record external damage. A roll SHALL NOT raise a notice that only says what the Sheet does not do (that it applies no damage, or no follow-up advantage): no other roll carries one. The official rule stays in the feature's text.

#### Scenario: Companion attacks an adversary
- **WHEN** the player rolls the companion's derived attack and damage
- **THEN** the result identifies the Companion source and owner Proficiency without storing an adversary or applying adversary damage, Stress, or conditions

#### Scenario: Companion command succeeds with Hope
- **WHEN** a player-initiated Companion Spellcast Roll succeeds with Hope
- **THEN** no resource or follow-up advantage changes automatically and no notice is raised about it

#### Scenario: Multiclass character commands the Companion
- **WHEN** a character whose Foundations name Instinct +2 and Agility +1 presses the Companion's Command or Attack roll
- **THEN** the dice interface opens with both Foundations offered, Instinct recommended and already chosen at +2, and the roll's modifier follows another one if the player picks it

#### Scenario: No Spellcast source
- **WHEN** a character with a Companion and no Spellcast source presses Command
- **THEN** no roll is prepared and the Sheet says the character has no Spellcast trait

#### Scenario: A bonus to every roll reaches the Companion
- **WHEN** a character with +1 to every action and reaction roll and a Spellcast trait of +2 presses the Companion's Command or Attack roll
- **THEN** the roll is prepared with +3

#### Scenario: Attack with a bonus to attack rolls
- **WHEN** a Ranger with No Mercy on presses the Companion's Attack
- **THEN** the roll carries No Mercy's +1

#### Scenario: Damage with the owner's bonuses
- **WHEN** a level 6 Warrior and Ranger with Proficiency 2 and +1 to damage rolls, whose Companion deals physical damage with a d6, presses the Companion's damage
- **THEN** the dice interface opens with 2d6+7, and with 2d6+1 when the Companion deals magic damage

### Requirement: Bonded exposes a result-neutral Feature Roll
When the player invokes Bonded, the runtime SHALL request one d6 for each currently unmarked Companion Stress slot. The Feature Roll SHALL remain available without requiring the owner's final Hit Point to already be recorded as marked. The runtime SHALL NOT automatically mark Companion Stress, clear an owner Hit Point, require result confirmation, or otherwise interpret the dice; the player applies the complete official text using shared correctable sheet controls.

#### Scenario: Bonded rolls before the final Hit Point is recorded
- **WHEN** Bonded is selected with three unmarked Companion Stress slots and the owner's final Hit Point is not recorded as marked
- **THEN** the runtime requests one sourced `3d6` Feature Roll and changes neither Companion Stress nor owner Hit Points

### Requirement: Builder and Character Sheet share one Companion profile
The Beastbound Builder step SHALL edit the existing `PlayerCharacterRecord.companion` profile and SHALL use the canonical Ranger Companion initializer and validation. The Character Sheet SHALL display, read-only, the same saved name, animal kind, two starting Experiences at +2, attack description and damage type, Evasion 10, three Stress slots, d6 damage die, and Melee range, including when the profile is still incomplete. The Sheet SHALL provide an obvious route to the Builder to edit missing information, and the existing Companion runtime SHALL remain the sole owner of rolls, Training, Stress, and later progression.

#### Scenario: Configure in Builder and open Sheet
- **WHEN** a Beastbound player fills the five required text fields and selects magic damage in the Builder
- **THEN** the Sheet shows those exact authored values alongside the canonical starting profile without a second companion record

#### Scenario: Edit an existing companion in Builder
- **WHEN** a Beastbound character already has a Companion with Training and marked Stress
- **THEN** opening the Builder shows that same profile, preserving its Training and marked Stress while editing creation fields

#### Scenario: Open Sheet with incomplete companion
- **WHEN** a Beastbound character has only a partially authored Companion profile
- **THEN** the Sheet shows the partial profile as text and a link to complete it in the Builder, without inventing names, Experiences, or an attack and without an editable field

### Requirement: Companion identity presentation does not require portrait storage
The Sheet SHALL reserve a responsive, nonblocking identity area for the Companion, with an optional avatar/portrait placeholder. This change SHALL NOT require image upload or a stored portrait before the Companion can be complete or used. Animal kind and name SHALL remain player-authored text; the GM's discretion over the animal choice SHALL remain visible guidance, not an automated approval check.

#### Scenario: Companion has no portrait
- **WHEN** a valid Companion has no image
- **THEN** the Sheet displays its name and animal kind with a placeholder visual, and its canonical profile and controls remain accessible

### Requirement: Companion gains an Experience with each Tier Achievement
A Ranger Companion SHALL be allowed two starting Experiences plus one additional player-authored Experience for each Tier Achievement Level (2, 5, and 8) the owner has attained after the Level at which the Companion joined. Each additional Experience SHALL start at +2. The system SHALL reject more Companion Experiences than the current Level allows. Removing an additional Experience that an Intelligent training selects SHALL be refused with a reason until that training is removed.

#### Scenario: Gain a Companion Experience at Level 2
- **WHEN** a Beastbound Ranger at Level 2 names a new Companion Experience
- **THEN** the Companion has three Experiences and the new one resolves at +2

#### Scenario: Reject an Experience the Level does not allow
- **WHEN** a Level 4 Companion already has three Experiences and a fourth is added
- **THEN** the addition is refused and the Companion is unchanged

#### Scenario: Remove an Experience targeted by Intelligent
- **WHEN** the player clears a Companion Experience selected by an Intelligent training
- **THEN** the removal is refused with a reason and both remain

#### Scenario: Tier Achievement at the joining Level grants none
- **WHEN** a Companion joined at Level 5 and its owner is Level 7
- **THEN** a third Companion Experience is refused

### Requirement: Companion level-up choices are made in the Builder
For a character with a Beastbound Companion, Level Up SHALL offer at each attained Level after the Level at which the Companion joined the Companion training options with their official text and remaining uses, the additional options from Expert Training and Advanced Training at the Level where they are gained, and the Companion Experience at those of Levels 2, 5, and 8 that come after the joining Level, with the SRD's example Companion Experiences as inspiration. These choices SHALL be made and corrected only in the Builder; the Character Sheet SHALL display the resulting Companion record read-only.

#### Scenario: Choose training in Level Up
- **WHEN** a Beastbound Ranger selects Resilient in the Level 2 Companion step
- **THEN** the Companion gains one Stress slot, the Level 2 Companion training is complete, and the Character Sheet shows the same training

#### Scenario: Training limit reached
- **WHEN** Armored has already been taken
- **THEN** Armored is shown with 1 of 1 used and cannot be selected again

#### Scenario: Correct a training
- **WHEN** the player removes a training in the Builder
- **THEN** Level Up reports one more Companion training pending and the Character Sheet no longer lists it

#### Scenario: Sheet offers no training control
- **WHEN** the player opens the Companion on the Character Sheet
- **THEN** training is listed as text and cannot be added or removed there

#### Scenario: Multiclass Level shows no Companion step
- **WHEN** a character takes a Beastbound Multiclass at Level 5 and opens Level 5 and Level 6 in Level Up
- **THEN** Level 5 shows no Companion training or Companion Experience step and Level 6 shows one Companion training step

### Requirement: Hidden Levels keep the Companion's extra Experiences
Lowering the Level SHALL hide Companion Experiences beyond the lower Level's allowance, together with any Intelligent training that selects them, and save them with the hidden Levels. Raising the Level SHALL restore them. Older records SHALL migrate with no hidden Companion Experiences and no other change.

#### Scenario: Lower below a Tier Achievement
- **WHEN** a Level 5 Beastbound Ranger with four Companion Experiences is set to Level 4
- **THEN** the Companion shows three Experiences and the fourth is saved hidden

#### Scenario: Raise again
- **WHEN** that Ranger is set back to Level 5
- **THEN** the fourth Companion Experience reappears with its name unchanged

### Requirement: Companion progress counts from the Level at which it joined
A Companion SHALL progress only on level-ups after the Level at which it joined its owner. A Companion granted by a primary-Class Beastbound Foundation joins at Level 1. A Companion granted by a Beastbound Foundation taken through a Ranger Multiclass joins at the Level of that Multiclass Advancement. The joining Level SHALL be derived from the canonical record and SHALL NOT be stored. This is a project adjudication of a case the SRD leaves open.

#### Scenario: Multiclass Companion at the joining Level
- **WHEN** a Seraph takes a Ranger Multiclass with the Beastbound Foundation at Level 5 and is Level 5
- **THEN** the Companion has two starting Experiences, a training budget of zero, and no Companion step in Level Up for Levels 2 through 5

#### Scenario: Multiclass Companion at Level 10
- **WHEN** that Seraph reaches Level 10
- **THEN** the Companion has a base training budget of five, one for each of Levels 6 through 10, and may hold three Experiences, the third gained at Level 8

#### Scenario: Primary Ranger is unchanged
- **WHEN** a primary-Class Beastbound Ranger reaches Level 10
- **THEN** the Companion has a base training budget of nine and may hold five Experiences

#### Scenario: Only gained Experiences are listed
- **WHEN** the Level 10 Seraph's Companion is shown in the Builder or on the Character Sheet
- **THEN** exactly three Experience entries are offered and no unnamed placeholder appears for Levels 2 or 5

### Requirement: Progress that no longer fits is hidden, not deleted
When a change to the record lowers the Companion's allowance, the system SHALL keep the training and Experiences that fit, in order, and SHALL save the rest in the hidden progression store. Raising the Level SHALL restore hidden progress while room exists. Lowering the Level below the joining Level SHALL hide all training and all additional Experiences.

#### Scenario: Multiclass moved to a later Level
- **WHEN** a Level 10 character with five Companion trainings clears a Level 5 Beastbound Multiclass and takes it again at Level 8
- **THEN** the choice is accepted, two trainings remain active and three are saved hidden

#### Scenario: Lower below the joining Level and raise again
- **WHEN** the Level 10 Seraph is set to Level 4 and then back to Level 10
- **THEN** the Companion's five trainings and third Experience reappear unchanged

### Requirement: Loyal Friend's use is the mark of its card
Loyal Friend's once-per-Long-Rest use SHALL be a declared limited use of the Beastbound Mastery card, shown as that card's "Per long rest" check box and cleared by a Long Rest like any other limited use. The Companion module SHALL show the same mark beside its two controls, and SHALL NOT keep a second copy or a "restore use" control. Confirming who takes the damage SHALL mark the chosen Hit Point or Companion Stress and that use together; with the use spent, both controls SHALL be unavailable and name that reason. The player SHALL be able to tick and untick the mark from either place.

#### Scenario: The owner takes the hit
- **WHEN** a Beastbound Ranger with the Mastery card and an unspent use presses "I take the hit"
- **THEN** one Hit Point is marked, the check box on the Mastery card and in the Companion module is ticked, and both controls are unavailable

#### Scenario: Correct the mark on the card
- **WHEN** the player unticks the "Per long rest" box on the Mastery card
- **THEN** the Companion module shows the use as available and its two controls can be pressed

#### Scenario: A Long Rest clears it
- **WHEN** a Long Rest is completed with the use spent
- **THEN** the use is available again, and a Short Rest leaves it spent


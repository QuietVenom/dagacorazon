## ADDED Requirements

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
The system SHALL validate one base Training selection for each character level gained after Level 1. `Intelligent`, `Vicious`, `Resilient`, and `Aware` SHALL each allow at most three selections; `Light in the Dark`, `Creature Comfort`, `Armored`, and `Bonded` SHALL each allow at most one. Each selection SHALL store only its canonical option ID and required canonical target or branch.

#### Scenario: Level 4 companion exceeds base training allowance
- **WHEN** a Level 4 Beastbound character attempts to store more than three base Training selections
- **THEN** validation rejects the update and preserves the previous companion state

#### Scenario: Repeated Intelligent training
- **WHEN** Intelligent is selected for a valid Companion Experience
- **THEN** that Experience gains a sourced permanent +1 modifier per selection up to the three-selection limit

### Requirement: Passive Companion Training projects deterministic values
`Light in the Dark` SHALL add one Hope slot to the owning character, `Vicious` SHALL apply each selected damage-die or range step to the companion attack, `Resilient` SHALL add one Companion Stress slot per selection, and `Aware` SHALL add +2 Companion Evasion per selection. Projection SHALL be pure, sourced, and recomputed from base state plus canonical selections.

#### Scenario: Resolve trained companion values
- **WHEN** a companion has Light in the Dark, one damage-die Vicious selection, two Resilient selections, and one Aware selection
- **THEN** the owner has one sourced additional Hope slot and the companion resolves to d8 damage, five Stress slots, and Evasion 12

### Requirement: Companion damage and availability are explicit player-owned operations
When the player confirms that the companion takes any amount of damage, the runtime SHALL mark exactly one Companion Stress. Marking the last available Companion Stress SHALL make the companion unavailable for the scene. The next Long Rest lifecycle SHALL return the companion with exactly one Stress cleared, and a confirmed downtime Stress-clear operation on the character SHALL clear the same bounded amount of Companion Stress.

#### Scenario: Companion marks its last Stress
- **WHEN** a companion with one unmarked Stress slot confirms incoming damage
- **THEN** one Stress is marked and the companion becomes unavailable without creating an adversary or external target record

#### Scenario: Long Rest returns an unavailable companion
- **WHEN** the next Long Rest lifecycle is processed for an unavailable companion with all Stress marked
- **THEN** the companion becomes available and exactly one Companion Stress is cleared

### Requirement: Companion actions reuse global player resource rules
Confirmed Companion actions SHALL reuse the same bounded and atomic Hope, Stress, Hit Point, and Armor Slot operations as other Character Sheet mechanics. `Creature Comfort` SHALL track one use per rest and offer either player Hope gain or bounded Stress clear for both owner and companion. `Armored` SHALL atomically mark one owner Armor Slot instead of Companion Stress. A failed cost SHALL apply no Companion or owner mutation.

#### Scenario: Armored has no available Armor Slot
- **WHEN** the player chooses Armored for incoming Companion damage but cannot mark an owner Armor Slot
- **THEN** the command fails without marking an Armor Slot or Companion Stress

#### Scenario: Creature Comfort clears Stress
- **WHEN** Creature Comfort is unused, the narrative precondition is confirmed, and the Stress alternative is selected
- **THEN** owner and Companion Stress each clear by one within their bounds and the rest use is consumed atomically

### Requirement: Companion rolls never imply external resolution
The system SHALL support a player-initiated Companion Spellcast Roll, optional confirmed Hope spend for one applicable Companion Experience, and the companion's derived attack using the owner's Proficiency. A roll result SHALL NOT automatically gain Hope, activate a feature, grant follow-up advantage, mutate an adversary, or record external damage. The official follow-up guidance SHALL remain visible for player and GM resolution.

#### Scenario: Companion attacks an adversary
- **WHEN** the player rolls the companion's derived attack and damage
- **THEN** the result identifies the Companion source and owner Proficiency without storing an adversary or applying adversary damage, Stress, or conditions

#### Scenario: Companion command succeeds with Hope
- **WHEN** a player-initiated Companion Spellcast Roll succeeds with Hope
- **THEN** no resource or follow-up advantage changes automatically and the official build-on-success rule remains visible for explicit use

### Requirement: Bonded resolves only through an explicit feature workflow
When the owner marks their last Hit Point and explicitly invokes Bonded, the runtime SHALL request one d6 for each unmarked Companion Stress slot. After the linked result is explicitly confirmed, all rolled slots SHALL be marked; if any die is 6, the owner's last Hit Point SHALL clear. Unrelated or accidental rolls SHALL have no effect.

#### Scenario: Bonded succeeds
- **WHEN** an explicitly linked Bonded roll contains at least one 6 and its result is confirmed
- **THEN** the rolled Companion Stress slots are marked and the owner's last Hit Point is cleared without any external-target mutation


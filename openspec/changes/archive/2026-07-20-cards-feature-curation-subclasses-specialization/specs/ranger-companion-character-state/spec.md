## MODIFIED Requirements

### Requirement: Companion Training selections are bounded and derived
The system SHALL validate one base Training selection for each character level gained after Level 1, SHALL add one additional selection to the budget while the Beastbound Specialization card's Expert Training feature is active, and SHALL add two further selections while the Beastbound Mastery card's Advanced Training feature is active, each with source provenance. `Intelligent`, `Vicious`, `Resilient`, and `Aware` SHALL each allow at most three selections; `Light in the Dark`, `Creature Comfort`, `Armored`, and `Bonded` SHALL each allow at most one. Each selection SHALL store only its canonical option ID and required canonical target or branch.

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

### Requirement: Companion damage and availability are explicit player-owned operations
When the player confirms that the companion takes any amount of damage, the runtime SHALL mark exactly one Companion Stress. Marking the last available Companion Stress SHALL make the companion unavailable for the scene. The next Long Rest lifecycle SHALL return the companion with exactly one Stress cleared, and a confirmed downtime Stress-clear operation on the character SHALL clear the same bounded amount of Companion Stress. While the Beastbound Mastery card is active, Loyal Friend SHALL additionally allow, once per Long Rest after explicit confirmation, redirecting a qualifying final blow so that only the chosen owner Hit Point or Companion Stress is marked instead of the other's last box; it SHALL mutate no other state and SHALL never store the attack, attacker, or position.

#### Scenario: Companion marks its last Stress
- **WHEN** a companion with one unmarked Stress slot confirms incoming damage
- **THEN** one Stress is marked and the companion becomes unavailable without creating an adversary or external target record

#### Scenario: Long Rest returns an unavailable companion
- **WHEN** the next Long Rest lifecycle is processed for an unavailable companion with all Stress marked
- **THEN** the companion becomes available and exactly one Companion Stress is cleared

#### Scenario: Loyal Friend redirects a final blow
- **WHEN** the player confirms Loyal Friend with an available use and chooses who absorbs the qualifying hit
- **THEN** exactly the chosen owner Hit Point or Companion Stress is marked, the use is consumed until the next Long Rest, and no attack or attacker state is stored

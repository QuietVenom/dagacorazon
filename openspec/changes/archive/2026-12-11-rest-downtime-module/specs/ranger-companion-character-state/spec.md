## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Runtime applies Ranger Companion commands atomically
The character-state runtime SHALL validate Companion ownership, configuration, Training allowance, resolved capacities, availability, action usage, linked rolls, and player resource costs before applying a Companion command. It SHALL reuse shared player resource operations and return one immutable owner-and-companion result; rejected commands SHALL preserve both states.

#### Scenario: Companion command fails after a player cost is invalid
- **WHEN** a Companion command requires Hope or an Armor Slot the owner cannot provide
- **THEN** neither owner resources, Companion Stress, action usage, nor linked roll state changes

### Requirement: Runtime derives Companion state rather than duplicating definitions
The runtime SHALL resolve Companion Evasion, Stress capacity, attack, Experiences, Training effects, and action availability from canonical option definitions plus mutable record state. It SHALL NOT add Companion-specific copies of global resource rules or persist derived totals.

#### Scenario: Resilient selection is removed
- **WHEN** one valid Resilient Training selection is removed and marked Stress remains within the reduced capacity
- **THEN** the resolved Stress capacity decreases by one without rewriting the Companion base definition

### Requirement: Class audit actions require authoritative confirmation
Corrected Class actions SHALL treat rolls and entered trigger data as non-authoritative until the player invokes the feature and confirms its qualifying context. Player-owned stored dice and linked roll transformations SHALL retain source provenance, while narrative, ally, and adversary consequences SHALL not become executable state.

#### Scenario: Unrelated roll matches a Class trigger
- **WHEN** a completed roll appears to qualify for Ranger's Focus, Strange Patterns, or Unstoppable but no feature action is invoked
- **THEN** player resources, Class card state, Companion state, and roll history remain unchanged


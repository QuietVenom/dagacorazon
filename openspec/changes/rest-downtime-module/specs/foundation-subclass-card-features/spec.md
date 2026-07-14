## MODIFIED Requirements

### Requirement: Bard Foundation features track uses and owned results
Gifted Performer SHALL track each song's independent Long Rest use and apply only its self-owned Hit Point clear or Hope gain; ally and adversary consequences SHALL remain visible rules guidance. Rousing Speech SHALL track its Long Rest use without mutating allies. Heart of a Poet SHALL spend 1 Hope only when the player invokes it, without requiring a recorded roll, while its situational d4 remains player-managed.

#### Scenario: Troubadour repeats one song
- **WHEN** the Bard has already used Relaxing Song since their last Long Rest but has not used the other songs
- **THEN** Relaxing Song is unavailable while Epic Song and Heartbreaking Song remain available

### Requirement: Guardian Foundation features apply persistent defenses and reactions
Unwavering SHALL permanently add 1 to both damage thresholds. Iron Will SHALL expose the optional extra Armor Slot cost whenever the player invokes it, without asking for the damage type, while the related severity reduction remains player-managed. At Ease SHALL permanently add one Stress slot. Revenge SHALL mark 2 Stress when the player invokes it, without asking whether the attack succeeded or its range, while the attacker's Hit Point consequence remains player-managed.

#### Scenario: Iron Will lacks an Armor Slot
- **WHEN** the Guardian cannot mark the additional Armor Slot required by Iron Will
- **THEN** the runtime rejects that option, the reason names the Armor Slot, and nothing changes

#### Scenario: Iron Will with no damage recorded
- **WHEN** the Guardian invokes Iron Will with an Armor Slot available and no damage recorded in the app
- **THEN** the additional Armor Slot is marked

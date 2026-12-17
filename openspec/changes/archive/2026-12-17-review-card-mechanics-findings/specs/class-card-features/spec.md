## MODIFIED Requirements

### Requirement: Bard features manage Hope and Rally Dice
Make a Scene SHALL spend 3 Hope after player confirmation and SHALL leave its adversary Difficulty consequence only in visible official text. Rally SHALL expose exactly one player-owned Rally Die Feature Roll at its resolved `d6`, `d8`, or `d10` size. Rolling the Rally Die SHALL be free: it SHALL NOT consume the once-per-session use and SHALL NOT be unavailable because the use is marked. The once-per-session use SHALL be its own correctable check box, which the player marks when giving out the dice and which refreshes when a new session starts. Rally SHALL NOT store a separate die or pool, choose a destination, transform another roll, clear Stress, or interpret the result. Every permitted application of the die and every ally Rally Die SHALL remain complete official guidance without persisted ally state.

#### Scenario: Bard uses Make a Scene
- **WHEN** the Bard confirms Make a Scene with at least 3 Hope
- **THEN** exactly 3 Hope is spent and no adversary Difficulty or target state is created

#### Scenario: Bard rolls their Rally Die
- **WHEN** a Level 5 Bard invokes their Rally Die
- **THEN** the runtime requests one sourced `1d8` Feature Roll, leaves the session use as it was, and does not select or apply a destination

#### Scenario: Rally Die is rolled after the use is marked
- **WHEN** Rally's once-per-session use is already marked and the Bard invokes the Rally Die
- **THEN** the roll is requested and the use stays marked

#### Scenario: Bard gives allies Rally Dice
- **WHEN** the Bard gives out Rally Dice for the current session
- **THEN** the player marks the once-per-session check box, and ally Rally Dice remain visible instructions without persisted ally records

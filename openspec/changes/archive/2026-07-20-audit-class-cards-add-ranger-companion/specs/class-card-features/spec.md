## MODIFIED Requirements

### Requirement: Every official Class feature is explicitly curated
The catalog SHALL include the 24 features from the nine official Class Cards and SHALL explicitly classify each feature as `structured`, `partial`, or intentional `manual`. Every feature SHALL be re-audited against the canonical SRD and the current explicit-confirmation, player-owned-state, no-adversary boundary. Curated mechanics SHALL be independent of localized rules text, and validation SHALL reject a manual classification without a rationale or an executable mechanic that depends on unverified narrative, ally, or adversary state.

#### Scenario: Validate Class feature coverage
- **WHEN** the generated card catalog is checked
- **THEN** all 24 official Class features have an explicit reviewed classification, valid owned mechanics or an intentional manual rationale, and no executable adversary target

### Requirement: Bard features manage Hope and Rally Dice
Make a Scene SHALL spend 3 Hope after player confirmation and SHALL leave its adversary Difficulty consequence only in visible official text. Rally SHALL retain its once-per-session player-owned Rally Die, level-based die size, and session cleanup. Spending the owner's Rally Die SHALL explicitly choose an eligible own action roll, reaction roll, damage roll, or Stress clear; ally Rally Dice SHALL remain unresolved table guidance and SHALL not create ally state.

#### Scenario: Bard uses Make a Scene
- **WHEN** the Bard confirms Make a Scene with at least 3 Hope
- **THEN** exactly 3 Hope is spent and no adversary Difficulty or target state is created

#### Scenario: Bard spends their Rally Die on Stress
- **WHEN** the Bard selects Stress, rolls their stored Rally Die, and confirms the linked result
- **THEN** the die is consumed and the resulting Stress clear is clamped to the Bard's marked Stress

#### Scenario: Rally is used again in one session
- **WHEN** Rally has already generated dice during the current session
- **THEN** the runtime rejects another activation until a new session starts

#### Scenario: Bard gives allies Rally Dice
- **WHEN** Rally is activated for the current session
- **THEN** one owner Rally Die is stored and ally Rally Dice remain visible instructions without persisted ally records

### Requirement: Guardian features automate self-owned defensive state
Frontline Tank SHALL spend 3 Hope to clear up to 2 marked Armor Slots. Unstoppable SHALL activate once per Long Rest with its level-appropriate step die, add its current value to an explicitly connected owner damage roll, reduce incoming physical damage severity for the owner, and end when the step would exceed its maximum, the scene ends, or any rest completes. The die SHALL advance only after the player confirms that a qualifying damage roll marked at least one target Hit Point; Restrained and Vulnerable immunity SHALL remain visible guidance until the sheet owns condition state.

#### Scenario: Damage roll alone does not advance Unstoppable
- **WHEN** the Guardian completes an outgoing damage roll but does not confirm that it marked at least one target Hit Point
- **THEN** the Unstoppable Die and all card state remain unchanged

#### Scenario: Unstoppable advances after damage
- **WHEN** the Guardian confirms that the connected damage roll marked at least one target Hit Point and the die is below its maximum
- **THEN** the Unstoppable Die advances by one without storing or mutating the target

#### Scenario: Unstoppable exceeds its maximum
- **WHEN** a qualifying advance would exceed the Unstoppable Die maximum
- **THEN** Unstoppable ends and its step die and sourced effects are cleared

#### Scenario: Unstoppable clears when a rest completes
- **WHEN** a Short or Long Rest completes while Unstoppable is active
- **THEN** the Unstoppable mode ends and its step die resets to its initial face

### Requirement: Ranger features combine player automation with external targets
Hold Them Off SHALL spend 3 Hope only after the player confirms a qualifying successful weapon attack and SHALL leave additional adversary attacks to player and GM resolution. Ranger's Focus SHALL spend 1 Hope through an explicit feature workflow and store only the owner's active Focus mode after the player confirms success; the focused creature SHALL not be identified or persisted. The explicit reroll option MAY transform the owner's linked failed attack roll only after the player confirms it was against their Focus.

#### Scenario: Ranger activates Hold Them Off
- **WHEN** the Ranger confirms a successful weapon attack and spends 3 Hope
- **THEN** no additional adversary target, attack, damage, or condition state is created

#### Scenario: Successful roll does not automatically create Focus
- **WHEN** a Ranger completes a successful attack without invoking Ranger's Focus
- **THEN** Hope and Focus state remain unchanged

#### Scenario: Ranger ends Focus to reroll
- **WHEN** the Ranger confirms a failed attack was against their Focus and chooses to end the feature
- **THEN** Focus clears and a sourced replacement Duality Roll is returned without a persisted target

### Requirement: Seraph features manage Prayer Dice and partial ally effects
Life Support SHALL spend 3 Hope after confirmation and SHALL leave the ally Hit Point clear as unresolved guidance. Prayer Dice SHALL generate and store session-start d4 results using the resolved Spellcast trait count, allow selected stored values to modify the owner's linked roll or incoming damage or to gain Hope, and clear unspent results at session end. Applying a Prayer Die to an ally SHALL remain unresolved guidance and SHALL not create ally state.

#### Scenario: Seraph gains Hope from a Prayer Die
- **WHEN** the Seraph spends one stored Prayer Die to gain Hope
- **THEN** that exact stored value is consumed and Hope increases by that value up to capacity

#### Scenario: Seraph applies Prayer Die to own roll
- **WHEN** the Seraph spends a selected stored Prayer Die on a valid linked owner roll
- **THEN** the runtime returns a sourced transformed result and consumes exactly that stored value

#### Scenario: Seraph aids an ally with Prayer Die
- **WHEN** the Seraph chooses an ally application
- **THEN** the stored value is consumed only after confirmation and the ally consequence remains a visible unresolved instruction

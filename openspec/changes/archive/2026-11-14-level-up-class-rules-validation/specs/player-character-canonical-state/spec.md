## ADDED Requirements

### Requirement: Feature Domain grants retain canonical source references
The canonical record SHALL identify each feature-granted Domain choice by its source card instance, feature ID, and grant index and store its nullable selected card-instance reference. Acquisition Level, eligibility, completion, counts, and numeric effects SHALL be derived from valid source ownership. Structural validation SHALL reject malformed, duplicate, or unknown grant identities without accepting arbitrary player-supplied grants. Clearing or correcting a grant SHALL use shared reference-aware card ownership transactions and preserve unrelated state.

#### Scenario: Reconfirm a grant
- **WHEN** the player reconfirms the same grant card
- **THEN** its instance ID, mutable state, placement, and acquisition reference remain unchanged and no duplicate card is created

#### Scenario: A grant is pending
- **WHEN** a valid source grants a card but has no selection
- **THEN** its acquiring scope has one pending requirement and no card is invented

### Requirement: Grant migration and lifecycle preserve player intent
Older records SHALL migrate to the current grant-capable schema without inferring grant selections from otherwise owned cards. Existing source cards SHALL derive pending grant requirements. Migration SHALL preserve existing card identities, mutable state, authored text, and ledger choices. Lowering Levels or removing a source SHALL exclude its grant-only cards and effects from active projection while preserving recoverable source-linked choices; restoration SHALL recover valid choices and expose no-longer-valid choices for correction. Grant selections and dormant state SHALL survive portable JSON round trips.

#### Scenario: Upgrade an existing Wizard
- **WHEN** an older record owns School of Knowledge Specialization and several Domain Cards
- **THEN** migration preserves all existing cards and derives a pending Accomplished choice without guessing which card fulfilled it

#### Scenario: Hide and restore a source Level
- **WHEN** a source acquired at Level 5 has a confirmed grant and the player lowers to Level 4 then returns to Level 5
- **THEN** the grant-only card is inactive while hidden and returns with its identity and state preserved if still valid

#### Scenario: Correct the source branch
- **WHEN** School of Knowledge is replaced by a different branch
- **THEN** its grants cease contributing active requirements or grant-only card effects, unrelated acquisitions remain unchanged, and recoverable prior selections are not silently destroyed

### Requirement: HP and Stress capacity remain within SRD bounds
Shared stat resolution SHALL cap Hit Point and Stress capacity at 12 after applicable deterministic modifiers. Commands SHALL reject a new capacity Advancement that cannot increase resolved capacity, without changing the record. Assessment SHALL identify ineffective excess legacy choices in stable ledger order without deleting player intent, and projection SHALL remain bounded. Player resource marks SHALL remain correctable within resolved capacity; a capacity-decreasing correction SHALL atomically reconcile marks through the shared resource rules.

#### Scenario: Guardian or Seraph attempts a thirteenth HP
- **WHEN** a character with 7 starting HP already has five effective HP Advancements and requests another
- **THEN** the command rejects the request with a capacity reason and resolved HP remains 12

#### Scenario: Existing record exceeds the cap
- **WHEN** a structurally valid saved record would produce 13 HP or Stress
- **THEN** the record remains loadable and correctable, resolved capacity is at most 12, and assessment explains ineffective excess capacity Advancements without silently deleting them

#### Scenario: Passive modifiers and correction
- **WHEN** deterministic card modifiers bring capacity to 12 and the player changes a choice that lowers the resolved maximum below current marks
- **THEN** Builder and Sheet agree on the new maximum and reconcile marks atomically without allowing further marks beyond it

## MODIFIED Requirements

### Requirement: Assessment counts only player choices for a Level
The requirement tree for a Level SHALL contain only choices the player makes. Gains applied automatically by a Level, including the Tier Achievement Proficiency increase, SHALL NOT appear as requirement leaves and SHALL NOT affect per-Level or overall completed and total counters. Their effects SHALL remain derived by projection.

#### Scenario: Level 2 without choices
- **WHEN** a character with no owned Companion or feature-granted choice at Level 2 reaches Level 2 and has made no Level 2 choice
- **THEN** the Level 2 scope totals four requirements with none complete, and the projected Proficiency still includes the Level 2 increase

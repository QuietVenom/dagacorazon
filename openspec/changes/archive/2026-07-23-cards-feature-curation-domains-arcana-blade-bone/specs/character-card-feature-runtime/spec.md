## ADDED Requirements

### Requirement: Runtime restricts explicit rerolls to declared eligible faces
A selected-die reroll mechanic SHALL be able to declare the canonical faces eligible for selection. The runtime SHALL validate every selected die against the immutable completed roll and SHALL reject the entire transformation if any selected face is not eligible, without mutating or replacing the original result.

#### Scenario: Not Good Enough selects a 2 and a 4
- **WHEN** Not Good Enough declares faces 1 and 2 eligible and the player submits dice showing 2 and 4
- **THEN** the reroll is rejected and the completed Damage Roll remains unchanged

### Requirement: Runtime resolves acyclic derived-stat card expressions
When a card statistic is derived from another character statistic, the runtime SHALL evaluate the source from the resolved value that includes applicable direct card and Equipment modifiers. It SHALL apply the resulting modifier without persisting the derived value and SHALL reject self-referential or cyclic derived-stat dependencies. Fractional results SHALL follow the expression's declared rounding, including the SRD default of rounding up where specified by the curated feature.

#### Scenario: Untouchable combines with Bone-Touched
- **WHEN** base Agility is 2 and active Bone-Touched contributes +1 Agility
- **THEN** Untouchable resolves half of 3 rounded up and contributes +2 Evasion

### Requirement: Runtime conditions passive card effects on equipped placement
A card mechanic SHALL be able to declare a reusable equipped-placement condition sourced from canonical active Loadout versus Vault state. Its declared passive modifiers SHALL apply automatically while the card is equipped and SHALL stop automatically while it is in the Vault. The runtime SHALL NOT create or persist a toggle, mode, usage, or duplicate active flag for this condition and SHALL NOT depend on a card identifier.

#### Scenario: Equipped passive becomes inactive in the Vault
- **WHEN** a card with an equipped-placement passive moves from the active Loadout to the Vault
- **THEN** the runtime recomputes derived statistics without that passive and does not mutate any feature-owned state

### Requirement: Runtime conditions passive effects on equipped Armor
A card mechanic SHALL be able to require that the current character has an Armor item equipped. The condition SHALL resolve from canonical Equipment state, SHALL NOT depend on a card identifier, and SHALL update derived statistics when Armor is equipped or unequipped without persisting a duplicate flag.

#### Scenario: Fortified Armor loses its equipment condition
- **WHEN** the character unequips their Armor
- **THEN** Fortified Armor's +2 Major and Severe threshold modifiers cease to apply

### Requirement: Runtime applies correctable mode-conditioned effects
A card feature SHALL be able to declare a correctable Boolean mode toggle and condition modifiers or current-character resource restrictions directly on its active value. The runtime SHALL recompute derived statistics and operation eligibility immediately when the player changes the mode, SHALL reject prohibited operations atomically with sourced context, and SHALL NOT persist duplicate derived totals. A separate usage tracker SHALL remain unchanged when the mode is turned off or corrected unless the feature explicitly declares an atomic operation that changes both.

#### Scenario: Frenzied character attempts to use Armor
- **WHEN** Frenzied is active and an operation attempts to mark an Armor Slot
- **THEN** the operation is rejected without changing resources, damage, card state, or usage

#### Scenario: Frenzied mode is turned off
- **WHEN** the player changes the Frenzied mode toggle from active to inactive
- **THEN** its declared Damage Roll and Severe threshold modifiers no longer resolve, Armor Slot operations become eligible immediately, and the Long Rest usage mark is unchanged

### Requirement: Runtime supports owned permanent-Vault card effects
A card SHALL be able to declare a reusable permanent-Vault disposition. An owned card with this disposition SHALL remain in the Vault, SHALL be excluded from normal recall and Loadout movement, and SHALL contribute only its explicitly declared ownership-scoped effects to global character statistics. The runtime SHALL reject an invalid movement atomically and SHALL derive totals from canonical card state rather than persist duplicated totals.

#### Scenario: Permanent-Vault movement is rejected
- **WHEN** a normal recall or Loadout operation targets an owned permanent-Vault card
- **THEN** the operation fails without changing the card location, card state, or resolved statistics

### Requirement: Runtime confirms bounded permanent choices atomically
A card state SHALL be able to declare canonical selectable options and an exact required selection count. The runtime SHALL persist a confirmed selection only when it contains the required number of distinct allowed option identifiers, SHALL atomically replace a prior confirmed selection during correction, and SHALL apply option-conditioned modifiers only from a complete confirmed selection. An unconfigured card SHALL contribute no option-conditioned benefits until a valid selection is confirmed.

#### Scenario: A third permanent option is rejected
- **WHEN** an exactly-two selection state receives three distinct option identifiers
- **THEN** the operation is rejected and the prior confirmed selection and all derived statistics remain unchanged

#### Scenario: A permanent selection is corrected
- **WHEN** the player atomically replaces one valid pair of canonical option identifiers with another valid pair
- **THEN** the runtime persists only the replacement pair and recomputes the declared ownership-scoped modifiers without moving the card from the Vault

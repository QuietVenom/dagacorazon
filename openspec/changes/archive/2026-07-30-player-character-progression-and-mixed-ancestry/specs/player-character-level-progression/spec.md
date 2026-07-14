## ADDED Requirements

### Requirement: Level progression is freely navigable and correctable
The Builder SHALL expose every attained Level from 2 through the character's current Level and SHALL allow the player to open, replace, or clear any current Tier-achievement, Advancement, or normal Domain Card choice in any order. A derived complete Level SHALL remain editable. Earlier pending or invalid requirements SHALL NOT block later Levels, other Builder sections, or the Character Sheet.

#### Scenario: Correct a completed Level
- **WHEN** the player opens a Level whose derived requirements are complete and replaces one Advancement
- **THEN** the replacement is persisted and the Level's current status is derived again without requiring an unlock or reset

#### Scenario: Edit Level 6 before Level 2
- **WHEN** a Level 6 character has pending choices at Levels 2 through 5
- **THEN** the player can edit Level 6 and can still open the Character Sheet

### Requirement: Progression selectors enforce rules without closing Levels
Progression selectors SHALL expose choices legal for the exact ledger Level, Tier, available option marks, Class or Multiclass Domain, Advancement budget, and Subclass sequence. Confirmation SHALL re-evaluate those rules and SHALL atomically reject an illegal, stale, malformed, unknown, or dangling request without changing the record. Completed Levels SHALL remain open for clearing or replacement with another currently legal choice.

#### Scenario: Try a Domain Card above the ledger Level
- **WHEN** the player assigns a canonical Level 6 Domain Card to the Level 3 normal Domain slot
- **THEN** confirmation is rejected, the prior Level 3 selection and ownership remain unchanged, and the interface explains the Level limit

#### Scenario: Change Class after building later Levels
- **WHEN** a primary-Class correction makes several existing progression choices ineligible
- **THEN** all later choices remain assigned and visibly invalid for correction, but no new directly ineligible selection can be confirmed

### Requirement: Progression edits save canonical slot provenance
Every confirmed progression edit SHALL immutably update the exact Level and slot it addresses and SHALL save through the shared character repository before reporting success. The ledger SHALL retain only the current choice in each slot. Reconfirming an unchanged canonical choice SHALL preserve its existing instance, mutable state, and player-authored content.

#### Scenario: Reload an edited earlier Level
- **WHEN** the player changes the Level 3 Domain Card, then reloads while later Levels remain incomplete
- **THEN** the Level 3 slot references the replacement instance and unrelated Levels and card state remain unchanged

#### Scenario: Reconfirm the same Subclass card
- **WHEN** a Subclass Advancement already references the confirmed canonical definition
- **THEN** the existing instance ID and mutable state are reused

### Requirement: Progression derives requirements and effects from current choices
The system SHALL derive every Level's Tier achievement, exactly two required Advancement points, normal Domain Card acquisition, completed/total count, and `complete`, `pending`, or `invalid` state. A partial Level MAY spend zero or one point but SHALL NOT exceed two; it becomes complete only when exactly two legal points and its other required choices are present. The system SHALL enforce each option's minimum Tier and per-Tier mark limit. It SHALL project valid Trait, Hit Point, Stress, Experience, Domain Card, Evasion, Subclass, Proficiency, and automatic Level effects from canonical provenance and SHALL NOT persist completion flags, counters, final totals, or duplicated effects.

#### Scenario: Experience Advancement changes two Experiences
- **WHEN** one valid Advancement selects two distinct canonical Experiences
- **THEN** projection adds `+1` to each selected Experience and assessment consumes one Advancement slot

#### Scenario: Tier achievement is partially complete
- **WHEN** a Level 5 entry has its automatic Proficiency increase but no Tier Experience
- **THEN** the automatic increase projects, the Experience remains pending, and the displayed count is derived from the requirement leaves

#### Scenario: Tier 4 character lacks Specialization
- **WHEN** a Level 8 character selects a Subclass Advancement without previously acquiring Specialization
- **THEN** Specialization is the valid next Subclass card and Mastery remains sequence-ineligible

#### Scenario: Proficiency consumes the Level budget
- **WHEN** a Tier 3 or Tier 4 Level confirms a Proficiency Advancement
- **THEN** it consumes both Advancement points and no second Advancement can be selected for that Level

### Requirement: Advancement options enforce their SRD costs and marks
Trait, Hit Point, Stress, Experience, additional Domain Card, and Evasion Advancements SHALL begin in Tier 2. Subclass, Proficiency, and Multiclass Advancements SHALL begin in Tier 3. A Trait Advancement SHALL cost one point, select two distinct Traits unmarked in the current Tier, add `+1` to each, and allow three selections per Tier while those Trait marks remain available; Level 5 and 8 SHALL clear the prior Tier's Trait marks. Hit Point and Stress SHALL each cost one point and allow two selections per Tier. Experience SHALL cost one point, select two distinct existing Experiences, and allow one selection per Tier. Additional Domain Card and Evasion SHALL each cost one point and allow one selection per Tier. Subclass SHALL cost one point and allow one selection per Tier. Proficiency SHALL cost two points, allow one selection per Tier, add `+1` Proficiency, and increase resolved weapon damage dice count through that Proficiency. Multiclass SHALL cost two points, begin at Level 5, and allow one selection per character.

#### Scenario: Trait is already marked in the Tier
- **WHEN** a Trait Advancement attempts to select a Trait already increased during the same Tier
- **THEN** confirmation is rejected and the previous Level choices remain unchanged

#### Scenario: Tier option has no marks remaining
- **WHEN** the player attempts another Advancement whose per-Tier limit is exhausted
- **THEN** the option is unavailable and confirmation cannot add it

### Requirement: Subclass and Multiclass enforce sequence and exclusion
A Subclass Advancement SHALL acquire exactly the next missing card in Foundation, Specialization, Mastery order and SHALL never acquire Mastery before Specialization. Selecting a Subclass Advancement SHALL make Multiclass unavailable in that Tier. Selecting Multiclass SHALL make Subclass Advancement unavailable in that Tier and every other Multiclass option unavailable for the character.

#### Scenario: Attempt Mastery before Specialization
- **WHEN** the character owns only a Foundation Card and a command requests its Mastery Card
- **THEN** confirmation is rejected and Specialization remains the only legal Subclass upgrade

#### Scenario: Multiclass already exists
- **WHEN** any Level already contains the character's Multiclass Advancement
- **THEN** Multiclass is unavailable at every other Level

### Requirement: Progression acquisition transactions are atomic and reversible
Tier Experiences, Subclass cards, additional Domain Cards, and normal per-Level Domain Cards SHALL be materialized as canonical owned entries or instances referenced by their acquiring slots. Replacing or clearing a slot SHALL remove its prior materialized value only when no other canonical selection references it. An unsuccessful transaction SHALL leave the record unchanged.

#### Scenario: Replace a Tier Experience
- **WHEN** the player changes the Experience created at Level 5
- **THEN** the Level 5 slot and canonical Experience entry are replaced atomically without changing other Experiences

#### Scenario: Clear a referenced card
- **WHEN** a progression card instance is still referenced by another canonical acquisition
- **THEN** clearing one slot does not remove the shared owned instance or its state

### Requirement: Progression Domain placement is free at acquisition and correction
A Domain Card materialized by a progression slot SHALL be placeable in Vault or Loadout without Recall cost. Replacing a card SHALL inherit its current location when that location is legal. A requested Loadout placement at capacity SHALL support one atomic eligible outgoing-card move to Vault. Correcting a prior Level SHALL NOT move, delete, or reset unrelated cards.

#### Scenario: Replace a loaded Level 4 card
- **WHEN** the player replaces a Level 4 Domain Card currently in the Loadout with another canonical Domain Card
- **THEN** the replacement inherits Loadout placement without Recall cost and unrelated card state remains unchanged

#### Scenario: Acquire into a full Loadout
- **WHEN** a first-time progression acquisition requests Loadout placement at the normal limit and names an eligible outgoing card
- **THEN** the incoming card becomes owned in Loadout, the outgoing card moves to Vault, and no Stress is marked

### Requirement: Current Level changes preserve player intent
Raising the current Level SHALL add empty canonical ledger entries for newly attained Levels without inventing choices. Lowering the current Level SHALL identify every choice and owned value that would be removed and SHALL require explicit player confirmation before truncating those Levels. Canceling or failing that confirmation SHALL preserve the entire record.

#### Scenario: Raise a character from Level 4 to Level 7
- **WHEN** the player confirms Level 7
- **THEN** empty entries for Levels 5, 6, and 7 are added while Levels 2 through 4 remain unchanged

#### Scenario: Cancel a Level reduction
- **WHEN** lowering a Level 7 character to Level 4 would remove populated entries and the player cancels
- **THEN** the Level, ledger, ownership, and mutable state remain unchanged

### Requirement: Multiclass remains visible without provisional authoring
The progression interface SHALL identify Multiclass as an official two-point Advancement only at Level 5 or higher while its once-per-character and same-Tier Subclass exclusion rules permit it. Until `player-character-multiclass` is implemented, the interface SHALL preserve and present any structurally valid stored Multiclass selection but SHALL NOT fabricate or partially automate its Class, Domain, Foundation, or Spellcast-source choices.

#### Scenario: Multiclass option is inspected
- **WHEN** the player inspects eligible Level 5 Advancements before the Multiclass authoring capability exists
- **THEN** the Builder explains that Multiclass consumes two slots and remains deferred without creating placeholder selections

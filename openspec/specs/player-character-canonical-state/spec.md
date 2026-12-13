# Player Character Canonical State

## Purpose

Define the partial, versioned canonical player-character record shared by Character Builder and Character Sheet, including initial selections, per-level progression provenance, derived build assessment, and portable JSON boundaries.
## Requirements
### Requirement: Canonical record accepts partial character creation
The system SHALL persist canonical `schemaVersion: 7` `PlayerCharacterRecord` values whose `id` is a UUIDv7, whose non-null `createdBy` is a valid user UUID, and whose initial mechanical choices are explicit nullable selections. `createdBy` SHALL be `null` while no authenticated owner exists and SHALL NOT be editable as character content. Class, Foundation Subclass, single or Mixed Ancestry, Community, all six initial Traits, starting Equipment, two initial Experiences, and two initial Level 1 Domain Cards SHALL be allowed to remain empty without making the record structurally invalid. A Mixed Ancestry choice SHALL reference one composed owned instance and MAY retain an empty player-authored name. Background, Connections, and any applicable spell-carrier description SHALL remain editable narrative fields and SHALL NOT be required for mechanical completion. Universal starting supplies and one handful of gold SHALL initialize independently of these nullable choices.

#### Scenario: Save a character before choosing a Class
- **WHEN** a version-7 record has a UUIDv7 ID, nullable ownership metadata, valid Level and identity sections, and empty Class, Foundation, Heritage, Trait, Equipment, Experience, and Domain Card selections
- **THEN** structural validation succeeds and mechanical assessment reports the applicable missing choices while the universal starting grants remain available

#### Scenario: Background remains empty
- **WHEN** every required mechanical creation choice is valid but Background and Connections are empty
- **THEN** mechanical assessment does not count either narrative field as pending

#### Scenario: Local character has no authenticated owner
- **WHEN** a character is created before login and its `createdBy` value is `null`
- **THEN** structural validation succeeds without fabricating a user identifier

#### Scenario: Ownership metadata is malformed
- **WHEN** a record has a valid UUIDv7 character ID but a non-null `createdBy` value that is not a UUID
- **THEN** structural validation returns a recoverable invalid-record error

#### Scenario: Mixed Ancestry name is empty
- **WHEN** a record references a structurally valid composed ancestry with an empty player-authored name
- **THEN** structural validation succeeds and presentation can derive a localized fallback

### Requirement: Initial creation rules are derived from canonical selections
The system SHALL assess initial creation against the canonical creation reference data without persisting resolved totals. A legal initial Trait assignment SHALL contain exactly `+2, +1, +1, +0, +0, -1`; a character SHALL have two initial Experiences at `+2`, two distinct Level 1 Domain Cards from the selected primary Class Domains, and valid Tier 1 starting Equipment. A legal weapon selection SHALL contain either one eligible two-handed primary weapon with no equipped secondary weapon (an owned secondary MAY remain unequipped) or one eligible one-handed primary and one eligible one-handed secondary. The character SHALL also select one Tier 1 Armor, one allowed starting potion, and one Class Item option belonging to the primary Class. The selected Class SHALL supply its canonical Domains, starting Evasion, starting Hit Point capacity, Class Features, and Hope Feature. A newly initialized character SHALL start with 6 Stress slots, 2 Hope, and Proficiency 1. Class-specific suggested Traits and Equipment SHALL be optional presets rather than legality rules.

#### Scenario: Trait assignment has the wrong distribution
- **WHEN** all six Traits are present but their values do not form the required initial multiset
- **THEN** the record remains loadable and initial-creation assessment marks the Trait assignment invalid

#### Scenario: Advanced character still uses starting Equipment
- **WHEN** a character is created directly at Level 6 and selects initial Equipment
- **THEN** that creation selection is assessed against Tier 1 Equipment while later Equipment acquisition remains outside level progression

#### Scenario: Class has not been selected
- **WHEN** a partial character has no primary Class
- **THEN** universal starting values remain derivable while Class Domains, Evasion, Hit Point capacity, Class Features, Hope Feature, and Class Item eligibility remain unavailable

#### Scenario: Two-handed primary omits secondary
- **WHEN** an eligible Tier 1 two-handed primary, Tier 1 Armor, starting potion, and matching Class Item are selected with no secondary weapon
- **THEN** initial Equipment assessment treats the weapon selection as complete

### Requirement: Canonical record stores selections instead of derived totals
The canonical record SHALL persist canonical references, player-authored text, explicit manual adjustments, acquisition selections, and mutable play state. It SHALL NOT persist derived Tier, completion status, completion counters, available Spellcast traits, class Domains, Evasion, maximum Hit Points, maximum Stress, maximum Hope, Proficiency, final Traits, damage thresholds, or card-derived modifiers.

#### Scenario: Export a resolved Level 5 character
- **WHEN** a Level 5 character with valid creation, progression, Equipment, and cards is serialized
- **THEN** the JSON contains the source selections and mutable marks but none of the derived totals or completion summaries

### Requirement: Canonical record has one progression ledger entry per attained level
For every Level from 2 through the character's current Level, the record SHALL contain exactly one ascending progression entry for that Level. Each entry SHALL represent the applicable Tier-achievement input, structured Advancement selections with a combined derived slot cost no greater than two, and the normal Domain Card acquisition for that exact Level. Every non-null Advancement SHALL store the source Tier whose printed option it consumes separately from the ledger Level where it was acquired. The ledger SHALL store current selections and their acquisition provenance, SHALL NOT store a history of prior edits, crossed-out flags, branch ranks, covered-slot flags, or completion, and SHALL allow every slot and source Tier to be replaced or cleared after completion.

#### Scenario: Create a character directly at Level 6
- **WHEN** the player sets a new character's Level to 6
- **THEN** the canonical ledger contains entries for Levels 2, 3, 4, 5, and 6 with empty selection fields available for later completion

#### Scenario: Multiclass consumes two Advancement slots
- **WHEN** a Level 5 entry contains one structurally valid Multiclass Advancement sourced from Tier 3
- **THEN** its derived slot cost is two and the entry does not require a duplicated second Multiclass object or covered-slot flag

#### Scenario: Later Level consumes an earlier Tier mark
- **WHEN** a Level 8 entry contains Proficiency with `sourceTier: 3`
- **THEN** the ledger preserves both the Level 8 acquisition location and the Tier 3 option provenance

#### Scenario: Replace a completed slot
- **WHEN** a completed Level 3 Advancement is replaced with another structurally valid selection
- **THEN** the Level 3 entry contains the replacement and no completion or historical flag is stored

### Requirement: Progression derives tier achievements and automatic level effects
Every ledger Level SHALL require exactly two Advancement points and one normal Domain Card acquisition. Levels 2, 5, and 8 SHALL additionally require one new Experience at `+2`; reaching each of those Levels SHALL automatically contribute one Proficiency increase without persisting a completion flag. Trait advancement marks SHALL be derived for their source Tier and treated as cleared at Levels 5 and 8. Every Advancement SHALL derive its one- or two-point cost, legal source Tiers, remaining source-Tier marks, once-per-character rule, and mutual exclusion from canonical reference data. Valid Experience Advancements SHALL add `+1` to two distinct selected Experiences. Tier, the cumulative `+1` damage-threshold increase per Level after Level 1, capacities, Traits, Evasion, Proficiency, Subclass branches, and all automatic achievement effects SHALL derive from the character's current Level and ledger selections.

#### Scenario: Level 5 tier Experience is still pending
- **WHEN** a Level 5 character has no Experience assigned to the Level 5 tier-achievement slot
- **THEN** assessment reports the Experience requirement as pending while the automatic Level 5 Proficiency increase remains derived

#### Scenario: Trait marks reset at a Tier boundary
- **WHEN** a Trait was increased using a Tier 2 option and is selected again for a valid Tier 3 Trait Advancement at Level 5
- **THEN** assessment treats the earlier Tier's Trait mark as cleared and evaluates the Tier 3 selection independently

#### Scenario: Experience Advancement projects its bonus
- **WHEN** a valid Advancement selects two distinct existing Experiences
- **THEN** each selected Experience receives one derived `+1` increase without changing its persisted base modifier

#### Scenario: One-point Level remains incomplete
- **WHEN** a Level contains one legal one-point Advancement and no second Advancement
- **THEN** the selection remains saved and correctable while that Level reports one Advancement point pending

#### Scenario: Two-point option fills the Level
- **WHEN** a legal Proficiency or Multiclass Advancement is present
- **THEN** it consumes the exact two-point budget and the Level accepts no additional Advancement

### Requirement: Progression assessment is bound to acquisition level
The system SHALL evaluate every Advancement and Domain Card using the ledger Level where that selection was acquired rather than the character's final Level. A normal Domain Card acquisition and an additional-Domain Advancement are rules-valid only when they use an eligible primary-Class Domain and a card at or below that ledger Level. After a valid Multiclass acquisition, either Domain Card opportunity MAY instead use the chosen Multiclass Domain and a card at or below half that ledger Level rounded up. Commands SHALL reject a direct acquisition outside those limits. A known selection that becomes invalid after changing an earlier dependency or arrives through recoverable persisted data SHALL remain assigned and correctable while assessment identifies the acquisition-level conflict.

#### Scenario: Level 6 card is assigned to Level 3
- **WHEN** a Level 10 character's Level 3 ledger entry references a Level 6 Domain Card
- **THEN** the record remains loadable, the card remains assigned, and assessment marks that Level 3 selection invalid

#### Scenario: Level 5 Multiclass Domain card exceeds its limit
- **WHEN** a Level 5 Multiclass acquisition references a Level 4 card from its selected Domain
- **THEN** assessment marks it invalid because the allowed card Level is at most 3

### Requirement: Build assessment derives stable requirement trees
The system SHALL derive stable requirement nodes for initial creation, each Tier achievement, each Advancement slot and selected subchoice, and each normal per-level Domain Card acquisition. Every node SHALL have a stable identifier, scope, machine-readable reason, and `complete`, `pending`, or `invalid` status. Per-section, per-level, and global completed/total counts SHALL be calculated from required leaf nodes and SHALL NOT be persisted.

#### Scenario: Assess an incomplete Level 5 Multiclass
- **WHEN** the Multiclass Advancement is selected with its Class and Domain present but its Foundation Card absent
- **THEN** assessment preserves the selection, reports the Foundation subchoice as pending, and derives the Level 5 count from the current required leaves

#### Scenario: Reload a partially completed level
- **WHEN** a record with one of two Advancement slots and no normal Domain Card is saved and reloaded
- **THEN** the same source selections remain and the evaluator derives the same pending nodes without saved checkmarks

### Requirement: Rules-invalid builds remain correctable
Known canonical selections that become inconsistent because an earlier dependency was corrected, or that are loaded from recoverable canonical data, SHALL remain structurally valid and persisted. The player SHALL be able to replace or clear those selections without completing other sections first. New commands SHALL NOT confirm a choice that violates Class, Domain, Level, Tier, Advancement budget, per-Tier marks, Subclass sequence, Multiclass exclusivity, capacity, or Mixed Ancestry source distinctness. The system SHALL report preserved downstream conflicts through assessment and SHALL NOT silently delete, replace, move, or rewrite them.

#### Scenario: Change the primary Class after later Domain choices
- **WHEN** the player changes the primary Class and previously selected later Domain Cards no longer belong to an accessible Domain
- **THEN** those cards remain assigned to their ledger slots and assessment marks the affected choices invalid until the player corrects them

#### Scenario: Reject a directly illegal selection
- **WHEN** the player attempts to confirm a known card that is ineligible for its ledger slot
- **THEN** the command leaves the record unchanged and returns the applicable rule conflict

### Requirement: Structural validation is independent from build assessment
Structural validation SHALL accept empty choices and known-but-rules-invalid selections. It SHALL reject malformed shapes, unsupported versions, duplicate instance IDs, dangling internal selection references, unknown canonical definitions, invalid mutable card state, and persisted resource marks outside structurally resolved bounds. Structural failure SHALL return a recoverable typed error and SHALL NOT mutate the supplied raw value.

#### Scenario: Load a known but ineligible card
- **WHEN** a ledger slot references an existing Domain Card that is too high for its acquisition Level
- **THEN** structural validation succeeds and build assessment reports the eligibility error

#### Scenario: Load a dangling card instance reference
- **WHEN** a creation or progression slot references a card instance absent from the owned card collection
- **THEN** structural validation returns a recoverable invalid-record error without changing the raw JSON

### Requirement: Character projection derives available values without fabrication
Projection SHALL derive every authoritative value available from the current selections and SHALL explicitly identify values whose required context is missing. It SHALL NOT substitute a default Class, Trait, Spellcast trait, Equipment profile, statistic, or card to make the projection complete. The numeric value zero SHALL remain distinct from an unavailable value.

#### Scenario: Trait has not been assigned
- **WHEN** a structurally valid record has no initial value for Strength
- **THEN** the projection reports Strength as unavailable rather than `0` and Strength-dependent actions receive a missing-context reason

#### Scenario: Character has an explicit zero Trait
- **WHEN** the initial Trait distribution assigns Strength `0`
- **THEN** the projection reports the authoritative numeric value `0` and does not classify it as missing

### Requirement: Spellcast sources derive from Foundation Cards
Projection SHALL derive available Spellcast trait sources from the character's acquired Foundation Card instances. It SHALL persist neither a global authoritative Spellcast trait, a preferred source, nor Foundation-order precedence. With one available source, a Spellcast Roll SHALL use it directly. With multiple sources, each Spellcast Roll SHALL transiently recommend the source whose resolved Trait value is highest and SHALL permit the player to choose another source before rolling. When the highest value is tied, the roll SHALL require an explicit source choice rather than silently preferring one Foundation. The confirmed roll SHALL preserve its selected Foundation and Trait provenance. Reviewed non-roll highest-Spellcast expressions SHALL continue to resolve the highest available value directly without invoking the per-roll selector.

#### Scenario: Multiclass Foundations declare different Traits
- **WHEN** two acquired Foundation Cards provide Spellcast Traits with resolved values `+1` and `+3`
- **THEN** both sources remain available, the `+3` source is recommended for that Spellcast Roll, and the player can select the `+1` source before rolling

#### Scenario: Highest Spellcast values are tied
- **WHEN** two available Spellcast sources have the same highest resolved value
- **THEN** neither Foundation is silently preferred and the player must select the source for that roll

#### Scenario: Character has no Spellcast Foundation
- **WHEN** no acquired Foundation Card declares a Spellcast trait
- **THEN** the projection exposes no Spellcast source and does not invent Instinct or another Trait

### Requirement: One canonical reference record replaces prototypes
The application SHALL contain one deliberately partial Level 6 canonical reference `PlayerCharacterRecord` expressed only through `schemaVersion: 7`, a UUIDv7 character ID, `createdBy: null`, explicit creation selections, source-Tier Advancement provenance, ledger entries for Levels 2–6, canonical instances, and mutable state. Production code SHALL NOT expose or depend on a parallel derived preview character, a Level 8 preview record, preview-only Equipment definitions, or preview fallback behavior. Tests MAY use focused builders that declare only their required context and SHALL NOT introduce another shared product prototype snapshot.

#### Scenario: Open the Character entry with no saved characters
- **WHEN** storage contains no character records
- **THEN** the application may present the single current-schema reference record and all displayed values are projected from its canonical selections

#### Scenario: Search for obsolete preview exports
- **WHEN** the repository is checked after migration
- **THEN** no production or test module imports `PLAYER_CHARACTER_PREVIEW`, `PLAYER_CHARACTER_PREVIEW_RECORD`, or `PLAYER_CHARACTER_PREVIEW_EQUIPMENT`

### Requirement: Version 5 progression migrates to source-Tier provenance
The canonical parser SHALL migrate a structurally valid version-5 record to version 6 by assigning every existing Advancement the source Tier containing its ledger Level. Migration SHALL preserve Level, slot, canonical references, partial Multiclass subchoices, card instance IDs, player-authored content, and mutable state. It SHALL NOT guess that an existing selection consumed an older unmarked Tier option or persist derived crossings, ranks, or completion.

#### Scenario: Migrate a Level 8 Proficiency selection
- **WHEN** a version-5 record contains Proficiency in a Level 8 Advancement slot
- **THEN** migration produces a version-6 Proficiency selection with `sourceTier: 4` and leaves the Tier 3 Proficiency option unmarked

#### Scenario: Migrate partial Multiclass
- **WHEN** a version-5 Multiclass selection contains a secondary Class and Domain but no Foundation
- **THEN** migration preserves those subchoices, assigns the ledger Level's Tier as `sourceTier`, and assessment continues to report the Foundation as pending

### Requirement: Canonical records round-trip as portable JSON
The system SHALL serialize and parse the canonical character record without localized official text, duplicated definitions, derived values, assessment output, completion counters, or UI-only state. A successful parse/serialize/parse round trip SHALL preserve the UUIDv7 character ID, nullable `createdBy` UUID, canonical selections, and mutable state without shared object references.

#### Scenario: Round-trip a partial advanced character
- **WHEN** a structurally valid Level 6 record with UUIDv7 identity metadata and completed and empty ledger slots is serialized and parsed
- **THEN** its ID, `createdBy`, Level, nullable slots, canonical references, card states, resource marks, and player-authored text are preserved exactly

### Requirement: Universal starting inventory and gold are canonical and correctable
New records and upgraded version-6 records SHALL receive exactly one torch, one 50-foot rope, one basic-supplies entry, and one handful of gold, with no automatic potion or Class Item choice. The supplies and gold SHALL be persisted as bounded player-owned state, structurally validated, shown in the Builder and Character Sheet, and correctable by the player. A potion and Class Item SHALL be shown in inventory from their existing canonical creation selections rather than duplicated as independent persisted inventory items. Loading, changing Class, applying a preset, or revisiting Equipment SHALL NOT re-grant removed supplies or spent gold. The gold balance SHALL use the SRD's handful/bag/chest scale rather than treating a handful as a coin count or a textual inventory item.

#### Scenario: Initialize a new partial character
- **WHEN** a new record is created before any Class or Equipment choice
- **THEN** it contains the three universal supplies and one handful of gold, and the potion and Class Item remain unselected

#### Scenario: Reopen after correcting gold
- **WHEN** a player corrects the gold balance to zero and reloads the character
- **THEN** the Character Sheet still shows zero gold and does not restore the starting handful

#### Scenario: Upgrade a version-6 record once
- **WHEN** a valid version-6 record is imported or loaded and then saved and reloaded twice
- **THEN** it becomes version 7 with exactly one of each universal supply and one handful of gold, without altering its existing Equipment selections or duplicating grants

#### Scenario: Change Class after choosing a Class Item
- **WHEN** a selected Class Item is no longer valid for a newly chosen Class
- **THEN** the existing selection stays correctable and is flagged by assessment; the Character Sheet does not fabricate a replacement Class Item or duplicate it in inventory

#### Scenario: Invalid new inventory shape
- **WHEN** a version-7 record contains duplicate universal-supply IDs, an out-of-range gold value, or an oversized spell-carrier description
- **THEN** structural validation returns a recoverable invalid-record error without mutating the supplied record

### Requirement: Character Sheet inventory reflects ownership and available rules without inventing actions
The Character Sheet SHALL present the universal supplies, selected potion, selected Class Item, applicable spell carrier, and every existing owned Equipment instance as one comprehensible inventory, without duplicating an item represented by a creation selection and an Equipment instance. Catalog-backed items SHALL show their localized name, category, and available description or complete rule text; narrative-only items SHALL remain visible without fabricated statistics or actions. Equipped weapon and armor state and existing supported deterministic projections SHALL be preserved. Merely displaying or possessing an item SHALL NOT consume it, clear Hit Points or Stress, activate a feature, or create a new stat modifier; this change SHALL NOT add generic active toggles or new item-specific automation.

Weapon ownership and equipped state SHALL remain distinct. The Character Sheet SHALL reject an equip operation that would occupy more than two hands, preserve both owned weapons and their prior equipped state, and show a localized error. This guard applies when equipping either a two-handed primary beside an active secondary or a secondary beside an active two-handed primary; it SHALL NOT prevent merely owning or inspecting either weapon.

#### Scenario: Narrative supplies and selected consumable
- **WHEN** a character owns a torch, rope, basic supplies, and a Minor Health Potion
- **THEN** the sheet lists all four and shows the potion's canonical `1d4` Hit Point rule, while the supplies have no invented mechanical effect and no healing is applied

#### Scenario: Existing rules-bearing item
- **WHEN** a character already owns a Bolster Relic Equipment instance
- **THEN** the sheet lists it with the canonical Strength-bonus rule, preserves any previously supported equipment projection, and does not introduce a new activation toggle or modifier solely from this inventory change

#### Scenario: Existing equipped weapons
- **WHEN** a character has an equipped primary and secondary weapon
- **THEN** both remain visible as owned Equipment with their existing equipped state and attack projections, without duplicate inventory entries

#### Scenario: Keep a secondary behind a two-handed primary
- **WHEN** a character owns an equipped two-handed primary and an unequipped secondary, then attempts to equip the secondary
- **THEN** the Character Sheet keeps both weapons owned, leaves the secondary unequipped, and explains that the two-hand limit prevents the equip

### Requirement: Canonical record stores hidden Levels separately from the active ledger
The canonical record SHALL store Levels above the current Level that the player previously reached in a dormant progression store holding their ledger entries and the card instances and Experiences owned only by those entries. The active progression ledger SHALL continue to contain exactly one ascending entry for every Level from 2 through the current Level, and every card and Experience outside the dormant store SHALL be active. Dormant entries SHALL be strictly ascending, greater than the current Level, and no greater than 10; dormant identifiers SHALL be unique across the whole record. Dormant content SHALL be structurally validated, SHALL round-trip as portable JSON, and SHALL NOT be assessed, projected, or exposed to card runtime. A structurally invalid dormant store SHALL follow the existing recovery path.

#### Scenario: Hidden Levels do not affect the character
- **WHEN** a Level 4 record holds dormant Levels 5 through 7 including a Hit Point Advancement and a Domain Card
- **THEN** the projected Hit Points, owned cards, requirement tree, and completion counters are identical to those of the same record without dormant content

#### Scenario: Reload a record with hidden Levels
- **WHEN** a record with dormant Levels is serialized and parsed again
- **THEN** the dormant entries, card instances with their state, and Experiences are preserved exactly

#### Scenario: Reject an overlapping dormant Level
- **WHEN** a Level 6 record contains a dormant entry for Level 5
- **THEN** structural validation rejects the record instead of dropping or merging the entry

### Requirement: Older records migrate to the dormant progression store without change
Records saved before hidden Levels existed SHALL migrate to the new record version with an empty dormant progression store and no other modification to Level, ledger, cards, Experiences, or marks.

#### Scenario: Open a pre-change Level 6 record
- **WHEN** a record saved at Level 6 before this change is loaded
- **THEN** it remains Level 6 with the same ledger and owned values, and its dormant store is empty

### Requirement: Assessment counts only player choices for a Level
The requirement tree for a Level SHALL contain only choices the player makes. Gains applied automatically by a Level, including the Tier Achievement Proficiency increase, SHALL NOT appear as requirement leaves and SHALL NOT affect per-Level or overall completed and total counters. Their effects SHALL remain derived by projection.

#### Scenario: Level 2 without choices
- **WHEN** a character with no owned Companion or feature-granted choice at Level 2 reaches Level 2 and has made no Level 2 choice
- **THEN** the Level 2 scope totals four requirements with none complete, and the projected Proficiency still includes the Level 2 increase

### Requirement: Assessment includes Companion level-up choices for a Beastbound Ranger
While a Beastbound Foundation is owned, the requirement tree of each attained Level after the Level at which the Companion joined SHALL include one Companion training choice, the additional training choices granted by an owned Beastbound Specialization or Mastery at the Level where that card was acquired, and a Companion Experience choice at those of Levels 2, 5, and 8 that come after the joining Level. Completion SHALL be derived from the Companion's ordered training and Experiences without storing a Level on each selection. Without a Beastbound Foundation these requirements SHALL be absent.

#### Scenario: Beastbound Level 2
- **WHEN** a Beastbound Ranger reaches Level 2 and has made no Level 2 choice
- **THEN** the Level 2 scope totals six requirements with none complete

#### Scenario: Beastbound Level 3 after one training
- **WHEN** that Ranger at Level 3 has taken exactly one Companion training
- **THEN** the Level 2 Companion training is complete and the Level 3 Companion training is pending

#### Scenario: Change to Wayfinder
- **WHEN** the Ranger replaces Beastbound with Wayfinder
- **THEN** no Level reports a Companion requirement

#### Scenario: Companion gained through Multiclass at Level 5
- **WHEN** a Level 8 character took a Beastbound Multiclass at Level 5
- **THEN** Levels 2 through 5 report no Companion requirement, Levels 6 through 8 each report one Companion training, and only Level 8 reports a Companion Experience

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

### Requirement: Version 13 records migrate to the joining-Level Companion allowance
A version 13 record SHALL migrate to version 14 with no change unless its Companion was gained through Multiclass and holds more training or Experiences than its joining Level allows. In that case the allowed progress SHALL stay active, in order, and the remainder SHALL move to the hidden progression store. No stored choice SHALL be deleted.

#### Scenario: Primary Ranger record
- **WHEN** a version 13 Level 6 Beastbound Ranger record is loaded
- **THEN** it becomes version 14 with the same Companion training and Experiences

#### Scenario: Multiclass Companion trained retroactively
- **WHEN** a version 13 Level 6 record whose Companion joined at Level 5 holds five trainings and four Experiences
- **THEN** it loads as version 14 with one active training and two Experiences, and four trainings and two Experiences saved hidden

### Requirement: Version 14 records migrate to the homebrew section without change
The canonical record SHALL be version 15, which adds a top-level `homebrew` object holding a `vault` list. A version 14 record SHALL migrate to version 15 by gaining `"homebrew": { "vault": [] }` with no other change to any field. Structural validation of a version 15 record SHALL require the `homebrew` object, SHALL accept only the `vault` key in it, and SHALL require each `vault` entry to hold a `definitionId` and a `cardInstanceId` that is the ID of a Domain Card instance in `cards` with that definition, referenced by no other section and by no other `vault` entry. An entry with a null `cardInstanceId` is completed when the record is read and SHALL NOT pass validation as it is.

#### Scenario: Migrate a version 14 record
- **WHEN** a version 14 record is loaded
- **THEN** it becomes version 15 with an empty `homebrew.vault` and every other field equal

#### Scenario: Entry that references a card of another section
- **WHEN** a version 15 record's `homebrew.vault` entry references the instance that a level-up Domain Card slot also references
- **THEN** structural validation rejects the record

#### Scenario: Entry whose instance has another definition
- **WHEN** a `homebrew.vault` entry names one card and references an instance of a different card
- **THEN** structural validation rejects the record

#### Scenario: Unknown key in the section
- **WHEN** a version 15 record's `homebrew` object has a key other than `vault`
- **THEN** structural validation rejects the record

### Requirement: Version 15 records migrate to the conditions list without change
The canonical record SHALL be version 16, which adds a top-level `conditions` list holding the character's own conditions. Each entry SHALL be one of `hidden`, `restrained`, or `vulnerable`, without repeats. A version 15 record SHALL migrate to version 16 by gaining an empty list, with every other field unchanged. The projection SHALL expose the list to the Sheet and to card conditions.

#### Scenario: Upgrade
- **WHEN** a version 15 record is read
- **THEN** it becomes version 16 with an empty `conditions` list and every other field equal

#### Scenario: Unknown condition
- **WHEN** a version 16 record's `conditions` list holds a value other than the three conditions, or a repeat
- **THEN** structural validation rejects the record

#### Scenario: Loaded file
- **WHEN** a character file with an unknown or repeated condition is loaded
- **THEN** the list is repaired to its valid entries and the load report names the change

### Requirement: Record upgrade retires card states a definition no longer declares
When a card definition stops declaring a state, the record upgrade SHALL drop that stored state from every instance of the card, and SHALL add each newly declared state with its initial value. A stored state whose definition still declares it SHALL keep its value.

#### Scenario: Retired state
- **WHEN** a stored card instance holds a state its definition no longer declares
- **THEN** the upgraded record does not hold it and the character loads

### Requirement: Equipment added on the Sheet is canonical and survives the Builder
The record's `equipment` list SHALL accept any item of the equipment catalogue added from the Sheet, as a new unequipped reference with its own ID, up to 20 references of one item. Any unequipped reference SHALL be removable from the Sheet, starting equipment included; an equipped reference SHALL be refused with the reason. The creation section MAY keep naming a starting weapon or armor whose reference is no longer in `equipment`: that choice reads as made and then removed, it SHALL NOT make the record invalid, and the Builder SHALL NOT ask for it again. A loaded file SHALL lose a starting reference only when the load itself dropped that item because its definition is unknown. The Builder SHALL keep added references when it changes or clears starting equipment.

#### Scenario: Add and validate
- **WHEN** a catalogue item is added to a valid record
- **THEN** the record stays valid and the projection lists the item unequipped

#### Scenario: Starting equipment
- **WHEN** the weapon chosen at creation is unequipped and removed
- **THEN** it leaves `equipment`, the record stays valid, and the assessment of the creation choices does not change

#### Scenario: Equipped item
- **WHEN** removal is requested for an equipped item
- **THEN** nothing changes and the reason is reported

### Requirement: Version 16 records migrate to the scars count without change
The canonical record SHALL be version 17, which adds a top-level `scars` count: a whole number from 0 to the six Hope slots. A version 16 record SHALL migrate by gaining `scars: 0`, with every other field unchanged. The projection SHALL resolve the Hope maximum as six minus the scars, never below zero, and SHALL expose the count to the Sheet. A loaded file with a count outside the range SHALL be repaired into it, and marked Hope SHALL be clamped to the resolved maximum.

#### Scenario: Upgrade
- **WHEN** a version 16 record is read
- **THEN** it becomes version 17 with `scars` 0 and every other field equal

#### Scenario: Two scars
- **WHEN** a record holds two scars
- **THEN** the resolved Hope maximum is 4

#### Scenario: Out of range
- **WHEN** a version 17 record holds a scars count that is not a whole number from 0 to 6
- **THEN** structural validation rejects the record

### Requirement: A character with no armor equipped uses the unarmored values
The base Armor Score and damage thresholds SHALL come from the armor in the armor slot. With nothing in the armor slot, a character whose starting armor was chosen SHALL have a base Armor Score of 0, no Armor Slots, a Major threshold equal to the Level, and a Severe threshold equal to twice the Level, as the SRD states. A character whose starting armor was never chosen SHALL keep the pending creation choice instead.

#### Scenario: Armor taken off
- **WHEN** a Level 3 character unequips their only armor
- **THEN** the base Armor Score is 0, the Major threshold 3, and the Severe threshold 6

### Requirement: The projection names the parts of each base value
For each base value it resolves (Evasion, Hit Points, Stress, Hope, Proficiency, and the six Traits) the projection SHALL give the parts that add up to it: the starting or class value, the value chosen at creation, each level-up that raised it with its Level, and the scars. The parts SHALL always add up to the base value.

#### Scenario: Proficiency at Level 5
- **WHEN** a Level 5 character with no Proficiency advancement is projected
- **THEN** the Proficiency parts are a starting value of 1 and one part for each of Levels 2 and 5

### Requirement: Version 17 records migrate to the custom objects list without change
The canonical record SHALL be version 18, which adds a top-level `customObjects` list. Each entry SHALL hold exactly `id`, `kind` with the value `custom_object`, `name` (trimmed, 1 to 60 characters), and `description` (up to 500 characters), with unique IDs and at most 50 entries. An entry with any other field, a missing field, or a value out of bounds SHALL make the record structurally invalid. A version 17 record SHALL migrate by gaining an empty list. The projection SHALL list each entry in the inventory under its own category, never as equipment, and no rule SHALL read it. A loaded file SHALL lose each entry that is not valid, and the load report SHALL name each one; the rest of the character SHALL load.

#### Scenario: Upgrade
- **WHEN** a version 17 record is read
- **THEN** it becomes version 18 with an empty `customObjects` list and every other field equal

#### Scenario: Extra field
- **WHEN** a version 18 record holds a custom object with a `damage` field
- **THEN** structural validation rejects the record

#### Scenario: Loaded file with an extra field
- **WHEN** a character file holds one valid custom object and one with a `damage` field
- **THEN** the valid one loads, the other does not, and the load report names it

### Requirement: Version 18 records migrate to version 19 by renaming the creator field
From version 19 the section for extra cards is `extraCards` and the field for who made the record is `creator`. A version 18 record SHALL migrate to version 19 by renaming its top-level `createdBy` field to `creator`, with every other field equal. A version 14 record SHALL gain an empty `extraCards` section when it is upgraded. No upgrade step SHALL read the name that section had in versions 15 to 18: that word is kept for content the table writes, so a stored record that still carries it SHALL be invalid, and a file that carries it SHALL load with that section listed in the loading report as an unknown field and its cards offered through "Keep as extra".

#### Scenario: Migrate a version 18 record
- **WHEN** a version 18 record with `createdBy: null` and an `extraCards` section is read
- **THEN** it becomes version 19 with `creator: null`, it has no `createdBy` field, and every other field is equal

#### Scenario: Load a file that carries the old section name
- **WHEN** a character file of version 15 whose extra cards are under the old section name is loaded
- **THEN** the loading report lists that section as an unknown field and each of its cards as a card nothing vouches for, and the cards the player marks "Keep as extra" are imported as extra cards

### Requirement: Version 19 records migrate to version 20 by moving the Loyal Friend mark to its card
The canonical record SHALL be version 20, in which the Companion holds no `loyalFriendUsed` field: Loyal Friend's once-per-Long-Rest use is a declared use of the Beastbound Mastery card. A version 19 record SHALL migrate to version 20 by removing that field from its Companion and, when it was spent and the character holds the Mastery card, marking that card's use as spent, with every other field equal. A record with no Companion SHALL only change its version.

#### Scenario: Migrate a spent use
- **WHEN** a version 19 record whose Companion has `loyalFriendUsed: true` and whose cards include Beastbound's Mastery is read
- **THEN** it becomes version 20, the Companion has no `loyalFriendUsed` field, and the Mastery card's Loyal Friend use is 1 of 1 spent

#### Scenario: Migrate a record with no Companion
- **WHEN** a version 19 record with `companion: null` is read
- **THEN** it becomes version 20 with every other field equal

### Requirement: Every stored or exported document names its creator
Every JSON document the application stores or exports SHALL carry a `creator` field at its root: a player character record, a character file, a Workshop resource and its file, a Canvas session and its file, and a backup. `creator` SHALL be the user's UUID once accounts exist and SHALL be `null` until then. A document that lacks the field SHALL be read as having no creator and SHALL gain `creator: null` the next time it is written; its absence SHALL NOT be an error and SHALL NOT be reported to the player. A value that is neither `null` nor a UUID SHALL be read as no creator when a document is loaded from a file. Editing or re-exporting a document SHALL keep the creator it has. A custom object inside a character is not a document and SHALL NOT gain the field.

#### Scenario: Export a resource made before the field existed
- **WHEN** an adversary saved before this requirement is exported
- **THEN** its file has `"creator": null` at the root

#### Scenario: Load a file without the field
- **WHEN** a character file, a resource file, or a Canvas session file with no `creator` is loaded
- **THEN** it loads as before and the loaded document has `creator: null`, with nothing about it in the loading report

#### Scenario: Keep a creator through an edit
- **WHEN** a resource whose `creator` is a user UUID is edited and saved
- **THEN** its `creator` is unchanged

#### Scenario: Reject a creator that is not a user ID in a stored record
- **WHEN** a stored character record's `creator` is a string that is not a UUID
- **THEN** the record is invalid


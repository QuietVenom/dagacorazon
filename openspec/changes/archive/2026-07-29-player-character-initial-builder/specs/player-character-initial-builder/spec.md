## ADDED Requirements

### Requirement: New characters use database-ready identity metadata
Creating a character SHALL generate a `PlayerCharacterRecord` whose `id` is a UUIDv7 and whose `createdBy` is `null` while no authenticated user context exists. The Builder SHALL NOT expose `createdBy` as an editable field or fabricate a user UUID. A future authenticated persistence boundary MAY supply a valid user UUID without changing the character ID contract.

#### Scenario: Create while unauthenticated
- **WHEN** the player starts a new local character without a login session
- **THEN** the record receives a UUIDv7 character ID and `createdBy: null`

### Requirement: Character routes address one exact record
The application SHALL expose a character-specific Sheet route and a character-specific Builder route whose dynamic parameter is the canonical UUIDv7 character ID. Opening either route SHALL resolve that exact record rather than selecting the first stored character. The character entry route SHALL route to an existing character or the canonical reference experience, and the new-character entry SHALL create and persist one empty record before replacing the URL with its canonical Builder route.

#### Scenario: Two characters are open in separate tabs
- **WHEN** two browser tabs open Builder or Sheet routes with different character IDs
- **THEN** each tab reads and edits only the record named by its route

#### Scenario: Route contains an invalid identifier
- **WHEN** a character route parameter is not a UUIDv7
- **THEN** the route presents a recoverable not-found state and does not fall back to another character

### Requirement: Builder navigation never depends on completion
The initial Builder SHALL provide freely navigable sections for Getting Started, Class, Heritage, Experiences, and initial Equipment and Domain choices. Every section SHALL remain reachable regardless of pending or invalid choices, and the Character Sheet link SHALL remain available at all times. Navigation state SHALL remain UI state and SHALL NOT be persisted as character completion data.

#### Scenario: Open the Sheet before choosing a Class
- **WHEN** the character still has no Class and the player activates the Character Sheet link
- **THEN** the Sheet opens for that character and presents unavailable Class-dependent values without redirecting back to the Builder

#### Scenario: Jump from Heritage to Equipment
- **WHEN** earlier Class or Trait choices are pending
- **THEN** the player can still navigate directly to Equipment

### Requirement: Builder saves committed edits immediately
Every confirmed mechanical selection SHALL be validated structurally, applied immutably to the current canonical record, and saved through the shared character repository before the Builder reports the edit as committed. Narrative text SHALL save on an explicit field commit or bounded debounce rather than requiring a final submit action. Invalid stored data SHALL remain a recovery state and SHALL NOT be overwritten by a reference or empty record.

#### Scenario: Select a Community and reload
- **WHEN** the player confirms a Community and reloads without completing any other section
- **THEN** the same Community instance remains selected and all other empty choices remain pending

#### Scenario: Storage is malformed
- **WHEN** the Builder encounters malformed or unsupported stored character data
- **THEN** it preserves the raw payload, blocks writes, and presents the repository recovery state

### Requirement: Getting Started supports partial advanced characters
The Builder SHALL allow identity fields to be edited in any order and SHALL allow a target Level from 1 through 10. Changing the Level SHALL normalize the canonical ledger to exactly Levels 2 through the selected Level without inventing Tier Experiences, Advancements, or Domain Cards. Name, pronouns, description, Background, and Connections MAY remain empty and SHALL NOT block mechanical navigation or Sheet access.

#### Scenario: Begin directly at Level 6
- **WHEN** the player selects Level 6 before making the other initial choices
- **THEN** the record gains empty ledger entries for Levels 2–6 and remains usable in Builder and Sheet

### Requirement: Class and Foundation selections use canonical card instances
The Builder SHALL list canonical Classes and only the Foundation Subclasses belonging to the selected Class. A confirmed selection SHALL materialize or replace the corresponding always-active canonical card instance. Changing the Class SHALL preserve the current Foundation, Domain, and later progression selections and allow assessment to mark incompatible references invalid instead of silently deleting them.

#### Scenario: Choose a Sorcerer Foundation
- **WHEN** Sorcerer is selected
- **THEN** only Sorcerer Foundation Cards are offered and the confirmed Foundation becomes an owned always-active instance

#### Scenario: Change Class after choosing Domains
- **WHEN** the player changes the primary Class after selecting initial Domain Cards
- **THEN** the Domain instances remain assigned and assessment marks any inaccessible Domains invalid until corrected

### Requirement: Heritage supports the current single-Ancestry boundary
The Builder SHALL allow one canonical Ancestry Card and one canonical Community Card to be selected and corrected independently. Each confirmed selection SHALL materialize or replace an always-active canonical instance. Mixed Ancestry composition SHALL remain deferred to its dedicated capability and SHALL NOT be approximated by duplicating source features.

#### Scenario: Replace a Community
- **WHEN** the player replaces the current Community with another canonical Community
- **THEN** the acquisition slot and owned instance are replaced atomically without affecting the Ancestry selection

### Requirement: Traits support manual and suggested assignment
The Builder SHALL expose all six Traits, allow the player to assign and correct each value, and present the required `+2, +1, +1, +0, +0, -1` distribution. It SHALL offer the selected Class preset as an optional atomic action and SHALL derive complete, pending, or invalid status from the canonical assessment rather than blocking nonconforming edits.

#### Scenario: Duplicate the +2 value
- **WHEN** a player manually creates a Trait distribution containing two `+2` values
- **THEN** the record remains saved and correctable while the Trait section is marked invalid

### Requirement: Starting Equipment uses canonical eligibility and presets
The Builder SHALL offer only eligible Tier 1 starting weapons and Armor, enforce the two-handed or paired one-handed weapon shape through assessment, offer the two canonical starting potions, and offer only Class Item options belonging to the selected Class. The selected Class Equipment preset SHALL be optional, SHALL reference current canonical definitions, and SHALL remain fully correctable after application.

#### Scenario: Select a two-handed weapon
- **WHEN** the player confirms an eligible two-handed primary weapon
- **THEN** no secondary weapon is required and any later incompatible secondary selection is reported for correction

#### Scenario: Equipment guide contains older statistics
- **WHEN** a suggested Equipment ID resolves to a current English SRD definition whose statistics differ from the guide that supplied the suggestion
- **THEN** the Builder displays and persists the current canonical definition without copying the older statistics

### Requirement: Experiences are player-authored canonical entries
The Builder SHALL provide exactly two initial Experience slots whose player-authored names are stored as canonical Experience entries with modifier `+2`. Replacing or clearing one slot SHALL update that slot and its referenced Experience atomically without changing the other Experience or interpreting the text as executable mechanics.

#### Scenario: Enter one Experience
- **WHEN** the player commits a name in the first Experience slot and leaves the second empty
- **THEN** the first canonical Experience exists at `+2` and assessment reports only the second slot pending

### Requirement: Initial Domain Cards respect Class access
The Builder SHALL offer Level 1 Domain Cards from either Domain of the selected primary Class, SHALL allow both cards to come from the same Domain, and SHALL require two distinct definitions. Confirming a slot SHALL create or replace one canonical owned Domain instance without Recall cost and place a first-time initial acquisition in the Loadout subject to canonical location policies.

#### Scenario: Choose two cards from one Domain
- **WHEN** both selected Level 1 Domain Cards are distinct and belong to one Domain available to the Class
- **THEN** both selections are complete and their instances enter the initial Loadout without marking Stress

#### Scenario: Class is missing
- **WHEN** no primary Class is selected
- **THEN** the Domain section remains accessible, explains the missing source, and creates no fabricated Domain access

### Requirement: Builder presents derived progress accessibly
Each Builder section and the overall flow SHALL present complete, pending, and invalid counts derived from stable assessment nodes. The responsive interface SHALL use semantic controls, visible keyboard focus, associated labels, announced validation changes, touch targets of at least 44 by 44 CSS pixels, and layouts that do not require horizontal page scrolling at mobile widths. It SHALL NOT persist checkmarks, counters, active section, search text, or other UI-only state.

#### Scenario: Invalid Equipment is reported on mobile
- **WHEN** a saved Equipment combination becomes invalid after a Class or preset change on a narrow viewport
- **THEN** the section remains navigable and the accessible error and correction controls remain visible without horizontal page scrolling


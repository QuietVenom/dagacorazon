## MODIFIED Requirements

### Requirement: Builder navigation never depends on completion
The Builder SHALL provide freely navigable sections for Getting Started, Class, Heritage, Experiences, initial Equipment and Domain choices, and Level Up. Every section and attained Level SHALL remain reachable regardless of pending, complete, or invalid choices, and the Character Sheet link SHALL remain available at all times. Navigation state, including the selected Level, SHALL remain URL or UI state and SHALL NOT be persisted as character completion data.

#### Scenario: Open the Sheet before choosing a Class
- **WHEN** the character still has no Class and the player activates the Character Sheet link
- **THEN** the Sheet opens for that character and presents unavailable Class-dependent values without redirecting back to the Builder

#### Scenario: Jump from Heritage to Equipment
- **WHEN** earlier Class or Trait choices are pending
- **THEN** the player can still navigate directly to Equipment

#### Scenario: Jump to a later attained Level
- **WHEN** a Level 6 character has incomplete initial creation and incomplete Levels 2 through 5
- **THEN** the player can navigate directly to the Level 6 progression panel

### Requirement: Heritage supports single and Mixed Ancestry
The Builder SHALL allow one canonical Community Card and either one canonical Ancestry Card or one composed Mixed Ancestry to be selected and corrected independently. Single Ancestry SHALL materialize one ordinary always-active instance. Mixed Ancestry SHALL materialize one always-active composed instance from a canonical top source and canonical bottom source and SHALL allow an optional player-authored name. Changing modes or sources SHALL be atomic and SHALL preserve unrelated Community, Class, Domain, and progression choices.

#### Scenario: Replace a Community
- **WHEN** the player replaces the current Community with another canonical Community
- **THEN** the acquisition slot and owned instance are replaced atomically without affecting the Ancestry selection

#### Scenario: Choose Mixed Ancestry
- **WHEN** the player confirms two different ancestry sources for the top and bottom positions
- **THEN** the creation ancestry slot references one composed always-active instance and Heritage assessment derives completion

#### Scenario: Return to Single Ancestry
- **WHEN** the player replaces a Mixed Ancestry with one canonical Ancestry Card
- **THEN** the composed instance is replaced atomically and unrelated owned cards and mutable state remain unchanged


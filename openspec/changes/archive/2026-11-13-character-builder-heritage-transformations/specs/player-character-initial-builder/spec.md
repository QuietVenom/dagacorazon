## MODIFIED Requirements

### Requirement: Heritage supports single and Mixed Ancestry
The Builder SHALL allow one canonical Community Card and either one canonical Ancestry Card or one composed Mixed Ancestry to be selected and corrected independently. Single Ancestry SHALL materialize one ordinary always-active instance. Mixed Ancestry SHALL materialize one always-active composed instance from a canonical top source and canonical bottom source and SHALL allow an optional player-authored name. The Heritage flow SHALL additionally offer zero or one optional canonical Transformation Card independently of Ancestry and Community; Transformation SHALL NOT be required for Heritage completion. Changing any of these choices SHALL be atomic and SHALL preserve unrelated Community, Ancestry, Transformation, Class, Domain, and progression choices, except the choice being replaced and its own obsolete state.

#### Scenario: Replace a Community
- **WHEN** the player replaces the current Community with another canonical Community
- **THEN** the acquisition slot and owned instance are replaced atomically without affecting the Ancestry or Transformation selection

#### Scenario: Choose Mixed Ancestry
- **WHEN** the player confirms two different ancestry sources for the top and bottom positions
- **THEN** the creation ancestry slot references one composed always-active instance and Heritage assessment derives completion

#### Scenario: Return to Single Ancestry
- **WHEN** the player replaces a Mixed Ancestry with one canonical Ancestry Card
- **THEN** the composed instance is replaced atomically and unrelated owned cards and mutable state remain unchanged

#### Scenario: Complete Heritage without Transformation
- **WHEN** the player has a valid Ancestry and Community but no Transformation
- **THEN** Heritage is complete and the optional Transformation remains visibly unselected

## ADDED Requirements

### Requirement: Heritage previews official features before confirmation
The Builder SHALL display a distinct preview and saved state for each Heritage choice. A single Ancestry preview SHALL include both complete feature texts; a Mixed Ancestry preview SHALL include the chosen top and bottom feature text and source; a Community preview SHALL include its complete feature text; a Transformation preview SHALL include its complete features, benefit and drawback, and source context. Long explanatory guidance SHALL be available through an accessible disclosure or dialog without obscuring the choice controls by default.

#### Scenario: Compare a different Ancestry
- **WHEN** the player previews another Ancestry without confirming it
- **THEN** the interface distinguishes the preview from the saved Ancestry and the character record remains unchanged

#### Scenario: Inspect a Transformation drawback
- **WHEN** the player opens a Transformation preview
- **THEN** its drawback is visible before confirmation along with its benefit and narrative context

### Requirement: Heritage choice flow remains accessible on mobile
Heritage selection and guidance SHALL be usable by keyboard and touch, SHALL provide controls with at least a 44-pixel target, SHALL maintain visible focus, and SHALL not produce horizontal overflow at common mobile and desktop widths. Single/Mixed Ancestry mode SHALL show its selected state with a theme-aligned highlighted surface instead of relying on the browser-blue radio indicator, while preserving native radio semantics. Shapeshifter form and feature preview SHALL use the available responsive width rather than an isolated narrow card. Dialogs or sheets SHALL have an explicit close path and keep their content scrollable without trapping the user.

#### Scenario: Choose Heritage on a narrow viewport
- **WHEN** a player uses the Builder at a 390-pixel viewport
- **THEN** they can inspect, select, correct, and dismiss each Heritage choice without horizontal scrolling

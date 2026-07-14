## MODIFIED Requirements

### Requirement: Heritage choice flow remains accessible on mobile
Heritage selection and guidance SHALL be usable by keyboard and touch, SHALL provide controls with at least a 44-pixel target, SHALL maintain visible focus, and SHALL not produce horizontal overflow at common mobile and desktop widths. Single/Mixed Ancestry mode SHALL show its selected state with a theme-aligned highlighted surface instead of relying on the browser-blue radio indicator, while preserving native radio semantics. The Heritage section SHALL NOT contain a Shapeshifter form or feature control; that choice belongs to the Character Sheet. Dialogs or sheets SHALL have an explicit close path and keep their content scrollable without trapping the user.

#### Scenario: Choose Heritage on a narrow viewport
- **WHEN** a player uses the Builder at a 390-pixel viewport
- **THEN** they can inspect, select, correct, and dismiss each Heritage choice without horizontal scrolling

#### Scenario: Shapeshifter selected in Heritage
- **WHEN** the saved Transformation is Shapeshifter
- **THEN** the Heritage section shows the Transformation's rules and no Ancestry form or feature selector

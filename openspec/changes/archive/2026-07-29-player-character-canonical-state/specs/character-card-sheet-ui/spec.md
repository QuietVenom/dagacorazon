## MODIFIED Requirements

### Requirement: Character Sheet resolves cards from character state
The Character Sheet SHALL receive or load a structurally valid canonical character record, including a partial or rules-invalid build, and SHALL project only the official card content, active modifiers, resources, statistics, and actions supported by its current authoritative selections. It SHALL derive those values from catalogs, the character assessment, and card runtime rather than duplicated text, persisted totals, or fabricated defaults.

#### Scenario: Active passive modifier changes a displayed stat
- **WHEN** a qualifying Touched card enters or leaves the Loadout on a character with the required resolved statistic
- **THEN** the affected Character Sheet stat updates from runtime-derived modifiers without persisting that modifier on the character

#### Scenario: Card dependency is missing
- **WHEN** a partial character owns a card whose action requires a Trait or resource capacity that is not yet authoritative
- **THEN** the Sheet preserves the card and official rules text while presenting the action as unavailable with a recoverable missing-context reason

## ADDED Requirements

### Requirement: Character Sheet remains accessible for incomplete builds
The Character Sheet SHALL render every structurally valid record regardless of pending or rules-invalid creation and progression choices. It SHALL present available identity, level, cards, Equipment, resources, and statistics; represent unavailable values distinctly from zero; and SHALL NOT redirect the player back to the Builder or require a completed level checklist.

#### Scenario: Open a Level 6 character with pending levels
- **WHEN** a structurally valid Level 6 record has empty Advancement and Domain Card slots in earlier ledger entries
- **THEN** the Character Sheet opens, projects every currently authoritative value, and leaves the pending choices to the derived build assessment

#### Scenario: Class has not been selected
- **WHEN** a structurally valid record has no Class selection
- **THEN** the Character Sheet opens with Class-dependent values explicitly unavailable and does not display invented Evasion, Hit Points, Domains, features, or Spellcast trait

### Requirement: Character Sheet uses granular mechanical readiness
The Character Sheet SHALL determine availability for each action from the exact authoritative inputs required by that action rather than from a global character-complete flag. Missing context SHALL disable only dependent mechanics and SHALL expose an accessible reason. Rules-invalid build choices SHALL not be interpreted as successful game events.

#### Scenario: Weapon attack lacks its Trait
- **WHEN** an equipped weapon is present but its required Trait has not been assigned
- **THEN** that attack is unavailable with a missing-Trait reason while unrelated readable and operable sections remain accessible

#### Scenario: Explicit Trait is zero
- **WHEN** an action's required Trait is authoritatively assigned `0`
- **THEN** the action treats zero as a valid modifier and does not disable it as missing

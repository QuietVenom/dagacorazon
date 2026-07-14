## ADDED Requirements

### Requirement: Character Sheet presents audited Codex spells at feature scope
The Character Sheet SHALL render every approved Codex Grimoire spell and standalone Spell through shared feature-scoped Spellcast, Feature, Damage, resource, usage, tracker, reminder, and mode controls. A feature SHALL display at most one control for each distinct approved operation. Separate Grimoire spells SHALL retain independent provenance and controls. The sheet SHALL preserve separate SRD decision windows and SHALL NOT display executable targets, Reaction Rolls, locations, structures, summoned entities, external conditions, external damage application, or inferred success.

#### Scenario: Player inspects Book of Illiat
- **WHEN** Book of Illiat is active
- **THEN** Arcane Barrage presents one selected Spend Hope and Damage Roll action, Telepathy presents one generic Spend 1 Hope action, and neither feature duplicates a resource control

#### Scenario: Player casts Teleport
- **WHEN** Teleport is available
- **THEN** the UI presents one sourced Spellcast Roll (16), complete familiarity modifier text, and an independently correctable Long Rest use without a familiarity or destination input

#### Scenario: Player inspects Book of Ronin
- **WHEN** Book of Ronin is active
- **THEN** Transform presents one Spellcast Roll (15) and Eternal Enervation presents one separate Spellcast Roll with no fixed Difficulty plus its Long Rest use

#### Scenario: Player activates Magic Immunity
- **WHEN** Magic Immunity is active after Spend 5 Hope
- **THEN** the UI presents a correctable active magic-immunity warning and its next-rest lifecycle without claiming that generic marks or a typed damage event were automatically blocked

### Requirement: Character Sheet presents audited Grace controls without cross-character mutation
The Character Sheet SHALL present Grace's explicit current-character costs, recovery, usages, tokens, sourced rolls, Duality rerolls, placement rules, and permanent-Vault disposition through generic controls. Ally and target effects SHALL remain complete official text and SHALL NOT be represented as mutations of another character, adversary, or card collection.

#### Scenario: Player inspects Master of The Craft
- **WHEN** the character owns Master of The Craft
- **THEN** the card remains permanently in the Vault with complete canonical Experience benefit text and no Recall or Loadout action

`TODO(character-sheet-advanced-experience-benefits)`: after advanced Character Sheet construction establishes stable Experience configuration, the Vault SHALL offer the current Experiences for correctable one-at-`+3` or two-at-`+2` selection and derive the global modifiers.

#### Scenario: Player uses Never Upstaged
- **WHEN** Never Upstaged has 4 current tokens and the player selects 2 spend tokens
- **THEN** the UI previews a `+10` damage bonus, prevents selecting more than the current pool, and after confirmed Spend shows 2 current tokens and resets the selected amount to zero

#### Scenario: Player invokes Share The Burden
- **WHEN** the player selects 2 transferred Stress and confirms the action
- **THEN** the UI previews Mark 2 own Stress and Gain 2 own Hope, submits one atomic resource action, and creates no ally selector or ally resource record

#### Scenario: Player views Notorious
- **WHEN** the character owns Notorious
- **THEN** its text and Mark 1 Stress action appear in always-active Features rather than Domain Effects, with no duplicate character feature record

### Requirement: Character Sheet presents audited Midnight controls without scene simulation
The Character Sheet SHALL present Midnight's approved Hope/Stress operations, Spellcast and Damage Rolls, correctable tokens, selected token spending, Duality transformation, usages, charged reminders, and persistent current-character immunity declarations. It SHALL NOT automate low light, darkness, Hidden, Vulnerable, Restrained, Silenced, positions, GM Countdowns, GM Fear, targets, or external damage application.

#### Scenario: Player uses Spellcharge
- **WHEN** Spellcharge has 4 current tokens and 3 spend tokens are selected
- **THEN** one `Spend Tokens & Damage Roll` control previews `3d6`, produces that sourced roll on confirmation, leaves 1 current token, and resets the selection to zero

#### Scenario: Player uses Twilight Toll
- **WHEN** Twilight Toll has 4 current tokens and 3 spend tokens are selected
- **THEN** one `Spend Tokens & Damage Roll` control previews `3d12`, produces that sourced roll on confirmation, leaves 1 current token, and resets the selection to zero

#### Scenario: Player rolls Night Terror damage
- **WHEN** the player selects a stolen-Fear dice count from 1 through 12
- **THEN** the UI offers a sourced `Nd6` Damage Roll and keeps its correctable Long Rest use independent from that roll

#### Scenario: Player controls Spectral mode
- **WHEN** Specter of The Dark is active
- **THEN** the UI shows the correctable Spectral toggle and physical-immunity warning while leaving floating, passage, visibility, targets, the ending action, and typed damage enforcement outside this increment

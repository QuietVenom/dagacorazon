## MODIFIED Requirements

### Requirement: Character Sheet presents audited Grace controls without cross-character mutation
The Character Sheet SHALL present Grace's explicit current-character costs, recovery, usages, tokens, sourced rolls, Duality rerolls, placement rules, and permanent-Vault disposition through generic controls. Ally and target effects SHALL remain complete official text and SHALL NOT be represented as mutations of another character, adversary, or card collection.

#### Scenario: Player inspects Master of The Craft
- **WHEN** the character owns Master of The Craft
- **THEN** the card remains permanently in the Vault with complete canonical Experience benefit text, no Recall or Loadout action, and the chosen Experiences with the bonus each receives

#### Scenario: Player chooses the Experiences of Master of The Craft
- **WHEN** the player opens the card's choice from the Vault
- **THEN** a bounded choice lists the character's Experiences by name, states what the current selection grants, applies nothing until confirmed, allows cancelling, and after confirmation the Sheet's Experiences show the new modifiers

The Experience choice SHALL use the same bounded-choice control as other permanent multi-choice benefits; this UI requirement SHALL NOT define a second selection model.

#### Scenario: Player uses Never Upstaged
- **WHEN** Never Upstaged has 4 current tokens and the player selects 2 spend tokens
- **THEN** the UI previews a `+10` damage bonus, prevents selecting more than the current pool, and after confirmed Spend shows 2 current tokens and resets the selected amount to zero

#### Scenario: Player invokes Share The Burden
- **WHEN** the player selects 2 transferred Stress and confirms the action
- **THEN** the UI previews Mark 2 own Stress and Gain 2 own Hope, submits one atomic resource action, and creates no ally selector or ally resource record

#### Scenario: Player views Notorious
- **WHEN** the character owns Notorious
- **THEN** its text and Mark 1 Stress action appear in always-active Features rather than Domain Effects, with no duplicate character feature record

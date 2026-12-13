## MODIFIED Requirements

### Requirement: Beastform exits react to character-owned events
The runtime SHALL leave Beastform when the Druid marks their last Hit Point. It SHALL NOT leave a form because of the severity of a hit: the Sheet holds the marks, never the damage behind them, so a form-specific exit that names a kind of damage, such as Fragile after Major-or-greater damage, SHALL stay as the feature's official text and the player leaves the form by hand. Rest, scene, and explicit leave transitions SHALL affect only matching Beastform and sourced state.

#### Scenario: Fragile form takes Major damage
- **WHEN** a Druid in a form with Fragile marks Hit Points that are not their last
- **THEN** the form stays active, Fragile's text is shown with the form, and the player leaves the form with its control

#### Scenario: Last Hit Point is marked
- **WHEN** a transformed Druid reaches their maximum marked Hit Points
- **THEN** the active form and Evolution bonus clear automatically without clearing marked Armor Slots

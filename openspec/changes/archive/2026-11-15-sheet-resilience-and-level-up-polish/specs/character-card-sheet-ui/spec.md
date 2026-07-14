## ADDED Requirements

### Requirement: Card controls stay usable when a derived value is unresolved
When a card state's bound, a displayed roll's dice count or modifier, an action amount, or an input range depends on a Trait or Spellcast trait that the character has not resolved, the Character Sheet SHALL still render. The affected control SHALL show the stored value, SHALL state in the interface language that Traits must be assigned, SHALL link to the Builder's Traits section, and SHALL NOT display an invented bound or count. Mutations that need the unresolved value SHALL be disabled with that reason, while decrement and clear corrections that validation allows SHALL remain available. Other controls and cards SHALL be unaffected, and the control SHALL resolve normally once the Traits are assigned.

#### Scenario: Seraph without Traits
- **WHEN** a Seraph whose Traits are unassigned opens the Character Sheet
- **THEN** the Sheet renders, Prayer Dice shows its stored dice with a notice to assign Traits, and its refill is disabled with that reason

#### Scenario: Token pool with a Trait-derived maximum
- **WHEN** a character without Traits has Thorn Skin in the Loadout with tokens stored
- **THEN** the stored tokens are shown, removing a token remains possible, adding one is disabled with the notice, and no maximum is displayed

#### Scenario: Roll with a Trait-derived dice count
- **WHEN** a character without Traits views Banish
- **THEN** the Feature Roll is shown as unavailable with the notice instead of a dice expression, and the rest of the card is usable

#### Scenario: Traits are assigned afterwards
- **WHEN** the player assigns Traits and returns to the Sheet
- **THEN** the same controls show their resolved bounds and are enabled

### Requirement: A render failure is contained
A card that fails to render SHALL be replaced by a localized notice naming the card while every other card and Sheet section remains usable. A failure outside a card SHALL show a Character Sheet error screen in the interface language with a retry control and a link to the character's Builder, instead of the framework's generic error page.

#### Scenario: One card fails
- **WHEN** one card in the Loadout throws while rendering
- **THEN** that card shows the notice and the remaining cards, resources, and statistics stay interactive

#### Scenario: The Sheet itself fails
- **WHEN** the Character Sheet route throws while rendering
- **THEN** the player sees the localized error screen with retry and the Builder link

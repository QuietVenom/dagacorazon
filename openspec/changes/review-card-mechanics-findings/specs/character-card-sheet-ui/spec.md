## ADDED Requirements

### Requirement: The Vault's Domain filter is shown in the interface language
The Vault's Domain filter SHALL show each Domain's name in the interface language while keeping the stored English value.

#### Scenario: Spanish interface
- **WHEN** the interface is in Spanish and the character holds Midnight cards
- **THEN** the filter offers "Medianoche" and filtering by it shows the Midnight cards

### Requirement: Rules text on the Sheet is rendered
A card's rules text on the Sheet SHALL render its lists, emphasis, and notes. It SHALL NOT show Markdown source characters.

#### Scenario: A card with a list of options
- **WHEN** a card whose rules text holds a bulleted list with emphasised option names is shown on the Sheet
- **THEN** the options appear as a list with emphasised names and no leading hyphens or asterisks

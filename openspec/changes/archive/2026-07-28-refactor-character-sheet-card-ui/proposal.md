## Why

The Character Sheet card interface has accumulated card presentation, runtime action forms, state correction, lifecycle controls, Beastform, Ranger Companion, attacks, resources, and equipment in a few oversized Client Components. With the card runtime façades now stable, this is the right point to separate those responsibilities while preserving the tabletop automation boundary and current player-visible behavior.

## What Changes

- Keep `CharacterCardsPanel` and `PlayerCharacterSheet` as compatible public façades while moving their internal presentation and interaction responsibilities into cohesive modules.
- Separate card collections and card presentation from action controls, state controls, Recall and lifecycle controls, Beastform, and Ranger Companion.
- Separate Character Sheet identity, defenses, traits, health and resources, attacks, equipment, and details without changing the existing visual language or `cardsContent` composition slot.
- Replace the oversized flat card-panel prop surface with focused explicit models, command groups, and composition slots; do not introduce global state or independent persistence.
- Preserve `PlayerCharacterContainer` as the single browser-backed character-state boundary and keep the card runtime authoritative for availability, bounds, resource mutations, derived statistics, and lifecycle behavior.
- Split component tests by player-visible capability and add DOM interaction and keyboard coverage with React Testing Library, User Event, and JSDOM.
- Preserve mobile behavior, accessibility, runtime contracts, card IDs, persistence schemas, generated resources, and all curated card mechanics.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `character-card-sheet-ui`: Define maintainable composition boundaries for the interactive Character Sheet and require behavior-focused DOM and keyboard verification without duplicating runtime rules or persistence.

## Impact

- Affected code: `components/character-cards-panel.tsx`, `components/player-character-sheet.tsx`, `components/player-character-container.tsx`, their extracted internal component modules, and their component tests.
- Public component imports and the `cardsContent` slot remain supported.
- Development dependencies add React Testing Library, User Event, and JSDOM; production dependencies and runtime behavior do not change.
- No changes to card schemas, catalog generation, generated resources, SRD content, persistence formats, runtime action IDs, or game mechanics.

## Why

Dagacorazón already has the official card catalog, a typed mechanics contract, a minimal Loadout/Vault runtime, and a prototype Character Sheet, but those pieces are not connected into a playable character flow. This change completes the smallest useful vertical slice so a player can own cards, use the nine Touched cards correctly, manage Loadout/Vault, survive rest transitions, and see those mechanics reflected in the Character Sheet without duplicating official definitions.

## What Changes

- Complete the remaining Touched actions and reactions with typed triggers, choices, resource changes, and references to triggering results.
- Keep Blade-Touched and Codex-Touched behavior stable while extending the runtime only with primitives required by the seven remaining Touched cards.
- Complete normal Domain Card Recall, free rest-time rearrangement, the five-card maximum, the Notorious exception, and free placement of newly acquired level-up cards.
- Define explicit lifecycle boundaries for rest start, Short Rest end, and Long Rest end so movement and refresh behavior occur at the correct time.
- Persist a character's selected definition IDs, owned card instances, locations, usages, toggles, and other mutable card state without copying official names, rules text, or mechanics.
- Connect card-derived modifiers, actions, resources, Loadout, and Vault to the existing mobile-first Character Sheet.
- Show whether each feature is fully structured, partially automated, or manual, and keep narrative or external-target consequences player-confirmed when the app cannot verify them.
- Add regression and integration coverage for language fallback, active-card modifiers, Touched actions, Recall, rest transitions, persistence round-trips, and the Character Sheet card flow.
- Exclude broad curation of all 353 features, Beastforms, Ranger Companion, Mixed Ancestry, full ES/PT-BR content, homebrew editing, and import/export from this change.

## Capabilities

### New Capabilities

- `touched-card-actions`: Typed execution of all nine Touched cards, including reactions, alternatives, resource substitutions, and trigger-result references.
- `character-card-loadout`: Ownership, Loadout/Vault movement, Recall Cost, limits, exceptions, level-up placement, and rest-aware transitions for Domain Cards.
- `character-card-persistence`: Minimal persisted character-card state based on canonical definition IDs plus mutable instance state.
- `character-card-sheet-ui`: Mobile-first presentation and interaction for active cards, Loadout, Vault, actions, resources, and automation coverage in the Character Sheet.

### Modified Capabilities

None. The repository does not yet contain main OpenSpec capability specs.

## Impact

- Card contract, validation, catalog generation, runtime, and tests under `lib/`, `resources/cards/`, and `scripts/generate-card-catalog.mjs`.
- Character state and persistence boundaries under `lib/player-character.ts`, card instance storage, and the existing local-storage bridge.
- Character Sheet UI under `app/personaje/` and `components/player-character-sheet.tsx`, with new focused card components as needed.
- No new external service or runtime dependency is required; official English definitions remain canonical and localized content continues to use English fallback.

## Why

Stage 0 serves a card's text in the requested language, but the controls of a card are still named from internal identifiers ("damage-roll" reads "Damage Roll") and from labels written in English in the definitions. A translated card would show Spanish rules with English buttons. This is Stage 1 of `localize-card-content-es-pt`: the labels gain languages before any card is translated.

## What Changes

- Every control of a card (action, state, option, input, alternative, external result) has a label keyed by its identifier. English labels are built from the definitions when the catalog loads; a language version supplies one text per key of each feature, validated at load.
- The Sheet reads labels through one per-card labeler. A card served in English, including one that falls back, shows English labels and English shared terms, so a card never mixes languages.
- Shared terms (roll types, damage types, traits, Difficulty, Evasion, who resolves an external result) come from one vocabulary that follows the glossary.
- A card shown in a language other than English shows its English name as smaller secondary text under the translated name; pickers list both names and search matches both.
- Loyal Friend is found by its identifier in the Companion module, not by its English name.
- `pnpm cards:i18n:labels` writes the English labels for a translation context pack.
- English output is unchanged, with one correction: an external result for the GM read "Gm" and now reads "GM".

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `card-content-localization`: a language version carries the labels of each feature's controls, validated like its other text.
- `character-card-sheet-ui`: card controls are labelled in the language the card is served in, and a translated card shows its English name.

## Impact

- New: `lib/card-labels.ts`, `lib/card-labeler.ts`, `components/ui/card-english-name.tsx`, `lib/card-labels.test.ts`.
- Changed: `lib/card-catalog.ts`, `lib/card-content-localization.ts`, `lib/card-types/catalog.ts`, `lib/beastform-catalog.ts`, `lib/card-ui.ts`, `lib/initial-domain-cards.ts`, the card components in `components/character-cards/`, the Loadout manager, the Rest module, and the Builder's card pickers and detail views.
- Removed: `humanize` in `components/character-cards/copy.ts` and the private `humanizeId` in `lib/card-ui.ts`.
- No record change, no definition change, no visible change in the app until a card is translated.
- Stages 2 to 11: translators supply `labels` for every feature that has controls.

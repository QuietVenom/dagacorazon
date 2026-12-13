## Why

Stage 2 of `localize-card-content-es-pt`: the first translation batch, and the pilot of the pipeline (scouts, Spanish, validation, Portuguese from English with the validated Spanish as reference, validation, deterministic checks) before the 270 remaining cards.

## What Changes

- The six Transformation cards (Demigod, Ghost, Reanimated, Shapeshifter, Vampire, Werewolf) exist in Spanish and Brazilian Portuguese: names, descriptions, guides, feature names, rules text, and control labels.
- The glossary gains the terms this batch settled (D2).
- The family is declared complete for both languages once the owner has answered the batch's decisions document.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `card-content-localization`: Transformation content exists in Spanish and Brazilian Portuguese.

## Impact

- `resources/cards/content/es/transformations.json`, `resources/cards/content/pt-br/transformations.json`, `translation-sources.json`, `translation-status.json`.
- `.codex/skills/daggerheart-localization/references/glossary.md`.
- No code and no definition changes. A player with the interface in Spanish or Portuguese sees these six cards translated, with the English name under the translated one.

## Why

Stage 11 of `localize-card-content-es-pt`, the last content stage: the nine class guides, the long Markdown text of each class (Hope Feature, class features, subclasses, questions, and the Druid's Beastform options and the Ranger's Companion rules). Until now a translated class card showed its guide in English.

## What Changes

- The nine class guides exist in Spanish and Brazilian Portuguese.
- About two thirds of a guide repeats text already translated and validated on the cards. Those lines are copied from the cards, not translated again; only the lines that exist nowhere else (about 1,180 English words) go through the translation pipeline.
- A check fails when a guide line that repeats a card's English line does not carry that card's translation, so a later change to a card's text cannot leave its guide behind.
- The Companion rules module finds its section in the guide of any language. Today it looks for the English heading "Ranger Companion", which a translated guide does not have.
- `classes` is declared complete for guides in both languages.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `card-content-localization`: class guides exist in Spanish and Brazilian Portuguese; a guide carries the card's translation where it repeats card text; a guide section is found by its source heading in every language.

## Impact

- `resources/cards/content/es/classes.json`, `resources/cards/content/pt-br/classes.json`, `translation-sources.json`, `translation-status.json`.
- `lib/card-guide-section.ts` and its test; `lib/card-translation-checks.ts` and its test.
- Tests that pin English guide text under a Spanish or Portuguese interface.
- `.codex/skills/daggerheart-localization/references/glossary.md`, `lessons.md`, `translation-pipeline.md`.

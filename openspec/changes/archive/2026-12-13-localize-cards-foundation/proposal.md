## Why

Card content exists in English only, and `lib/card-catalog.ts` and `lib/beastform-catalog.ts` answer in English whatever language is asked for. Stage 0 of `localize-card-content-es-pt` makes the catalogs serve the requested language, so every later stage is translation and nothing else.

## What Changes

- The card catalog and the Beastform catalog return a card or a form in the requested language when it is translated, otherwise the complete English one, and say which language they served. A card is never shown half translated.
- `resources/cards/content/es/` and `pt-br/` mirror `en/`, one document per family, empty until their stage. A content stage adds text to them and touches no code.
- Translated documents are validated when the catalog loads: known IDs only, no card missing a feature, no empty text, the folder's language, and no field the English document does not have (no mechanics in a language version).
- Deterministic checks run with the tests: coverage per family and language against a list of families declared complete, stale sources (the English text a translation was made from changed), parity of numbers, dice, and placeholders, and the forbidden renderings register.
- `cards:generate` and `cards:check` keep writing and checking English only.

## Capabilities

### New Capabilities
- `card-content-localization`: how card and Beastform content is served by language, what a translated document may contain, and the checks a translation passes.

### Modified Capabilities

None.

## Impact

- `lib/card-catalog.ts`, `lib/beastform-catalog.ts`, `lib/beastform-types.ts`, and the Beastform module, which now asks for its language.
- New `lib/card-content-localization.ts` and `lib/card-translation-checks.ts` with their tests.
- New `resources/cards/content/es/*.json`, `resources/cards/content/pt-br/*.json`, and `resources/cards/content/translation-status.json`.
- No change to the character record, to mechanics, or to what an English reader sees.

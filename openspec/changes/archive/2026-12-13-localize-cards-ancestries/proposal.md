## Why

Stage 4 of `localize-card-content-es-pt`: the eighteen Ancestry cards.

## What Changes

- The eighteen Ancestry cards exist in Spanish and Brazilian Portuguese: names, descriptions, feature names, rules text, and control labels.
- The glossary gains the Ancestry names (owner decisions of 2026-12-13) and the forms this stage fixes.
- The parity check accepts a measure given in metres with the source's figure after it in parentheses.
- The family is declared complete for both languages.
- The catalog gives no English name for a card whose translated name is the same (Clank, Katari), so the Sheet does not show it twice.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `card-content-localization`: Ancestry content exists in Spanish and Brazilian Portuguese.

## Impact

- `resources/cards/content/es/ancestries.json`, `resources/cards/content/pt-br/ancestries.json`, `translation-sources.json`, `translation-status.json`.
- `lib/card-translation-checks.ts` and its test.
- `.codex/skills/daggerheart-localization/references/glossary.md`, `lessons.md`.
- No definition changes.

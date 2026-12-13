## 1. Labels

- [x] 1.1 `lib/card-labels.ts`: label keys and the English labels of a feature, derived from its definition
- [x] 1.2 `lib/card-catalog.ts` attaches the English labels to each English feature; `lib/card-content-localization.ts` validates the labels of a language version and adds them to the text entries the checks read
- [x] 1.3 `lib/card-labeler.ts`: the shared vocabulary from the glossary, the per-card labeler, and the Beastform vocabulary

## 2. Sheet

- [x] 2.1 State controls, action module, and action choice read the labeler (`state-control.tsx`, `action-control.tsx`)
- [x] 2.2 The card, its switches, option boxes, module titles, and notices (`sheet-card.tsx`, `switch-activation.ts`)
- [x] 2.3 Beastform module and the Druid card's Evolution line (`beastform-control.tsx`, `panel.tsx`)
- [x] 2.4 External results in the toast (`workspace-chrome.tsx`), messages that name a state or option (`lib/card-ui.ts`), the rest summary (`rest-module.tsx`)
- [x] 2.5 Loyal Friend found by identifier in the Companion module
- [x] 2.6 Remove `humanize` from `copy.ts` and the private `humanizeId` from `lib/card-ui.ts`

## 3. English name

- [x] 3.1 `getCard` carries `englishName` for a card served in another language; `CardEnglishName` and `cardOptionName`
- [x] 3.2 Card template, Loadout manager, extra card picker (search matches both names), Builder pickers and detail views

## 4. Close

- [x] 4.1 Tests: English labels equal the previous output for every card; validation of missing, empty, and unknown labels; the vocabulary; the fallback
- [x] 4.2 `pnpm cards:i18n:labels` writes the English labels for a context pack
- [x] 4.3 Docs: `resources/cards/README.md`, the translation pipeline, the glossary ("Feature Roll"), the parent manifest
- [x] 4.4 `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test`, `pnpm build`, `openspec validate localize-cards-control-labels --strict`
- [x] 4.5 Browser check with a temporary Spanish Guardian, then removed — 2026-12-13, «[Prueba] Guardian / Bard» at desktop width: the Guardian card showed "Guardián" with "Guardian" under it and its controls with the temporary labels; the Bard card, untranslated, stayed whole in English
- [x] 4.7 Two sweeps of the staged change, 2026-12-13 (one mechanical, one independent review). Fixed: labels of a composed card are read from the card that owns each feature; a Mixed Ancestry shows no English name; the stale-source and parity checks read the derived English labels; the subclass chooser shortens the English name; a Beastform's range and damage type use the vocabulary; ranges and damage types have one source (`lib/game-terms.ts`); the "0 available" suffix follows the card's language; the unused `CardLabeler` type removed; a test no longer assumes the Guardian is untranslated
- [x] 4.6 Owner review — approved for archive 2026-12-13 after the two sweeps. Left open for later stages: Also open: the Evolution trait options in the Beastform module follow the form's language, not the Druid card's. Open points: the rendering of "Feature Roll"; attack profile labels of a card are still the definition's English text (they belong to the Action module's plates); the English name was not checked on a phone or in the Builder

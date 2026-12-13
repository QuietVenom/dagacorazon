## 1. Prepare

- [x] 1.1 Confirm the previous stages are archived (Stage 0 `localize-cards-foundation`, Stage 1 `localize-cards-control-labels`) — there is no earlier content stage
- [x] 1.2 Split the stage into batches: one batch, `transformations.json` (6 cards, 12 features, 6 guides, 5 control labels)

## 2. Batch 1: Transformations

- [x] 2.1 Scouts: context pack (`work/context-pack.md`), with the forms fixed by the orchestrator
- [x] 2.2 Spanish: translated, validated (1 blocker in Howling Rampage, 3 minors), fixed, revalidated with no findings
- [x] 2.3 Portuguese: translated from English with the validated Spanish as reference; validated with no blocker or major and 6 minors; 4 applied, 2 style-only left (the doubled "você", and "que transformou você", kept gender-neutral)
- [x] 2.4 Deterministic checks: stamp written; lint, types, and 1468 tests pass. One test that assumed Transformations are served in English was updated
- [x] 2.5 D2 decisions recorded in the glossary (17 rows, `Risk It All` marked provisional); `es/` and `pt-br/transformations.json` written
- [x] 2.6 `dudas-lote-1.md` written

## 3. Close the stage

- [x] 3.1 Owner answers applied 2026-12-13: Licántropo, Etéreo, Se niega a morir, Arriesgarlo todo, and every other proposal accepted; `GM` corrected to `MJ` in one interface text (`lib/card-ui.ts`). Portuguese keeps Lobisomem (derived, not asked). Names, terms, and three owner rulings recorded in the glossary; `dudas-lote-1.md` and `work/` deleted
- [x] 3.2 `transformations` added to `complete` and `guidesComplete` for both languages
- [x] 3.3 Lint, types, 1468 tests, and build pass
- [x] 3.4 Viewed 2026-12-13 at desktop width in `es` and `pt`: «[Prueba] Warrior Vampire» ("Vampiro" with "Vampire" under it; "Tirada de daño", "Fichas de alimentación"; "Rolagem de dano", "Fichas de alimentação") and, in `es`, «[Prueba] Warrior Shapeshifter» ("Cambiaformas", "Cambiar de forma", "Solo en apariencia"). Not seen: a phone, the Builder's Transformation picker, and the Demigod, Ghost, Reanimated, and Werewolf cards on screen (no test character holds them)
- [x] 3.5 Change validated; stage ticked in the parent change. Last owner decision before archive: `attack roll` in running text is lowercase (`tirada de ataque` / `teste de ataque`), as the published resources write it
- [x] 3.6 Pilot notes written in the parent manifest (`stages.md`)

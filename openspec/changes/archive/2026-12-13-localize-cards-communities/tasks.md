## 1. Prepare

- [x] 1.1 Previous content stage archived (Stage 2 `localize-cards-transformations`); its decisions are in the glossary
- [x] 1.2 Source check: `communities.json` is generated from `content/daggerheart-srd/v1.0/`, the SRD's text by construction
- [x] 1.3 Conventions pass: the name pattern (`Gente …` / `Povo …`), the opening and closing sentences of the descriptions, the advantage sentence, and label forms; recorded in the glossary
- [x] 1.4 No test pins this family to English: the tests that name a Community use its identifier
- [x] 1.5 Batches: one, `communities.json` (9 cards, 9 features, 5 control labels, about 1,550 English words; no guides)

## 2. Batch 1: Communities

- [x] 2.1 Pack built by the script (about 1,550 English words); sense notes of 472 words; forms fixed before the translator started
- [x] 2.2 Spanish: translated; validated with no blocker or major and 6 minors, all applied; the validator agreed with the 18 names
- [x] 2.3 Portuguese: translated from English with the validated Spanish as reference; validated with 2 majors (`sem ser ouvido`, `rufiões`), 12 minors, and one disputed name (`Povo do submundo`); all applied, and the 17 corrected lines revalidated with no finding
- [x] 2.4 Deterministic checks pass; the glossary check allows the ordinary "high-ground advantage"
- [x] 2.5 Glossary: section "Card Names: Communities", three rules-phrasing rows; `es/` and `pt-br/communities.json` written
- [x] 2.6 `dudas-lote-1.md` written: four questions, the rest listed as applied
- [x] 2.7 Learning loop: seven rows in `lessons.md`; Portuguese translator back on the most capable tier; two forbidden renderings; ten false friends; two rules in the validator brief

## 3. Close the stage

- [x] 3.1 Owner answer 2026-12-13: the `Gente …` / `Povo …` names stay as proposed, after weighing a literal compound (`Mar-nacido`) and single words (`Noble`); recorded in the glossary; decisions document and `work/` deleted
- [x] 3.2 `communities` added to `complete` for both languages
- [x] 3.3 Lint, types, 1478 tests, and build pass
- [x] 3.4 Viewed 2026-12-13 at desktop width in `es` and `pt`: «[Prueba] Warrior Vampire» shows "Gente del saber" / "Povo do saber" with "Loreborne" under it and its feature translated. Owner verified 2026-12-13 in the app and on a phone: the translated cards look right
- [x] 3.5 Learning loop reread: one more lesson from the owner's answer, a family of names is proposed with its alternatives (pattern, compound, single word) before the batch is translated
- [x] 3.6 Change validated; stage ticked in the parent change

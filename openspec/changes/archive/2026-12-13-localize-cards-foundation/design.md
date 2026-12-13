## Context

Mechanics live in `resources/cards/definitions/` and text in `resources/cards/content/en/`, linked by card ID and feature ID. The parent change fixes the rules for translating; this stage builds what serves and checks a translation. Its decisions are in the parent's `design.md` (sections 5 and 7) and `stages.md` (Stage 0).

## Goals / Non-Goals

**Goals:** serve by language with English fallback per card; reject a malformed translated document at load; give content stages deterministic checks; make a content stage a text-only change.

**Non-Goals:** labels of actions, states, and options (Stage 1); any translated text (Stages 2 to 11); the Sheet's own interface texts, already localized.

## Decisions

1. **Fallback is per card, whole.** A card is served translated only when its translated entry is valid and complete. Otherwise the English card is served, and `contentLanguage` says `en`. Same per Beastform.
2. **The guide is the one field that may lag.** A translated card may omit `guide`; the English guide is then served inside the translated card. Class guides are their own stage (11), far larger than the cards (Stage 6), and they are read in a module of their own, not on the card. Coverage counts guides apart, and the closing gate asks for all of them. This is a rule about the field, not about a family.
3. **Empty documents exist from the start.** Every family has its `es` and `pt-br` document with no cards. The catalogs import them statically, like the existing localized resources, so a content stage adds entries and registers nothing.
4. **Validation runs where English validation runs:** when the catalog module loads. A malformed translated document fails loudly in development and in tests instead of showing wrong text.
5. **Checks are tests, and the stamp is a file snapshot.** `lib/card-translation-checks.test.ts` runs every check on the real documents, so `pnpm test` is the gate. Stale sources use a committed file, `resources/cards/content/translation-sources.json`, holding a hash of the English text of every translated field; the test compares it and `pnpm cards:i18n:stamp` rewrites it after a translation is updated. No separate script duplicates the logic in JavaScript.
6. **A family is declared complete in `translation-status.json`.** The coverage check fails when a family listed there is not fully translated in that language. A stage ends by adding its family to the list; that is its completion flag.
7. **Parity ignores what is not mechanical.** Numbers, dice expressions, and `{placeholders}` must appear the same number of times in source and translation. Soft line wraps are ignored, and a number written as a word in one language is the reviewer's call, recorded as an allowed difference in the status file with its reason.
8. **Forbidden renderings reuse the existing register** (`.codex/skills/daggerheart-localization/references/forbidden-renderings.json`), the same file `localized-resource-quality.test.ts` reads.

## Risks / Trade-offs

- [Loading three languages of text in the client bundle] → Same as Equipment and Adversaries today; the parent design accepts it.
- [A translated card that omits a feature would hide text] → Validation rejects it; the card cannot load.
- [The English text changes after translation] → The stale-sources check fails until the translation is reviewed and the stamp rewritten.

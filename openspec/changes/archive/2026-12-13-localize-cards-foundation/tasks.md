## 1. Serving by language

- [x] 1.1 Add empty `es` and `pt-br` content documents for every family and for Beastforms
- [x] 1.2 `lib/card-content-localization.ts`: text fields of a card and of a Beastform, validation of a translated document, and the served entry with the guide rule
- [x] 1.3 `lib/card-catalog.ts` serves the requested language with English fallback per card and reports the language served
- [x] 1.4 `lib/beastform-catalog.ts` does the same per form; the Beastform module asks for its language
- [x] 1.5 `cards:generate` and `cards:check` leave translated documents alone (test)

## 2. Checks

- [x] 2.1 `lib/card-translation-checks.ts`: coverage per family and language, stale sources, parity of numbers, dice, and placeholders, forbidden renderings
- [x] 2.2 `translation-status.json` (families declared complete, allowed parity differences) and `translation-sources.json` (stamp)
- [x] 2.3 `lib/card-translation-checks.test.ts` runs every check on the real documents; `pnpm cards:i18n:stamp` rewrites the stamp
- [x] 2.4 Unit tests with small translated fixtures: each validation error, the fallback, the guide rule, each check

## 3. Close

- [x] 3.1 Document the folders and the checks in `resources/cards/README.md` and in the localization skill's pipeline reference
- [x] 3.2 `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test`, `pnpm build`, `openspec validate localize-cards-foundation --strict`
- [x] 3.3 Browser check: the Sheet in Spanish still shows every card complete, in English — 2026-12-13, «[Prueba] Druid» at desktop width: Spanish interface, card text and the Beastform module (list, description) in English, no error on a clean load. Not checked: Portuguese, phone
- [x] 3.4 Owner review — Approved 2026-12-13, with the guide exception confirmed and two sweeps of the code applied (one family list, shared forbidden-rule matcher, no unused exports)

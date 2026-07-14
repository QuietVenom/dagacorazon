## 1. Reference content and eligibility

- [x] 1.1 Verify all nine canonical Class Domain pairs and the three Level 1 cards per Domain against the repository English SRD; add a catalog check for six complete eligible cards per Class without duplicating the pair mapping.
- [x] 1.2 Prepare concise Equipment and Domain “Rules & guidance” content in English, Spanish, and Brazilian Portuguese from the SRD and project glossary; distinguish the supplied shared-Domain coordination advice as optional, and retain English official card-text fallback.

## 2. Builder navigation and guidance

- [x] 2.1 Reorder the shared Builder navigation to Getting Started → Class → Traits → Equipment → Domain Cards → remaining sections, preserving section IDs, counts, and direct navigation.
- [x] 2.2 Add one Builder-scoped accessible rules dialog pattern with a localized “Rules & guidance” trigger, readable scrolling content, Escape/close behavior, focus management, and mobile-safe sizing.
- [x] 2.3 Connect the Equipment and Domain Cards sections to their respective guides while keeping a short actionable instruction visible inline and leaving choices unchanged when a guide opens or closes.

## 3. Initial Domain Card choice

- [x] 3.1 Present only the selected Class's six Level 1 cards, grouped or filtered by its two Domains, with name, type, Level, Recall Cost, and complete feature names/rules for an inspected candidate.
- [x] 3.2 Clearly distinguish an unsaved inspected candidate from each saved card and require an explicit save/replace action for one of the two initial slots; reuse canonical commands and never commit from inspection or filtering.
- [x] 3.3 Keep two distinct cards from either Domain valid, prevent duplicate definitions, and preserve now-ineligible saved cards with correctable assessment after a Class change.

## 4. Verification

- [x] 4.1 Add focused tests for all nine Class catalogs, Ranger's six options, two cards from one Domain, duplicate prevention, preview versus saved persistence/reload, and Class-change correction.
- [x] 4.2 Test guide localization and keyboard focus/Escape behavior; verify the Equipment preview survives opening its guide and the Domain selection survives opening its guide.
- [x] 4.3 Check 390, 1024, and 1440 CSS-pixel layouts for no horizontal overflow, readable long card text, and at least 44 px interactive targets; exercise the actual Builder → save/reload → Sheet flow in a browser.
- [x] 4.4 Run catalog checks, targeted/full tests, lint, TypeScript, production build, `openspec validate character-builder-domain-cards-and-guidance --strict`, and `git diff --check`; resolve regressions attributable to the change.

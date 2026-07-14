## 1. Reference audit and content

- [x] 1.1 Check all nine class equipment suggestions and both Class Item options against the official May 2025 Character Sheets and Guides, and check every referenced ID, Tier 1 burden/category, potion, and item mechanic against the repository English SRD; document guide/SRD discrepancies without overwriting SRD mechanics.
- [x] 1.2 Extend the creation catalog only as needed for canonical universal-supply IDs, one-handful starting gold, and Bard/Wizard spell-carrier prompts; validate every class recommendation and locale association.
- [x] 1.3 Add concise Equipment guidance and item labels/help in English, Spanish, and Brazilian Portuguese using the Daggerheart localization glossary, preserving English stored IDs and English fallback.

## 2. Canonical record and projection

- [x] 2.1 Add version-7 supply, gold, and bounded spell-carrier state to the canonical record, initialize new records, and implement an idempotent version-6 upgrade that preserves all existing selections.
- [x] 2.2 Extend structural validation and player-owned correction commands for supplies, gold, and spell carrier; keep potion and Class Item single-sourced from creation selections and preserve partial/invalid-but-correctable builds.
- [x] 2.3 Compose the three supplies, chosen potion, chosen Class Item, applicable spell carrier, and all existing owned Equipment instances into the Character Sheet inventory; show localized names and available complete rule text without duplicates, and display canonical gold separately.
- [x] 2.4 Preserve existing equipped weapon/armor and generic equipment projections; do not add potion-use buttons, automatic healing, generic active toggles, or new relic/stat mappings while rendering inventory.
- [x] 2.5 Add record creation, migration/reload, correction, class-change, validation, and Character Sheet projection tests, including no repeated grants, no changes to existing Equipment choices, and narrative versus rules-bearing item display.

## 3. Equipment Builder experience

- [x] 3.1 Build focused localized detail views for Tier 1 weapon and armor candidates and current selections, including feature text, Spellcast requirement, burden compatibility, proficiency-aware damage, and derived armor thresholds/score.
- [x] 3.2 Replace the opaque preset action with a visible per-class primary/optional secondary/armor recommendation preview, retaining the explicit preset command and independent manual controls.
- [x] 3.3 Show guaranteed supplies and one handful of gold separately from potion and Class Item choices; explain potion rules without applying them and support the short Bard/Wizard spell-carrier input without adding a required completion step.
- [x] 3.4 Add accessible feedback for pending/invalid combinations and preserve conflicting stored choices for correction instead of silently deleting them.
- [x] 3.5 Add Builder interaction tests for Ranger and representative one-handed/magic-weapon classes, preset isolation, localization, keyboard access, and responsive layouts at phone, tablet, and desktop widths.
- [x] 3.6 Compact the item header, collapse the class recommendation, remove empty assessment feedback, and highlight the selected potion card; add focused Builder assertions.
- [x] 3.7 Keep a selected secondary owned but unequipped beside a two-handed primary, and reject over-burdened equip attempts on the Character Sheet with localized feedback and no state mutation; cover both equip directions and reload.

## 4. Verification

- [x] 4.1 Run catalog checks, targeted and full tests, lint, TypeScript, production build, and `openspec validate character-builder-starting-equipment --strict`; resolve failures attributable to this change.
- [x] 4.2 Exercise the actual Builder → save/reload → Character Sheet flow for a new Ranger and one spell-carrier class, including manual choices, recommendation preview/application, narrative supplies, potion text, existing rules-bearing Equipment, supply/gold correction, and mobile overflow/touch-target checks.
- [x] 4.3 Re-run the targeted/full automated checks and real-browser Ranger equipment flow after the ownership/equip and compact-UI adjustments.

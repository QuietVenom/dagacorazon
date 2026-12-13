## 1. Runtime and data

- [x] 1.1 State kind `experienceBonus` (tiers) in the card types, catalog validation, initial state, record validation, and `mutateCardState`
- [x] 1.2 `deriveCardExperienceBonuses` and its use in `projectPlayerCharacterRecord`
- [x] 1.3 Curate Master of The Craft in `grace.mjs`, regenerate the catalog, update the catalog and regression tests

## 2. Sheet

- [x] 2.1 Shared `BoundedChoiceControl` for Vitality and Master of The Craft
- [x] 2.2 Choice shown on the card, editable from the Vault, read-only display for other inactive cards

## 3. Verification

- [x] 3.1 Tests: `lib/card-experience-bonus.test.ts` (empty choice, +3 to one, +2 to two, correction, bounds, removal, missing Experience, no recall, stored card read)
- [x] 3.2 `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test`
- [x] 3.3 Browser, 1440 × 900, Spanish, «[Prueba] Bard» with the card as an extra card: chose two Experiences from the Vault; the card shows them at +2 and the Sheet's Experiences went from +2 to +4
- [x] 3.4 Owner review: choose one Experience (+3), change to two (+2), and roll with the Experience in the dice interface. Owner verified 2026-12-12 with «[Prueba] Rogue». My browser check 2026-12-12 with «[Prueba] Bard»: one Experience chosen, its button reads +5, pressing it spends 1 Hope (2 → 1) and the dice interface opens with "Test Experience One +5" and 2d12 + 5
- [x] 3.5 Owner review: the choice control on a real phone. My check 2026-12-12 in emulation at 375 × 812: "Change" (44 px high) opens the module full width with no sideways overflow, each Experience row and both buttons are 44 px high, and confirming shows the chosen Experience on the card. Owner verified on a phone 2026-12-12 with «[Prueba] Rogue»

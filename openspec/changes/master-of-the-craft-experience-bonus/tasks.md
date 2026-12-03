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
- [x] 3.3 Browser, 1440 × 900, Spanish, «[Prueba] Bard» with the card as homebrew: chose two Experiences from the Vault; the card shows them at +2 and the Sheet's Experiences went from +2 to +4
- [ ] 3.4 Owner review: choose one Experience (+3), change to two (+2), and roll with the Experience in the dice interface
- [ ] 3.5 Not verified: the choice control on a phone

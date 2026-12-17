## 1. The rule

- [x] 1.1 `lib/damage-calculator.ts`: `damageOutcome` and `applyDamageOutcome`, pure, with the severities as one ordered list
- [x] 1.2 `lib/damage-calculator.test.ts`: every scenario of the spec, each threshold's edge, rounding of an odd number, the bounds

## 2. The module

- [x] 2.1 Texts in English, Spanish, and Brazilian Portuguese in `components/player-character-sheet/copy.ts`, with the localization glossary
- [x] 2.2 `components/player-character-sheet/damage-calculator.tsx`: the floating module with the field, the two switches, the outcome, Apply, and Clear
- [x] 2.3 The control in the thresholds bar of both layouts; measure the bar at 320, 390, 768, 1024, and 1440 px in the three languages, and report before building the fallback if a label is cut
- [x] 2.4 The Sheet applies the outcome through its own change path and shows the toast

## 3. Tests, documents, and checks

- [x] 3.1 `components/damage-calculator.test.tsx`: opening and focus, the outcome following the field, no free Armor Slot, an empty field, Apply and its message, the Reinforced switch, Elemental Incarnation untouched, the stored record
- [x] 3.2 `AGENTS.md`: the boundary rule of the calculator; the design skill's `components.md`
- [x] 3.3 Types, lint, tests, build; `openspec validate --strict`; seen in the app at 390, 768, 1024, and 1440 px
- [x] 3.4 Review the change with `dagacorazon-code-review`
- [x] 3.5 Owner reviews

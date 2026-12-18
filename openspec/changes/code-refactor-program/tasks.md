## 1. Pilot: complete refactor of the dice module

- [ ] 1.1 Before any code changes: keep stored character documents as fixed samples and add the test that fails when one stops loading to the same character
- [ ] 1.2 Open the child change for the dice module and have the owner approve its design, advantage and disadvantage included
- [ ] 1.3 Carry out the child change: everything that needs fixing in the code this project wrote for the dice, wherever it lives, with behaviour unchanged; no downloaded library is modified, and no stored identifier or record field changes
- [ ] 1.4 Name in the child change the tests to group and resolve with the refactor, and resolve them in it: `components/dice-roller.test.tsx`, `components/damage-roll-button.test.tsx`, `lib/dice-roller/planning.test.ts`, `lib/dice-physics/visual-die.test.ts`, `lib/card-roll-bridge.test.ts`, `lib/sheet-rolls.test.ts`, `lib/roll-bonuses.test.ts`, `lib/roll-bonuses-matrix.test.ts`, `lib/roll-bonuses-stats.test.ts`, `lib/roll-edges.test.ts`, and the roll rows of `lib/card-mechanics-regression.test.ts`
- [ ] 1.5 Owner reviews the dice module in the app after the refactor

## 2. Learn from the pilot

- [ ] 2.1 Review what the pilot taught and improve the architecture skill and the code review and refactor skill

## 3. Character Sheet and Character Builder

- [ ] 3.1 Analyse the Character Sheet and list its high-level refactor tasks here, changing no code
- [ ] 3.1b Already known for that list: split `components/player-character-sheet/sheet.tsx` and `state-module.tsx` by responsibility, and remove their two rows from the exceptions register of the architecture skill (rule 9, approved 2026-12-17)
- [ ] 3.1c Already known for that list: a weapon's damage plate is put together twice, in `components/player-character-sheet/action-modules.tsx` and in `lib/pdf-sheet/layout-main.ts`; make it one function in `lib/` that both read. The words Evasion, Stress, Companion, Experience, and Inventory are written in several copy files; give them one home in `lib/game-terms.ts`. `formatModifier` in the Builder repeats `signed`
- [ ] 3.2 Analyse the Character Builder and list its high-level refactor tasks here, changing no code
- [ ] 3.3 Owner approves the order; each task becomes its own child change, done one at a time; each names the tests to group and resolve with it, changes no stored identifier or record field, and passes the sample documents test

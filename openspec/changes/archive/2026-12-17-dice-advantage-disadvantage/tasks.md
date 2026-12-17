## 1. Dice interface

- [x] 1.1 Read the dice roller (`components/dice-roller/`, `lib/sheet-rolls.ts`) and the `global-dice-interface` spec; confirm the visual limit holds one more die
- [x] 1.2 `edges` on the roll request and the draft; the net of advantages and disadvantages, with tests
- [x] 1.3 The d6 with its own tone in the pool, in the visual throw, and in the reduced-motion path; total adds or subtracts it; Hope, Fear, and critical read the Duality Dice only
- [x] 1.4 The three-position control, shown only with the two Duality Dice, with the named sources under it; desktop and phone layouts, keyboard and labels
- [x] 1.5 The result shows the die, its value, and its sign (the panel keeps no roll history)

## 2. Rolls that arrive prepared

- [x] 2.1 Owner answers the question on "Agility Rolls": every Duality Roll made with Agility (2026-12-17)
- [x] 2.2 The edge stats and their reading in `lib/roll-bonuses.ts` (also `whenEmpty: "rollDisadvantage"`); the test that no other file reads it
- [x] 2.3 Every producer of a Duality Roll passes the edges on: traits, attacks, Spellcast Rolls, card rolls, Experiences, the Ranger Companion
- [x] 2.4 Declare Retract, Shadowhunter, Elemental Incarnation (Air), and Surefooted in the curation manifests; `pnpm cards:generate`

## 3. Buttons that set it

- [x] 3.1 `rollEdge` action step: type, validation, runtime result; the container adds it to the prepared roll or prepares it alone
- [x] 3.2 Declare Reckless, Boost, Quick Reactions, and Deft Deceiver
- [x] 3.3 Strategic Approach: three alternatives, the attack one with the step

## 4. Text

- [x] 4.1 Control labels and new option labels in English; Spanish and Brazilian Portuguese through the translation pipeline, with the glossary's terms
- [x] 4.2 `pnpm cards:i18n:stamp`; translation checks pass

## 5. Close

- [x] 5.1 `AGENTS.md`: the rule for advantage and disadvantage (the control, state-prepared rolls, buttons, what stays the player's choice); the design skill's component reference
- [x] 5.2 Tests for each scenario; `lib/card-declared-rules.test.ts` reads the card text for "advantage" and "disadvantage" and fails when a card of groups A or B loses its declaration
- [x] 5.3 After `review-card-mechanics-findings` is archived, update the Feed sentence in `player-character-transformations` (the disadvantage is applied, not only shown)
- [x] 5.4 Types, lint, tests, `pnpm cards:check`, build; `openspec validate --strict`
- [x] 5.5 Seen in the app at 1440, 1024, 768, and 390 px: the control by hand, a Vampire with no tokens, Reckless with and without a prepared roll
- [x] 5.6 Owner reviews in the app, desktop and phone

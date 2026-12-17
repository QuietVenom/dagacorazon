## Context

The code is functional TypeScript: data types, pure functions, and modules, with no class modelling a game rule. Two local skills now state its rules: `dagacorazon-code-architecture` (nine rules and an exceptions register) and `dagacorazon-code-review` (review order, smells, and how a refactor is done).

The change `dice-advantage-disadvantage` is implemented, reviewed by the owner in the app, archived, and works; the pilot starts from its synced specs. Its declaration of advantage breaks rules 1, 2, 3, and 7:

- three shapes for one rule: stat modifiers on four stats, a `rollEdge` action step, and a helper that turns an empty tracker into a stat modifier;
- `+1` and `−1` standing for advantage and disadvantage;
- a stat named after one trait (`agilityRollEdge`, `agilityRollIgnoresDisadvantage`);
- the invented word `edge` where the SRD says advantage and disadvantage.

The dice panel and its controller are about 590 lines each, past the size the architecture skill sets.

## Goals / Non-Goals

**Goals:**
- Bring existing code to the architecture rules area by area, without changing what the player sees.
- Start with one bounded area as a pilot and learn from it before touching the rest.
- Keep every refactor reviewable: one child change, one area.

**Non-Goals:**
- No refactor is done in this change. It holds tasks only.
- No new feature and no bug fix travels inside a refactor.
- No rewrite to classes; the functional style stays.
- No change of a stored record's shape without a migration the owner approves.

## Decisions

**1. A mother change with child changes.**
Each area gets its own change with proposal, design, tasks, and its own review by the owner. This change only tracks which children exist and their order. One large change was rejected: it could not be reviewed or reverted in parts.

**2. The dice module is the pilot.**
It is well covered by tests, was just reviewed in the app, and holds the known defects. The pilot covers everything that needs fixing in the code this project wrote for the dice, wherever it lives, an owner decision: it is not limited to a list of files. The known places are `lib/dice-roller/`, `lib/dice-physics/`, `components/dice-roller/`, `components/dice-roller.tsx`, `components/dice-physics-overlay.tsx`, `components/damage-roll-button.tsx`, `lib/card-roll-bridge.ts`, `lib/sheet-rolls.ts`, and `lib/roll-bonuses.ts`, with the card declarations, runtime steps, and Sheet code that prepare a roll or feed advantage and disadvantage into it; the pilot's own review completes the list. A library the project downloads is never modified: the pilot changes how our code uses it, not the library.

**3. Advantage and disadvantage are redone inside the pilot.**
One declaration that any card can make, with the SRD's words and the scope as fields (which rolls, which trait), read in one place; the four stats, the `edge` name, and the empty-tracker helper go. The exact shape is designed in the child change and approved by the owner before code is written.

**4. The skills are updated between refactors.**
What the pilot shows to be missing, wrong, or too strict in the two skills is corrected before the next child change starts, so each refactor is done with better rules than the last.

**5. The Sheet and the Builder are analysed before they are touched.**
The analysis is a read-only review with `dagacorazon-code-review`; its result is a list of high-level tasks, each a later child change. Their order and scope are the owner's to decide.

**6. Behaviour is the fixed point.**
Each child change states how it proves nothing changed: the test suite green before and after, the validation list of the area walked in the app, and the owner's review.

**7. Each child change names its tests.**
A refactor moves code, and the tests of that code move with it. Each child change lists the test files that belong to its area and resolves them in the same change: grouped by the module they test, renamed where a name changed, merged where two files test one thing, and with no test deleted or weakened to make the refactor pass. For the pilot the known files are `components/dice-roller.test.tsx`, `components/damage-roll-button.test.tsx`, `lib/dice-roller/planning.test.ts`, `lib/dice-physics/visual-die.test.ts`, `lib/card-roll-bridge.test.ts`, `lib/sheet-rolls.test.ts`, `lib/roll-bonuses.test.ts`, `lib/roll-bonuses-matrix.test.ts`, `lib/roll-bonuses-stats.test.ts`, `lib/roll-edges.test.ts`, and the roll rows of `lib/card-mechanics-regression.test.ts`.

**8. What a player's JSON holds is a public contract.**
The app can be released and played while the program runs. A stored character holds data and identifiers, never code: marks, card IDs, state keys such as `feed.feed-tokens`, option IDs, and a `schemaVersion`. A refactor may move and reshape code and may change how a mechanic is declared, because no document stores a mechanic; it may not rename what a document stores. A needed rename is a migration with its own version, added to the existing chain of upgrade steps, approved by the owner, and done apart from any refactor. The rule is strict, not absolute: an extraordinary case can be discussed with the owner and, if approved, goes ahead as such a migration.

**9. Sample documents are the proof.**
Stored characters of today are kept as fixed samples, covering the classes, a multiclass, a Beastform, a Companion, a Transformation, and extra cards, and one test loads each and compares the character it gives. The samples are written before the pilot changes any code. They must hold no personal data: they come from the project's own test characters.

## Risks / Trade-offs

- [A released player's file stops loading after a refactor] → Decisions 8 and 9: stored names never change in a refactor, and the sample test fails before the change can close.
- [A refactor changes behaviour without anyone noticing] → Tests green before the first edit, a test added first for any behaviour that has none, and an in-app validation list per child.
- [The pilot grows beyond the dice] → It takes all of our code that belongs to the dice, and nothing else: a defect found in code that only calls the dice (the rest of the Sheet, the Builder) is written down for the analysis of task 3.
- [The rules turn out wrong for a real case] → The exception procedure of the architecture skill, and the skill review of task 2.
- [Long-lived child changes conflict with feature work] → One child at a time, each closed and committed before the next opens.

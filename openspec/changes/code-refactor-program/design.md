## Context

The code is functional TypeScript: data types, pure functions, and modules, with no class modelling a game rule. Two local skills now state its rules: `dagacorazon-code-architecture` (nine rules and an exceptions register) and `dagacorazon-code-review` (review order, smells, and how a refactor is done).

The change `dice-advantage-disadvantage` is implemented, reviewed by the owner in the app, and works. Its declaration of advantage breaks rules 1, 2, 3, and 7:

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
It is bounded, well covered by tests, was just reviewed in the app, and holds the known defects. The pilot's scope is the whole path of a roll: `lib/dice-roller/`, `components/dice-roller/`, `components/dice-physics-overlay.tsx`, `lib/card-roll-bridge.ts`, `lib/sheet-rolls.ts`, and `lib/roll-bonuses.ts`, with the card declarations and runtime steps that feed advantage and disadvantage into it.

**3. Advantage and disadvantage are redone inside the pilot.**
One declaration that any card can make, with the SRD's words and the scope as fields (which rolls, which trait), read in one place; the four stats, the `edge` name, and the empty-tracker helper go. The exact shape is designed in the child change and approved by the owner before code is written.

**4. The skills are updated between refactors.**
What the pilot shows to be missing, wrong, or too strict in the two skills is corrected before the next child change starts, so each refactor is done with better rules than the last.

**5. The Sheet and the Builder are analysed before they are touched.**
The analysis is a read-only review with `dagacorazon-code-review`; its result is a list of high-level tasks, each a later child change. Their order and scope are the owner's to decide.

**6. Behaviour is the fixed point.**
Each child change states how it proves nothing changed: the test suite green before and after, the validation list of the area walked in the app, and the owner's review.

## Risks / Trade-offs

- [A refactor changes behaviour without anyone noticing] → Tests green before the first edit, a test added first for any behaviour that has none, and an in-app validation list per child.
- [The pilot grows beyond the dice module] → Its scope is the file list in decision 2; anything else found is written down for the analysis of task 3.
- [The rules turn out wrong for a real case] → The exception procedure of the architecture skill, and the skill review of task 2.
- [Long-lived child changes conflict with feature work] → One child at a time, each closed and committed before the next opens.

## Open Questions

- Whether `dice-advantage-disadvantage` is archived before the pilot starts or stays open until the pilot replaces its declaration. The pilot's proposal settles it.

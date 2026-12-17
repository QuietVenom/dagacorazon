---
name: dagacorazon-code-review
description: Use when reviewing DagaCorazón code (a diff, a change before commit, a file, an OpenSpec change after implementation) or when refactoring it. Defines the review order (the approved design first, then the architecture rules, the game boundaries, correctness, tests), the smells of this repository and the rule each one breaks, how a finding is reported, and how a refactor is done without changing behaviour.
---

# Code review and refactor

A review answers one question: does this code do what was approved, in the
shape the project's architecture asks for? Read
`dagacorazon-code-architecture` first; this skill applies its rules.

Review your own change with this skill before saying it is finished.

## Review order

Go in this order and do not skip ahead: a clean function that implements the
wrong design is still wrong.

1. **The contract.** Read the change's `proposal.md`, `design.md`, and spec
   deltas, or the owner's request when there is no change. List every place
   where the code departs from them. A departure the owner did not approve is
   a blocker, whatever its quality.
2. **Architecture.** Check the diff against each of the ten rules of
   `dagacorazon-code-architecture` and against its exceptions table.
3. **Game boundaries.** Check `AGENTS.md`: the Character Card Automation
   Boundary and Player Mark Ownership. A roll result decides nothing; no
   action is blocked by context the Sheet cannot know; every mark stays
   correctable.
4. **Correctness.** Bounds, empty and zero cases, a missing optional value,
   a record written by an older version, atomic changes of resources.
5. **Tests.** Each spec scenario has a test that reads behaviour, not
   implementation. A new single reader has its guard test. A bug fix has a
   test that failed before it.
6. **Text.** New player text exists in English, Spanish, and Brazilian
   Portuguese through the translation pipeline; no mechanic lives in a
   language file.
7. **Docs in step.** `design.md`, the specs, `AGENTS.md`, and the skills say
   what the code does, and attribute to the owner only what the owner decided.

## Smells of this repository

| Smell | Rule broken | What to do |
| --- | --- | --- |
| The same rule declared in two or three shapes | 1 | One mechanic kind; migrate the others |
| A number or boolean that stands for an option (`1 \| -1`) | 2 | A union of string literals |
| A stat that is not a number of the character | 2 | A mechanic of its own |
| A stat, function, or branch named after one card, trait, or item | 3 | Scope becomes a field of the declaration |
| A card ID or name compared in `lib/` or `components/` | 3 | A declaration any card can make |
| A second file reading what one module owns | 4 | Go through the reader; add the guard test |
| A second path for a roll (planner, completion, event) | 4 | Extend the existing path |
| `if`/`else` chain on a `kind` with no exhaustive check | 5 | `switch` with a `never` default |
| A rule computed inside a component or a hook | 6 | Move it to `lib/` as a pure function |
| `window`, storage, or `fetch` inside `lib/` rules | 6 | Move the effect to the edge |
| An invented name for a game term (`edge`) | 7 | The SRD's word |
| A helper that fabricates another shape to fit an existing reader | 1, 2 | The reader learns the real declaration |
| A file past about 400 lines that gains more | 9 | Split by responsibility first |
| An optional parameter that switches behaviour | 9 | Two functions |
| A stored ID or record field renamed with no migration | 10 | Restore the name, or write the migration and ask |
| A test changed or deleted to make a change pass | — | Blocker: explain why the old expectation was wrong |

## Reporting a finding

One row per finding, most severe first, each with a place the owner can open.

| Severity | Meaning |
| --- | --- |
| Blocker | Departs from the approved design, breaks a game boundary, or loses player data |
| Major | Breaks an architecture rule, or a scenario has no test |
| Minor | Naming, size, a duplicate helper, a comment that no longer holds |

For each: `file:line`, what is there, the rule it breaks, and the fix in one
sentence. Say what was checked and what was not (for example: read the diff,
did not run the app). Say plainly when nothing was found.

## Refactor

A refactor changes the shape of the code and nothing the player can see. It covers the code this project wrote; a downloaded library is never modified.

1. **Say the goal** in one sentence, with the rule it restores.
2. **Start green.** Run types, lint, and tests before the first edit. A
   behaviour with no test gets one first, so the refactor has a net.
3. **One concern per step.** Rename, then move, then change the shape. Run
   the tests after each step.
4. **Do not mix.** A refactor carries no feature and no fix. A bug found on
   the way is reported and fixed apart.
5. **Migrate, do not layer.** When a shape is replaced, every use moves to
   the new one and the old one is deleted in the same change. No adapter is
   left behind "for now".
6. **Stay in scope.** Code the change does not need is left alone; a wider
   cleanup is proposed to the owner, not done.
7. **Name the tests.** List the test files of the area in the change's
   tasks and resolve them in the same change: grouped by the module they
   test, renamed with it, merged where two files test one thing.
8. **Update what describes it:** `design.md`, spec deltas, `AGENTS.md`, and
   the skills, in the same change.
9. **Finish green:** `pnpm tsc --noEmit`, `pnpm lint`, `pnpm test`,
   `pnpm build`, and, for anything on screen, the verification steps of
   `dagacorazon-ui-design`.

Stored data is part of behaviour (rule 10 of the architecture skill): a
refactor renames no card, feature, state, or option ID and changes no field
of a stored record. One that must is a migration with its `schemaVersion`
and the owner's approval, done apart. The sample documents load to the same
character before the first edit and after the last.

## Exceptions

A finding that the code cannot fix without breaking something else follows
the exception procedure of `dagacorazon-code-architecture`: ask first, mark
the code, and add the row. A review never waives a rule on its own.

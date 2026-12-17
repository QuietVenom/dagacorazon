---
name: dagacorazon-code-architecture
description: Use before writing, changing, or designing any DagaCorazón code in `lib/`, `components/`, `app/`, or `scripts/`, and before writing a `design.md`. Defines the code architecture of the project (functional TypeScript, one declaration per kind of rule, types that say exactly what can happen, data that varies while code does not, one reader per rule, discriminated unions, pure rules, names from the game, the approved design as the contract, file size and shape), the check to run before finishing, and how an exception is approved and recorded.
---

# Code Architecture

The code is functional TypeScript: data types, pure functions, and modules.
No class models a game rule. These rules apply to every change.

Read this file before the first line of code or design. When the work is a
review or a refactor, use `dagacorazon-code-review` as well.

## 1. One declaration for one kind of rule
- A rule that two cards share is one mechanic kind that both declare.
- Never express the same rule in two shapes (a stat, a step, and a state flag).
- Before adding a mechanic kind, list the existing kinds and say why none fits.

## 2. A type says exactly what can happen
- A closed set of options is a union of string literals, never a number
  or a boolean that stands for one.
  Bad: `value: 1 | -1` for advantage. Good: `gives: "advantage" | "disadvantage"`.
- A stat is a number of the character the player can see. Anything else
  is not a stat.

## 3. Data varies, code does not
- A new card is new data. If it needs a new function, stat, or branch,
  the model is wrong: stop and ask.
- No code names a card, a trait, or an item to decide behaviour.
  Scope (roll kind, trait, weapon) is a field of the declaration.

## 4. One reader, one writer
- Each rule has one module that reads it; a test fails when another file does.
  (`lib/roll-bonuses.ts` reads what a roll receives.)
- Each roll goes through one path: request → bonuses → plan → result.
  No second planner, no second completion.

## 5. Variants are discriminated unions
- A value with variants carries a `kind` and is handled by an exhaustive
  `switch` with a `never` default, so the compiler finds every missing case.

## 6. Pure rules, effects at the edge
- `lib/` computes and never touches the browser, storage, or the network.
- Components call `lib/` and render; they hold no rule.

## 7. Names come from the game
- Use the SRD's words (`advantage`, `Spellcast Roll`). No invented
  umbrella term. A name that needs explaining is the wrong name.

## 8. The approved design is the contract
- An implementation that departs from the approved `design.md` stops and
  asks first. It is never reported afterwards as a "difference".
- "It was less work" is not a reason to change a design.

## 9. Size and shape
- A file has one reason to change. Past about 400 lines, split by
  responsibility before adding to it.
- A function does one thing; optional parameters that switch its behaviour
  are two functions.

## Check before finishing
- [ ] No new stat, branch, or function exists for one card.
- [ ] The rule has one declaration shape and one reader.
- [ ] Every union is handled exhaustively.
- [ ] Names are the SRD's.
- [ ] The code matches the approved design, or the owner approved the change.

## Exceptions

Follow these rules as well as you can. An isolated case that truly cannot
follow one is an exception, and an exception is never silent:

1. Stop before writing it and ask the owner, naming the rule, the case, and
   what following the rule would cost.
2. Once approved, mark the code with a comment that starts with
   `ARCHITECTURE EXCEPTION:` and gives the rule number and the reason.
3. Add a row to the table below in the same change.
4. Keep it as small as the case: an exception covers one place, and it is not
   a precedent for the next one.

An exception found in code without a row here is a defect to report.

| Date | Rule | Where | Why | Approved by |
| --- | --- | --- | --- | --- |
| — | — | — | — | — |

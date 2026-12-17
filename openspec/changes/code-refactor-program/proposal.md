## Why

The advantage and disadvantage work showed that code can pass every test and still leave the architecture worse: one rule declared in three shapes, a number standing for an option, a stat per trait, and an invented name. The project now has its architecture and review rules as local skills (`dagacorazon-code-architecture`, `dagacorazon-code-review`), and the existing code has never been measured against them.

## What Changes

This is a mother change: it holds the program and its order, and every refactor is done in a child change of its own. It changes no code itself.

- A pilot: the complete refactor of the dice module, advantage and disadvantage included, done as the first child change.
- A review of what the pilot taught, applied to the architecture and code review skills before any other refactor starts.
- An analysis of the Character Sheet and the Character Builder that produces the high-level refactor tasks, each one a later child change.
- No behaviour the player sees changes in any child change.

## Capabilities

### New Capabilities
- `code-refactor-program`: how a refactor of existing code is planned and carried out in this project: one child change per area, behaviour preserved, the pilot first, and the skills updated from what each refactor teaches.

### Modified Capabilities

None. A refactor changes the shape of the code, never a requirement of the product.

## Impact

- Planning only in this change: `openspec/changes/code-refactor-program/`.
- Later, through child changes: all the code this project wrote for the dice (`lib/dice-roller/`, `lib/dice-physics/`, `components/dice-roller/`, `components/dice-physics-overlay.tsx`, `lib/card-roll-bridge.ts`, `lib/sheet-rolls.ts`, `lib/roll-bonuses.ts`, and what feeds them), with its tests and without modifying any downloaded library; then `components/player-character-sheet/`, `components/player-character-container.tsx`, `components/player-character-builder/`, and the `lib/` modules they use.
- The skills `.codex/skills/dagacorazon-code-architecture/` and `.codex/skills/dagacorazon-code-review/`.

## Why

When a character is hit, the player compares the damage with two thresholds, halves it when they have resistance, decides whether to mark an Armor Slot, and then marks Hit Points. The Sheet shows the thresholds and the marks but leaves the arithmetic to the player. A small calculator does it and applies the marks in one press.

## What Changes

- A "Calculate damage" button at the end of the thresholds bar, in the desktop layout and the phone layout.
- It opens a floating module: the damage as a number, a "Resistance" switch, and a "Mark an Armor Slot" switch. The module shows the damage after resistance, the threshold reached, and what will be marked.
- "Apply" marks the Armor Slot and the Hit Points through the Sheet's ordinary mark path and closes the module. Nothing else changes and nothing about the hit is stored.
- The player decides everything the Sheet cannot know: the damage, whether resistance applies, whether to use armor. The calculator never asks for the damage type.
- The `−/+` controls stay as they are; the calculator is optional.

## Capabilities

### New Capabilities
- `damage-calculator`: the rule that turns a damage number into marks, the module that shows it, and what Apply changes.

### Modified Capabilities

None.

## Impact

- New: `lib/damage-calculator.ts`, `components/player-character-sheet/damage-calculator.tsx`, their tests.
- Changed: `components/player-character-sheet/state-module.tsx` (the button in the thresholds bar of both layouts), `components/player-character-sheet/sheet.tsx` (applying the outcome), `components/player-character-sheet/copy.ts`, `AGENTS.md` (the boundary rule for the calculator), the design skill's `components.md`.
- No stored document changes: no new field in a character record.

## Why

A Companion gained through a Ranger Multiclass is currently treated as if it had existed since Level 1: a Seraph who multiclasses into Beastbound at Level 5 is asked for training at Levels 2–5 and for Companion Experiences at Levels 2 and 5, Levels at which there was no Companion. The SRD words both rules as level-up events ("When your character levels up, choose one available option for your companion"; "Whenever you gain a new Experience, your companion also gains one") and does not say what a Companion acquired later brings with it.

## What Changes

- A Companion progresses only on level-ups that happen **after the Level at which it joined**. A Ranger's own Companion joins at Level 1 (unchanged). A Companion gained through Multiclass joins at the Level of that Advancement, so its first training is at the next Level and its first additional Experience at the next Tier Achievement.
- Training budget, Companion Experience allowance, the Companion steps shown in Level Up, and the assessment requirements all derive from that joining Level. Only Experiences the Companion has actually gained are listed; none is created empty.
- The joining Level is derived from the record (primary Class or the Multiclass ledger entry) and is never stored.
- **BREAKING (records)**: record version 14. A stored Multiclass Companion holding more training or Experiences than the new allowance keeps the allowed part active and moves the rest to the hidden store, where it returns as later Levels are reached.
- This is a recorded **project adjudication**, not an official rule. It matches what the official Demiplane builder asks for (first Companion step at the Level after the Multiclass, first Companion Experience at the next Tier Achievement) and avoids its unnamed Experience slots.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ranger-companion-character-state`: training budget, Experience allowance and Level Up steps count from the Level at which the Companion joined.
- `player-character-canonical-state`: Companion requirements exist only for Levels after the joining Level; record version 14 migration.

## Impact

- `lib/ranger-companion.ts`, `lib/player-character-builder/companion.ts`, `lib/player-character-builder/progression-commands.ts`, `lib/player-character-assessment.ts`, `lib/player-character-projection.ts`, `lib/player-character-record-validation.ts`, `lib/player-character-record-upgrade.ts`, `lib/player-character-record-types.ts`.
- Builder Level Up and Companion editors, Character Sheet Companion panel and container.
- No change for a primary-Class Beastbound Ranger.

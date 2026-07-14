## 1. Mechanics Contract and Catalog Validation

- [x] 1.1 Extend the discriminated card mechanic, action context, roll request/result, lifecycle, external instruction, and sourced modifier types with only the variants required by Class features.
- [x] 1.2 Extend catalog validation and state initialization for declared state operations, selected values, durations, roll references, and explicit manual rationales.
- [x] 1.3 Add catalog tests requiring an explicit `structured`, `partial`, or intentional `manual` classification for all 24 Class features.

## 2. Runtime and Lifecycle

- [x] 2.1 Implement validated set, clear, increment, decrement, spend, roll/store, step-die, mode, and selected-value operations against declared card instance state.
- [x] 2.2 Extend atomic card action execution to return typed roll requests, consume immutable roll results, transform rolls with provenance, and emit partial external instructions.
- [x] 2.3 Extend lifecycle processing for session start/end, scene end, next rest, Short Rest, Long Rest, and the qualifying next-event expirations required by Class features.
- [x] 2.4 Add runtime tests for invalid state keys, insufficient capacity, stale or unrelated rolls, duplicate transformations, atomic rollback, and sourced result metadata.
- [x] 2.5 Add persistence round-trip tests for every advanced state shape introduced or exercised by the Class feature runtime.

## 3. Official Class Feature Curation

- [x] 3.1 Curate Bard and Seraph features, including Rally and Prayer stored dice, session generation/cleanup, self applications, and partial ally instructions.
- [x] 3.2 Curate Druid features with Evolution and Beastform player-owned state as partial automation and Wildtouch as intentional manual behavior.
- [x] 3.3 Curate Guardian and Rogue features, including Unstoppable, Rogue's Dodge, Cloaked, Sneak Attack, step progression, temporary modifiers, and expiration triggers.
- [x] 3.4 Curate Ranger features with validated attack contexts, one recorded Focus, linked rerolls, and partial multi-target or target consequences.
- [x] 3.5 Curate Sorcerer features, including damage-die rerolls, Minor Illusion roll requests, atomic Channel Raw Power movement and alternatives, and manual Arcane Sense.
- [x] 3.6 Curate Warrior and Wizard features, including persistent sourced modifiers, reaction roll choices, physical damage bonus, Strange Patterns selection/triggers, and intentional manual Prestidigitation.
- [x] 3.7 Regenerate the catalog and add focused tests for the costs, uses, alternatives, level/tier scaling, state, lifecycle, and automation classification of all nine Class Cards.

## 4. Character Sheet and Dice Integration

- [x] 4.1 Connect card roll requests and completed immutable results through the Character Sheet state boundary to the existing dice interface.
- [x] 4.2 Render accessible mobile-first controls for stored dice, dice pools, step dice, modes, selected values, and counters only when declared by a feature.
- [x] 4.3 Add modifier and temporary-effect breakdowns showing source card, feature, value, condition, and expiration.
- [x] 4.4 Render partial external instructions separately from applied character mutations and preserve official rules text and automation badges.
- [x] 4.5 Add component tests for roll handoff, stale runtime rejection, state controls, modifier provenance, partial instructions, keyboard operation, and narrow viewports.

## 5. Regression and Quality Gates

- [x] 5.1 Run and fix `pnpm cards:check` and the complete `pnpm test` suite, including Touched, Loadout, lifecycle, persistence, and Class feature regressions.
- [x] 5.2 Run and fix `pnpm lint`, the project TypeScript check, and `pnpm build`.
- [x] 5.3 Perform mobile and desktop verification of Class Cards, dice actions, advanced state, automation labels, language switching, reload persistence, scene/session events, and Short/Long Rest behavior.

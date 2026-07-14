## 1. Establish source evidence and failing regressions

- [x] 1.1 Read the relevant SRD chapters and class entries, verify official core class-sheet checkbox counts, and fill exact source references and expected values in rules-matrix.md.
- [x] 1.2 Document the Ranger Multiclass training/Experience ambiguity with authoritative clarification or an explicit unresolved policy boundary; do not silently change it.
- [x] 1.3 Add reproductions for both Trait-window failures, future Experience references, missing normal Multiclass Domain choices, all three Wizard grants, and Guardian/Seraph HP overflow.

## 2. Unify chronological eligibility

- [x] 2.1 Implement a pure acquisition-context resolver shared by commands, assessment, and selectors, including same-Level Tier Experience and valid Multiclass ordering.
- [x] 2.2 Separate source-Tier checkbox consumption from acquisition-window Trait marks; cover lower-Tier options before and after Levels 5 and 8 and prohibit duplicate Trait increases within a window.
- [x] 2.3 Enforce Experience acquisition chronology in UI, commands, assessment, and projection; keep historical invalid references correctable and permit same-Level Experiences.
- [x] 2.4 Replace divergent Domain filters with shared normal/additional/grant eligibility, including Multiclass half-Level limits, future-source exclusion, and duplicate ownership checks.

## 3. Model source-owned Domain grants

- [x] 3.1 Declare bounded Domain grant metadata for Prepared, Accomplished, and Brilliant and add canonical source-instance/feature/index selection references with structural validation.
- [x] 3.2 Add a versioned migration initializing grant storage without guessing existing card provenance; cover JSON round trips and malformed grants.
- [x] 3.3 Extend reference-aware materialization, cleanup, source correction, Class changes, and dormant Level restoration to grant selections and their card state.
- [x] 3.4 Derive grant requirements in creation or source-acquisition Level, count them independently, and implement atomic selection/clear/replacement and Loadout/Vault placement.

## 4. Enforce resolved capacities

- [x] 4.1 Enforce HP/Stress maximum 12 after deterministic modifiers in shared resolution and resource operations, preserving bounded player correction controls.
- [x] 4.2 Reject ineffective capacity Advancements at the cap and assess legacy excess choices in stable order without deleting them; reconcile marks atomically after capacity-decreasing corrections.
- [x] 4.3 Verify Guardian/Seraph base-7 cases, other classes, passive capacity modifiers, legacy overflow, reload, and lower/restore-Level behavior.

## 5. Integrate contextual Builder controls

- [x] 5.1 Render source-labelled grant selectors beside their Foundation/upgrade with pending/complete/invalid status and local Select/Deselect/correction controls; preserve two Advancement points and the normal Domain slot.
- [x] 5.2 Localize grant and eligibility/capacity messages in English, Spanish, and Brazilian Portuguese using the project glossary and preserve internal canonical IDs.
- [x] 5.3 Add component tests for Multiclass normal cards, Wizard creation/upgrade grants, grant clearing, full Loadout atomic replacement, changing sources, and selection/command parity.

## 6. Validate each class and the complete flow

- [x] 6.1 Run the shared rules matrix for all nine core classes at Levels 1/2/4/5/7/8/10, both Subclass branches and Multiclass cases; record results and any intentionally manual mechanics.
- [x] 6.2 Verify class-specific scaling and choices listed in rules-matrix.md, including ordinary Beastbound training bonuses at acquisition Levels and no Companion requirements for Wayfinder.
- [x] 6.3 Exercise /crear?section=level-up on desktop and 390px mobile with keyboard navigation, correction, deselection, reload, Class changes, and dormant Level restoration; record evidence without claiming unresolved rules as passed.
- [x] 6.4 Run focused regressions, the full test suite, catalog checks, TypeScript, lint, production build, and strict OpenSpec validation; update verification evidence before marking implementation complete.

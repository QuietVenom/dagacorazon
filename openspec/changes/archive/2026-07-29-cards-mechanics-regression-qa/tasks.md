## 1. Coverage Inventory

- [x] 1.1 Create `qa-report.md` with the current command baseline and an inventory of the curated Class, Ancestry, Community, Foundation, Specialization, Mastery, Domain, Beastform, and Ranger Companion blocks.
- [x] 1.2 Build the auditable coverage matrix that maps catalog invariants, runtime contracts, mutable persistence shapes, reusable UI controls, and reviewed exceptions to their existing regression tests.
- [x] 1.3 Identify explicit gaps from the matrix and confirm that equivalent cards using the same primitive are covered by a shared contract test instead of duplicated card-name tests.

## 2. Catalog Regression

- [x] 2.1 Extend catalog tests only where the audit finds gaps so every curated block rejects missing, extra, unaudited, incorrectly sourced, or unrationalized manual features.
- [x] 2.2 Add or consolidate assertions that every emitted mechanic, state, action, condition, expression reference, lifecycle transition, roll purpose, and placement policy is recognized by the regression matrix.
- [x] 2.3 Run `pnpm cards:check` and the directed catalog tests, then record their results and covered block totals in `qa-report.md`.

## 3. Runtime and Persistence Regression

- [x] 3.1 Close positive-path runtime gaps for shared primitives and retain targeted cases only for reviewed exceptions such as dynamic Spellcast bounds, composed token spends, permanent Vault effects, placement conditions, and result-neutral rolls.
- [x] 3.2 Close negative and atomicity gaps for unavailable resources, invalid bounds, mismatched roll provenance, invalid lifecycle context, and unsupported state or action declarations.
- [x] 3.3 Verify every mutable state kind emitted by the catalog with a valid non-default persistence round-trip that re-derives definitions, capacities, modifiers, and other calculated values.
- [x] 3.4 Verify persistence and storage rejection for unknown definitions, unsupported versions, malformed state, invalid canonical references, and structurally invalid values without overwriting recoverable raw data.
- [x] 3.5 Run the directed runtime, Ranger Companion, character-record, and storage tests and record the results in `qa-report.md`.

## 4. Reusable Card UI Regression

- [x] 4.1 Audit active-card controls, usage corrections, bounded action inputs, lifecycle commands, roll purposes, Loadout/Vault presentation, permanent Vault choices, and disabled-action reasons against the coverage matrix.
- [x] 4.2 Add missing DOM and keyboard regressions using accessible roles, names, bounds, statuses, and public callbacks without snapshots or selectors coupled to complete-page structure.
- [x] 4.3 Run the directed card-panel, interaction, special-panel, and relevant dice-bridge tests and record the results in `qa-report.md`.

## 5. Responsive Review and Completion

- [x] 5.1 Review the reusable card panel and controls at 390 px and 1440 px for overflow, legibility, visible focus, minimum touch targets, disabled explanations, and player correction paths; record evidence and findings in `qa-report.md` without treating it as final Character Sheet acceptance.
- [x] 5.2 Run `pnpm cards:check`, `pnpm test`, `pnpm lint`, `pnpm exec tsc --noEmit`, and `pnpm build`, resolving only defects within the stable card-contract scope and recording final results.
- [x] 5.3 Update `resources/cards/README.md` from `TODO(cards-mechanics-regression-qa)` to `DONE`, summarize the protected layers, and preserve `TODO(player-character-sheet-final-regression-qa)` under Post-funcionalidad.
- [x] 5.4 Run `openspec validate --all --strict` and `git diff --check`, confirm that no runtime, schema, catalog, or final-sheet behavior changed unintentionally, and finalize `qa-report.md`.

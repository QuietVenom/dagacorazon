## 1. Canonical Version 5 State

- [x] 1.1 Extend `PlayerCharacterRecord` and card-instance types with version-5 Mixed Ancestry composition provenance, one creation-slot instance reference, optional bounded player-authored identity, and exhaustive ordinary/composed narrowing.
- [x] 1.2 Update structural validation so canonical positioned source features, distinct Mixed Ancestry sources, instance locations, mutable state, slot references, preserved downstream conflicts, and malformed or dangling data are distinguished correctly.
- [x] 1.3 Implement atomic version-4-to-version-5 migration for ordinary and deferred Mixed Ancestry records, including typed recovery for unresolved composition and all-or-nothing collection commits.
- [x] 1.4 Upgrade the single canonical reference character and focused test builders to version 5 without adding another product prototype.
- [x] 1.5 Add migration, validation, export/import, clone, and repository round-trip tests for ordinary records, Mixed Ancestry, preserved downstream conflicts, malformed composition, and atomic collection failure.

## 2. Effective Feature Composition

- [x] 2.1 Add one effective-feature resolver that returns canonical instance, source-definition, feature, and top/bottom provenance for ordinary and composed instances.
- [x] 2.2 Route state initialization and validation, action lookup and reachability, modifiers, attack profiles, lifecycle transitions, placement activity, and active-feature projection through the shared resolver.
- [x] 2.3 Replace ancestry definition-name or definition-ID behavior branches with selected feature provenance so Giant, Halfling, and future ancestry mechanics work when composed.
- [x] 2.4 Implement atomic composed-state reconciliation that preserves compatible unchanged-feature state, removes obsolete feature-owned state, and initializes replacement state.
- [x] 2.5 Add runtime regressions proving that only the selected top and bottom features execute, persist, refresh, modify projection, and appear in active feature collections.

## 3. Progression Assessment and Projection

- [x] 3.1 Extend progression assessment for stable per-Level requirement trees, exact two-point completion, minimum Tiers, per-Tier option marks, acquisition-Level Domain legality, Subclass sequence, Multiclass exclusions, accessible conflict reasons, and no persisted completion flags.
- [x] 3.2 Project every implemented Advancement and automatic Level effect, including two-Experience `+1` advancements, Tier-scoped Trait marks, capacities, Evasion, Proficiency, thresholds, additional Domain Cards, and Subclass cards.
- [x] 3.3 Correct Subclass sequencing so Tier 4 offers Specialization when it is still missing and offers Mastery only after Specialization is acquired.
- [x] 3.4 Add Heritage assessment and projection for single or Mixed Ancestry, including positioned feature resolution, distinct-source invalidity, optional custom identity, and localized fallback presentation.
- [x] 3.5 Add assessment and projection tests for out-of-order completion, earlier-choice downstream conflicts, one- and two-point Advancement costs, exhausted per-Tier marks, Experience bonuses, Trait mark resets, Subclass sequence, Multiclass exclusion, and valid Mixed Ancestry.
- [x] 3.6 Derive every Foundation-backed Spellcast source and a transient unique-highest recommendation without persisting Foundation order, a global preference, or a per-card selection.

## 4. Canonical Builder Commands

- [x] 4.1 Add immutable progression commands to replace or clear Tier Experiences, each Advancement kind and subchoice, and normal per-Level Domain Cards at an exact ledger Level.
- [x] 4.2 Materialize and reconcile Experience, Subclass, additional Domain, and normal Domain ownership by acquisition-slot provenance while preserving unchanged instance IDs, compatible mutable state, and unrelated records.
- [x] 4.3 Add free progression Domain placement transactions for Vault, Loadout, inherited replacement placement, and atomic outgoing-card selection at Loadout capacity without Recall or Stress.
- [x] 4.4 Enforce hard rules at command time: reject over-budget, unavailable-Tier, exhausted-mark, invalid sequence, mutual-exclusion, repeated Multiclass, out-of-Domain, over-Level, same-source Mixed Ancestry, malformed, unknown, dangling, or runtime-invalid requests atomically.
- [x] 4.5 Add Level increase normalization and an explicit Level-reduction preview/confirmation command that never truncates populated higher Levels silently.
- [x] 4.6 Add atomic Heritage commands for Single-to-Mixed, Mixed-to-Single, source correction, and custom-name correction with selected-feature state reconciliation.
- [x] 4.7 Add command tests for every correction path, same-choice preservation, shared-reference safety, all hard-rule rejections, failed-transaction rollback, full-Loadout exchange, preserved downstream conflicts, and canceled Level reduction.

## 5. Level Up Builder Interface

- [x] 5.1 Extend the character-specific Builder navigation and URL state with a freely reachable Level Up section and exact attained-Level selection without persisting UI state.
- [x] 5.2 Build responsive Level 2–10 summaries from derived requirement nodes, including Tier achievement, automatic effects, exact two-point Advancement budget, per-Tier marks, normal Domain acquisition, and complete/pending/invalid counts.
- [x] 5.3 Build replaceable and clearable controls for every implemented Advancement and its subchoices, exposing only legal confirmations and explaining unavailable Tier, mark, budget, sequence, exclusion, Domain, and Level options.
- [x] 5.4 Build progression Domain selection and Vault/Loadout placement controls, including atomic outgoing-card selection when the Loadout is full.
- [x] 5.5 Present Multiclass as the official deferred two-slot option, preserve any existing stored selection, and avoid provisional Class, Domain, Foundation, or Spellcast authoring.
- [x] 5.6 Add the destructive Level-reduction summary and confirmation flow while keeping Level increases and all same-Level edits immediate.
- [x] 5.7 Add DOM, keyboard, repository-reload, responsive, and character-specific routing tests for free navigation, completed-Level correction, invalid guidance, and permanent Sheet access.
- [x] 5.8 Integrate Spellcast Roll requests with one shared responsive dice selector that uses a single source directly, recommends a unique highest source, permits per-roll override, requires explicit choice on a highest-value tie, and preserves selected roll provenance.
- [x] 5.9 Add DOM and keyboard tests for zero, one, multiple, tied-highest, override, cancel, and next-roll-reset Spellcast source states without Character Sheet or per-card toggles.

## 6. Mixed Ancestry Interface

- [x] 6.1 Extend Heritage authoring with Single/Mixed mode, inspectable top and bottom canonical source selectors, optional bounded name, immediate persistence, and accessible distinct-source assessment.
- [x] 6.2 Render one Mixed Ancestry card on the Character Sheet with custom or fallback identity, both localized source labels and positions, exactly two selected official features, coverage, and generic runtime controls.
- [x] 6.3 Ensure unselected source features never render or expose actions and reject a same-source Mixed Ancestry confirmation without replacing the prior valid choice.
- [x] 6.4 Add Heritage and Sheet DOM, keyboard, locale, persistence, source-correction, single/mixed replacement, and 390 px mobile-layout regressions.

## 7. Documentation and Backlog

- [x] 7.1 Add or update English, Spanish, and Brazilian Portuguese Builder and Sheet copy for Level Up, eligibility guidance, Mixed Ancestry positions, fallback identity, conflicts, destructive Level reduction, Spellcast source provenance, and the recommended source label.
- [x] 7.2 Update `resources/cards/README.md` to mark `TODO(player-character-level-progression)` and `TODO(player-character-mixed-ancestry)` complete while leaving `TODO(player-character-multiclass)` deferred.
- [x] 7.3 Confirm the implemented contracts do not introduce copied SRD rules content, persisted derived totals, completion flags, UI-only state, or a global authoritative Spellcast trait.

## 8. Verification

- [x] 8.1 Run `openspec validate player-character-progression-and-mixed-ancestry --strict` and `pnpm cards:check`.
- [x] 8.2 Run the focused canonical record, migration, assessment, projection, Builder command, card runtime, loadout, persistence, Builder UI, and Character Sheet test suites.
- [x] 8.3 Run `pnpm test`, `pnpm lint`, `pnpm exec tsc --noEmit`, and `pnpm build`.
- [x] 8.4 Review Level Up, Mixed Ancestry, and contextual Spellcast source flows visually at representative mobile and desktop widths, including keyboard focus, no horizontal page overflow, pending/downstream-invalid states, hard-rule rejection, card replacement, and Builder-to-Sheet continuity.
- [x] 8.5 Run `git diff --check` and confirm the implementation diff contains only intended source, tests, localization, OpenSpec, generated-current-schema, and README changes.

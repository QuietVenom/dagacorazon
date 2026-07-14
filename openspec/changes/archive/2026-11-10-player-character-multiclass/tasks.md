## 1. Source-Tier Reference Data

- [x] 1.1 Replace ambiguous Advancement limits with declarative marks by source Tier, including one Tier 3 and one Tier 4 Proficiency opportunity and the official Subclass/Multiclass options.
- [x] 1.2 Extend reference-data validation and catalog checks to reject missing, unsupported, or incoherent source-Tier marks, costs, and exclusions.
- [x] 1.3 Add focused reference-data tests for carried-forward options, two-point Proficiency, and once-per-character Multiclass.

## 2. Canonical Record Version 6

- [x] 2.1 Add required `sourceTier` provenance to every non-null Advancement selection and update constructors, test builders, and JSON validation.
- [x] 2.2 Implement deterministic version-5 to version-6 migration that assigns the ledger Level's Tier without rewriting canonical references, partial Multiclass fields, card state, or player-authored content.
- [x] 2.3 Upgrade the canonical reference character and storage/import/export paths to version 6 and add migration and round-trip regressions.

## 3. Assessment and Projection

- [x] 3.1 Refactor Advancement assessment to count marks by `(kind, sourceTier)`, expose unused current-or-lower-Tier options, and preserve exact two-point slot coverage.
- [x] 3.2 Correct Proficiency assessment and projection so Tier 3 and Tier 4 opportunities can both be consumed later, each adds `+1`, and a fully advanced Level 10 character resolves Proficiency 6.
- [x] 3.3 Derive Subclass/Multiclass crossings by source Tier and validate each primary or secondary branch independently in Foundation → Specialization → Mastery order.
- [x] 3.4 Derive stable Multiclass Class, Domain, and Foundation requirement children for partial, complete, and invalid selections.
- [x] 3.5 Project only the secondary Class Feature, selected Domain access, Foundation features, and Spellcast source while excluding the secondary Hope Feature and starting statistics.
- [x] 3.6 Add assessment and projection regressions for Multiclass in Tier 3 versus Tier 4, either remaining branch receiving Specialization, no legal Mastery, half-Level Domain access, and multiple Spellcast sources.

## 4. Atomic Progression Commands

- [x] 4.1 Update every Advancement command to accept and revalidate an explicit legal source Tier while preserving unrelated Levels and choices.
- [x] 4.2 Implement partial Multiclass commands for secondary Class, exactly one Domain, and Foundation with atomic card materialization, stable instance reuse, and recoverable conflicts.
- [x] 4.3 Extend Subclass acquisition commands to select the primary or Multiclass branch and materialize only that branch's next legal card.
- [x] 4.4 Ensure replace and clear operations remove only unreferenced materialized instances and never silently clear incompatible downstream choices.
- [x] 4.5 Add command tests for stale requests, source-Tier exhaustion, two-point collisions, partial correction, unchanged-instance reuse, and rollback on failure.

## 5. Builder and Character Sheet

- [x] 5.1 Present available Advancements with source-Tier provenance and distinguish multiple eligible options of the same kind, including both carried Proficiency opportunities.
- [x] 5.2 Replace the disabled Multiclass placeholder with an editable Level Up flow for Class, Domain, and Foundation that exposes derived subrequirements and official two-point/once-per-character rules.
- [x] 5.3 Let the remaining Subclass upgrade choose either legal branch and explain unavailable Mastery, exhausted marks, and source-Tier exclusions without blocking navigation.
- [x] 5.4 Present the valid secondary Class Feature and Foundation on the Character Sheet without duplicating instances or presenting the secondary Hope Feature.
- [x] 5.5 Verify that the shared Spellcast selector receives both Foundation sources, recommends only a unique highest roll modifier, requires a choice on ties, and retains existing highest-value non-roll derivations.
- [x] 5.6 Add localized accessible labels, keyboard/DOM interaction coverage, 44 px touch targets, and 390 px plus desktop visual verification for source-Tier and Multiclass controls.

## 6. Documentation and Full Verification

- [x] 6.1 Update `resources/cards/README.md` to complete `TODO(player-character-multiclass)` and document source-Tier Advancement carry-forward and optional Proficiency.
- [x] 6.2 Run `pnpm cards:check` and the directed record, migration, reference-data, assessment, projection, command, Builder, Character Sheet, and Spellcast tests.
- [x] 6.3 Run the full test suite, lint, TypeScript validation, and production build.
- [x] 6.4 Run `openspec validate --all --strict` and `git diff --check`, then confirm generated resources are current and the change introduces no third-party Class content.

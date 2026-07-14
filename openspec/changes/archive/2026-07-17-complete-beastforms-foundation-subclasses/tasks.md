## 1. Beastform Catalog and Validation

- [x] 1.1 Add typed Beastform definition, content, attack, advantage, feature, Evolved, and Hybrid composition contracts with canonical English keys and SRD source references.
- [x] 1.2 Extend catalog generation to produce definitions and English content for all 24 Beastform categories from the Druid SRD source without runtime Markdown parsing.
- [x] 1.3 Add Beastform catalog lookup and validation for unique IDs, tiers, traits, Evasion, attacks, composition policies, feature references, and mechanical coverage.
- [x] 1.4 Extend `cards:generate` and `cards:check` to own the Beastform outputs and reject missing, duplicated, or stale definitions/content.
- [x] 1.5 Add catalog tests proving exact 24-form coverage, deterministic output, source provenance, standard profiles, and valid Evolved/Hybrid source constraints.

## 2. Beastform State, Projection, and Persistence

- [x] 2.1 Replace the Druid placeholder Beastform mode with a declared canonical selection state for active form, Evolved source, Hybrid sources/components, and optional Evolution trait.
- [x] 2.2 Implement a pure resolver for tier eligibility, standard forms, Evolved bonuses, Hybrid component ownership/counts, total entry cost, and one immutable effective Beastform profile.
- [x] 2.3 Extend card-state validation and mutation so unknown, ineligible, duplicated, stale, or malformed Beastform selections fail without partial resource or state changes.
- [x] 2.4 Project active Beastform trait, Evasion, thresholds/resistance, attack profile, advantages, features, and provenance without mutating base character or Equipment definitions.
- [x] 2.5 Enforce active-form restrictions on equipped weapon attacks and Domain spell actions while preserving Armor Slots, non-spell features, other card families, and already-active spell state.
- [x] 2.6 Implement atomic normal, Evolution, Evolved, and Hybrid entry plus explicit leave behavior with correct Hope/Stress costs and Armor Slot preservation.
- [x] 2.7 Add the minimal pure character-event processing required for last-Hit-Point, Fragile, Severe-damage, rest, scene, roll, and resource-triggered exits or expirations exactly once.
- [x] 2.8 Version or migrate persisted character records as required, preserving canonical selections and unrelated state while safely clearing an unresolvable legacy active Beastform placeholder.
- [x] 2.9 Add runtime and persistence tests for eligibility, costs, rollback, derived profiles, restrictions, automatic exits, migration, unknown references, and standard/Evolved/Hybrid round trips.

## 3. Beastform Feature Curation

- [x] 3.1 Explicitly classify every feature on all 24 Beastform definitions as `structured`, `partial`, or intentional `manual` with a rationale where required.
- [x] 3.2 Implement player-owned Beastform costs, modifiers, thresholds, resistance, movement-independent modes, usages, and lifecycle using existing primitives where possible; leave situational extra dice player-managed.
- [x] 3.3 Keep movement, positioning, ally, adversary, condition, GM-question, external damage, and narrative consequences as visible player-managed rules without claiming external mutation.
- [x] 3.4 Add representative per-tier tests plus focused tests for Fragile, Evolved forms, Hybrids, form attacks, threshold modifiers, global resource bounds, selected feature visibility, and the absence of narrative side effects.

## 4. Foundation Subclass Feature Curation

- [x] 4.1 Curate Bard Foundation features: independent Gifted Performer song uses, Rousing Speech, Heart of a Poet, explicit costs, self-owned results, and player-managed ally/adversary consequences.
- [x] 4.2 Curate Druid Foundation features: Elemental Incarnation modes and expirations, Clarity of Nature self-allocation, Regeneration cost, and player-managed external effects and dice.
- [x] 4.3 Curate Guardian and Ranger Foundation features: permanent thresholds/capacities, Iron Will, Revenge, Ruthless Predator, intentional manual Path Forward, and partial Companion boundary.
- [x] 4.4 Curate Rogue and Seraph Foundation features: Shadow Stepper/Cloaked, intentional manual Well-Connected, Spirit Weapon, Sparing Touch, Wings of Light, explicit player costs, and player-managed target or movement consequences.
- [x] 4.5 Curate Sorcerer Foundation features: canonical Elementalist selection and alternatives plus Manipulate Magic roll, damage, range, and target choices.
- [x] 4.6 Curate Warrior Foundation features: Courage, Battle Ritual, Slayer Dice capacity/spend/session conversion, and sourced roll transformations.
- [x] 4.7 Curate Wizard Foundation features: partial Prepared acquisition, Adept Experience substitution, Battlemage Hit Point capacity, and intentional manual Face Your Fear damage.
- [x] 4.8 Add generator validation and tests requiring explicit reviewed coverage for all 27 Foundation features and verifying costs, uses, explicitly confirmed triggers, alternatives, state, lifecycle, provenance, manual rationales, and no roll-driven resource mutation.

## 5. Character Sheet Integration

- [x] 5.1 Add an accessible Beastform selector that filters by tier, validates Evolved/Hybrid component choices, previews total cost and effective statistics, and submits one atomic entry command.
- [x] 5.2 Render the active Beastform profile, advantages, curated features, source breakdown, restrictions, and leave action in the existing mobile-first card area.
- [x] 5.3 Present the derived Beastform attack in the Character Sheet and visibly disable weapon and Domain spell actions with accessible runtime-authored reasons.
- [x] 5.4 Render Foundation state, confirmed resource actions, alternatives, uses, linked roll transformations, automation badges, manual rationales, and complete visible rules through generic controls, adding specialized UI only where required.
- [x] 5.5 Add component tests for Beastform selection/composition, narrow viewport and keyboard operation, attack/restriction presentation, Foundation controls, stale runtime rejection, player-managed narrative boundaries, and persistence after reload.

## 6. Regression, Visual QA, and Documentation

- [x] 6.1 Regenerate official resources and run `pnpm cards:check`, fixing Beastform, Class, Foundation, Touched, Loadout, lifecycle, and catalog regressions.
- [x] 6.2 Run the complete `pnpm test` suite, including runtime, persistence, roll bridge, Character Sheet, and migration coverage.
- [x] 6.3 Run and fix `pnpm lint`, the project TypeScript check, and `pnpm build`.
- [x] 6.4 Verify standard, Evolution, Evolved, and Hybrid Beastforms plus representative Foundation actions on mobile and desktop, including costs, attacks, restrictions, exits, rest/session events, reload persistence, automation labels, and English fallback after language switching.
- [x] 6.5 After all implementation, tests, build, and visual verification are complete, update `resources/cards/README.md` with the new coverage counts, completed Beastform/Foundation increments, remaining Companion/Specialization/Mastery backlog, and the next recommended mechanical iteration.
- [x] 6.6 Document the explicit-confirmation automation boundary for future LLM work, audit Foundation and Beastform actions against it, and record the older Class Card follow-up without silently expanding this change's scope.
- [x] 6.7 Remove executable adversary targets and attack mutations from Character Sheet cards, preserve only player-owned costs/state plus official text, and document GM authority over external damage and narrative consequences.
- [x] 6.8 Centralize the canonical Level-to-Tier derivation, display Tier beside Level, and leave Sneak Attack's contextual Tier d6 damage player-managed.

## 1. Class Card Automation Boundary Audit

- [x] 1.1 Build and test an explicit SRD-to-definition audit table for all 24 Class features, recording `structured`, `partial`, or intentional `manual` coverage and rejecting executable adversary state.
- [x] 1.2 Correct Bard Rally so the owner's stored die supports linked own action, reaction, damage, and Stress-clear destinations while ally dice remain unresolved guidance.
- [x] 1.3 Correct Guardian Unstoppable and Ranger's Focus so qualifying results require explicit feature confirmation, player-owned state and rolls retain provenance, and no target identity or consequence is stored.
- [x] 1.4 Correct Seraph Prayer Dice so owner roll, incoming-damage, and Hope applications are executable and bounded while ally applications remain unresolved guidance.
- [x] 1.5 Enforce Strange Patterns' Long Rest-only selection window and reconcile the remaining Class definitions, actions, triggers, lifecycle, manual rationales, and tests with the current automation boundary.

## 2. Ranger Companion Definitions and State

- [x] 2.1 Add canonical Ranger Companion base and Training definitions with stable English IDs, official source references, repeat limits, and validated branch or Experience targets.
- [x] 2.2 Add focused Companion record, resolved profile, attack, Experience, Training selection, usage, Stress, and availability types without introducing a generic entity hierarchy.
- [x] 2.3 Implement pure Companion validation and resolution for Beastbound eligibility, Level-based base Training allowance, Evasion, Stress capacity, Hope capacity, Experiences, and attack die/range steps.
- [x] 2.4 Add definition and resolver tests for the official base profile, all eight Training options, repeat and budget limits, invalid targets, and sourced derived values.

## 3. Companion Runtime and Foundation Integration

- [x] 3.1 Implement atomic Companion damage, last-Stress unavailability, Long Rest return, and confirmed downtime Stress synchronization.
- [x] 3.2 Implement Companion command and attack roll requests using the existing roll bridge, owner Proficiency, optional confirmed Hope/Experience use, and no automatic Hope/Fear or external-target mutation.
- [x] 3.3 Implement Creature Comfort, Armored, and Bonded through explicit linked workflows that reuse global player resource operations and roll back all state when validation or a cost fails.
- [x] 3.4 Connect the Beastbound Companion Foundation feature to the validated auxiliary record while keeping command outcomes, positioning, allies, adversaries, and narrative behavior `partial` or manual.
- [x] 3.5 Add runtime regression tests for atomic owner/Companion mutation, resource bounds, accidental rolls, lifecycle, action usage, provenance, attack reporting, and the absence of ally/adversary records.

## 4. Persistence and Migration

- [x] 4.1 Add the Companion-capable character record version and an explicit migration from the previous supported version with `companion: null`, preserving cards, Equipment, resources, and unrelated state.
- [x] 4.2 Persist only player-authored Companion fields, canonical IDs, selections, marks, uses, and availability; derive official definitions and totals during hydration.
- [x] 4.3 Add round-trip, migration, malformed payload, unknown Training ID, invalid capacity, and raw-record-preservation tests.

## 5. Mobile-First Character Sheet Integration

- [x] 5.1 Before editing UI code, read the relevant local Next.js documentation and reuse the existing container, card controls, resource markers, roll bridge, and accessibility conventions.
- [x] 5.2 Add a collapsible Beastbound-only Companion panel for identity, resolved Evasion, Stress, availability, Experiences, attack, Training, uses, official guidance, and source provenance.
- [x] 5.3 Route Companion configuration, actions, lifecycle, and roll completions through one typed character-state commit boundary with runtime-authored availability and recoverable errors.
- [x] 5.4 Update generic Class controls for audited Rally Dice, Prayer Dice, Strange Patterns, and explicit trigger confirmation without adding card-specific situational damage workflows.
- [x] 5.5 Add component tests for eligible and ineligible characters, keyboard operation, disabled/error states, mobile overflow, reload persistence, roll reporting, and narrative/target boundaries.

## 6. Regression, Visual QA, and Documentation

- [x] 6.1 Regenerate official resources and run `pnpm cards:check`, fixing Class, Foundation, Companion, Touched, Beastform, and catalog regressions.
- [x] 6.2 Run the complete `pnpm test` suite, including runtime, persistence, storage, roll bridge, card panel, and Character Sheet coverage.
- [x] 6.3 Run and fix `pnpm lint`, the project TypeScript check, and `pnpm build`.
- [x] 6.4 Verify representative audited Class actions and the full Companion flow at 390 px and 1440 px, including configuration, Training, resources, Stress, availability, rest, rolls, reload, English fallback, keyboard use, and no external-target claims.
- [x] 6.5 Run strict OpenSpec validation for the change and all main specs after implementation.
- [x] 6.6 After all implementation and verification are complete, update `resources/cards/README.md`: mark `cards-automation-boundary-audit-classes` and `cards-auxiliary-ranger-companion` as done, refresh coverage/runtime notes, retain the remaining TODOs in their correct order, and identify Specialization as the next mechanical iteration.

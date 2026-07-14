## 1. Touched Mechanics Contract

- [x] 1.1 Add the minimal discriminated trigger contexts and typed trigger-result numeric references required by the Touched specs in `lib/card-types.ts`.
- [x] 1.2 Extend resource mechanics with validated Hope, Stress, Hit Point, and Armor Slot operations for spend, mark, gain, and clear.
- [x] 1.3 Add named action alternatives and typed trigger mutations without introducing arbitrary paths or a generic event bus.
- [x] 1.4 Extend `lib/card-validation.ts` tests to reject invalid trigger contexts, references, resource-operation pairs, alternatives, and result mutations.

## 2. Touched Runtime and Catalog

- [x] 2.1 Refactor action preflight so trigger, activation, usage, alternative, selection, and resource capacity are validated before returning any mutation.
- [x] 2.2 Execute direct self-resource changes, roll and damage modifiers, and typed trigger mutations atomically in `lib/card-runtime.ts`.
- [x] 2.3 Implement usage consumption policies needed by the Touched actions and preserve existing Codex-Touched behavior.
- [x] 2.4 Curate Arcana-, Bone-, and Sage-Touched definitions and generator overrides with their triggers, usages, choices, and effects.
- [x] 2.5 Curate Valor-, Splendor-, Midnight-, and Grace-Touched definitions and generator overrides with their resource and result substitutions.
- [x] 2.6 Add focused runtime tests for every Touched benefit, failure path, once-per-rest or Long-Rest limit, and Blade/Codex regression.
- [x] 2.7 Regenerate the catalog and update Touched `mechanicalCoverage` and `resources/cards/README.md` to match executable behavior.

## 3. Ownership, Loadout, and Lifecycle

- [x] 3.1 Add default Domain Card Loadout policy metadata and the Notorious overrides to the type, validator, generator, and generated definition.
- [x] 3.2 Centralize effective Loadout counting, Vault eligibility, active-card detection, and collection validation around the policy helpers.
- [x] 3.3 Implement one atomic normal Recall command for available-space and swap cases, charging only the incoming card's Recall Cost.
- [x] 3.4 Implement atomic free Loadout rearrangement for rest start while enforcing limit and Vault policies.
- [x] 3.5 Implement level-up card acquisition with free initial Loadout placement and optional outgoing selection.
- [x] 3.6 Separate rest-start movement from Short Rest and Long Rest completion refresh behavior.
- [x] 3.7 Add tests for normal limit, Notorious, Recall capacity, full-Loadout swap, free rest rearrangement, level-up acquisition, and rest refresh timing.

## 4. Canonical Character Persistence

- [x] 4.1 Define a versioned persisted character record that references official ancestry, community, class, subclass, equipment, and cards without copied definition content.
- [x] 4.2 Add validation and hydration that resolve catalog definitions, restore all mutable card state kinds, and report unknown IDs or unsupported versions without overwriting raw data.
- [x] 4.3 Add a projector that combines the canonical record, localized catalog content, equipment, and active card modifiers into the existing Character Sheet view.
- [x] 4.4 Add a dedicated `dagacorazon.characters` local-storage adapter behind one character repository boundary.
- [x] 4.5 Convert the preview character fixture to the canonical record path and remove duplicated official card feature text and card-derived modifiers from persisted input.
- [x] 4.6 Add persistence round-trip, language fallback, invalid-reference, unsupported-version, and no-duplicated-definition tests.

## 5. Character Sheet Card Integration

- [x] 5.1 Read the relevant Next.js 16.3 guides in `node_modules/next/dist/docs/` before changing the route or client/server component boundary.
- [x] 5.2 Add a focused client character container that loads, projects, updates, and saves one character while keeping rules execution outside React.
- [x] 5.3 Add collapsible mobile-first Loadout and Vault components showing canonical card metadata, active state, Recall Cost, and automation coverage.
- [x] 5.4 Add a focused card action panel for required trigger input, named alternatives, card selections, disabled reasons, confirmation, and localized runtime errors.
- [x] 5.5 Connect Touched actions and passive modifiers so successful runtime results update displayed stats, resources, usages, locations, and pending external results through the single character-state boundary.
- [x] 5.6 Add rest-start rearrangement, Short Rest completion, and Long Rest completion controls without duplicating lifecycle rules in the UI.
- [x] 5.7 Add accessible state controls for the currently executable toggle and usage states, including keyboard operation, text labels, and minimum touch targets.
- [x] 5.8 Add component and integration tests for active/vault behavior, Touched execution, Recall, rest refresh, persistence after reload, coverage labels, and English fallback.

## 6. Verification and Documentation

- [x] 6.1 Run `pnpm cards:check` and the focused card, character, persistence, and UI test suites after each implementation block.
- [x] 6.2 Run the full `pnpm test`, `pnpm lint`, `pnpm exec tsc --noEmit`, and `pnpm build` checks.
- [x] 6.3 Verify the Character Sheet flow in mobile and desktop viewports, including language switching, equipment, Loadout/Vault, Touched actions, Recall, and both rest types.
- [x] 6.4 Update `resources/cards/README.md` TODO statuses and document the persisted record boundary and remaining manual or partial limitations.

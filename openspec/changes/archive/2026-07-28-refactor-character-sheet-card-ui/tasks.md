## 1. Baseline and Interaction Test Infrastructure

- [x] 1.1 Record the supported `CharacterCardsPanel` and `PlayerCharacterSheet` imports, current prop contracts, `cardsContent` composition, representative mobile/desktop states, and a green targeted component-test baseline before extraction.
- [x] 1.2 Add `@testing-library/react`, `@testing-library/user-event`, and `jsdom` as development-only dependencies and configure interaction suites to use JSDOM while non-UI Vitest suites retain the Node environment.
- [x] 1.3 Create shared Character Sheet and card-panel fixtures, render helpers, and typed command spies that remove repeated callback setup without bypassing the public component façades.
- [x] 1.4 Add pre-extraction DOM characterization for one bounded state correction, one transient spend confirmation/reset, one disabled action explanation, one lifecycle or Recall command, and controlled versus uncontrolled Character Sheet updates.

## 2. Character Sheet Composition

- [x] 2.1 Extract localized Character Sheet copy, pure formatting helpers, and shared presentation primitives without changing labels, accessible names, section order, or derived-value sources.
- [x] 2.2 Extract cohesive identity, Level/Tier, defenses, traits, health, and resource sections that receive resolved view data and explicit update commands.
- [x] 2.3 Extract attack, effects/features, equipment/inventory, and character-details sections while preserving Beastform restrictions, resource-action availability, provenance, and responsive layout.
- [x] 2.4 Reduce `components/player-character-sheet.tsx` to a compatible composition façade that preserves controlled and uncontrolled behavior and the `cardsContent` slot.
- [x] 2.5 Add or migrate behavior-focused tests for the extracted Character Sheet sections, including keyboard operation and the existing Level/Tier, Beastform attack, ancestry attack, equipment, and marked-resource regressions.

## 3. Generic Card Controls and Presentation

- [x] 3.1 Define focused card-panel view, feedback, lifecycle, and command interfaces without a global store, service locator, or independent persistence.
- [x] 3.2 Extract shared accessible action-button, number-input, stored-results, bounded selection, permanent-choice, and generic state controls while keeping every correction within runtime-resolved bounds.
- [x] 3.3 Extract the card action form with local transient inputs, alternatives, Spellcast trait choice, eligible dice selection, roll-source matching, visible disabled reasons, and post-confirmation selector resets intact.
- [x] 3.4 Extract one-card and one-feature presentation from the collection shell, preserving automation coverage, official text, provenance, active/Vault read-only behavior, and runtime-derived statuses.
- [x] 3.5 Extract Loadout, Vault, always-active Features, lifecycle/rest toolbar, Recall, rest movement, notices, and external-instruction presentation into cohesive modules.
- [x] 3.6 Reduce `components/character-cards-panel.tsx` to a compatible composition façade and verify that generic components receive only the data and commands they render.

## 4. Beastform and Ranger Companion Boundaries

- [x] 4.1 Extract Beastform selection, preview, entry/leave, active projection, action-use correction, and Evolution/Hybrid transient form state behind a focused explicit contract.
- [x] 4.2 Extract Ranger Companion profile, Experience and Training editing, Stress and availability correction, actions, uses, and official guidance behind a focused explicit contract.
- [x] 4.3 Compose Beastform and Ranger Companion without expanding generic card article dependencies, direct storage access, or duplicated runtime calculations.
- [x] 4.4 Add DOM and keyboard regressions for Beastform entry/leave/action restoration and Ranger Companion configuration, correction, availability, and narrative Feature Roll behavior.

## 5. Character-State Container Integration

- [x] 5.1 Refactor `PlayerCharacterContainer` to assemble the focused card-panel models and command groups while remaining the only repository hydration, persistence, notice, completed-roll event, and lifecycle owner.
- [x] 5.2 Preserve atomic card, Companion, Beastform, resource, rest, Recall, and character-sheet commits through the existing public runtime façades and keep recoverable runtime errors visible.
- [x] 5.3 Verify that extracted modules contain no browser-storage writes, global Character Sheet state, duplicated canonical character records, deep imports into card-runtime internals, or copied rule/bound calculations.
- [x] 5.4 Keep the deferred transient re-clamping TODO with its focused action-form owner without broadening it into new gameplay behavior.

## 6. Test Organization and Accessibility Regression

- [x] 6.1 Split the broad card-panel tests by player-visible capability: collections/Recall, actions/rolls, state/lifecycle, Beastform, and Ranger Companion, while retaining façade-level integration smoke coverage.
- [x] 6.2 Split Character Sheet tests by identity/stat/resources and attacks/effects/equipment, using shared fixtures rather than private hook-state assertions.
- [x] 6.3 Add keyboard regressions for action alternatives, bounded `−/+` correction, transient amount selection, permanent-choice confirmation/cancellation, lifecycle controls, and visible or programmatically associated disabled reasons.
- [x] 6.4 Confirm that active state remains player-correctable, inactive Vault state remains read-only except approved permanent choices, and no extracted control fabricates trigger, target, roll, resource, or lifecycle context.

## 7. Verification and Scope Audit

- [x] 7.1 Run the targeted Character Sheet, card-panel, persistence, runtime, Beastform, Ranger Companion, and component interaction suites.
- [x] 7.2 Run `pnpm cards:check`, `pnpm test`, `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`, and `openspec validate --all --strict`.
- [x] 7.3 Verify the complete Character Sheet in a browser at 390 px and desktop widths with expanded card actions/states, Loadout/Vault, Beastform, and Ranger Companion; confirm keyboard operation, touch targets, focus visibility, and no horizontal page overflow.
- [x] 7.4 Run `git diff --check` and audit the final diff for public-import breakage, generated-resource changes, schema or ID changes, duplicated runtime rules, new production dependencies, speculative lazy boundaries, visual redesign, or unrelated roadmap work.

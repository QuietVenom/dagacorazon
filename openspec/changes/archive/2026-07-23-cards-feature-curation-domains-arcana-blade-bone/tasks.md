## 1. Shared runtime and UI primitives

- [x] 1.1 Add a reusable manifest-level Touched builder or equivalent so Arcana-Touched, Blade-Touched, and Bone-Touched are exact manifest entries without duplicating their established four-card activation behavior.
- [x] 1.2 Extend selected-die rerolls with declarative eligible faces, validate completed-roll provenance and every selected face atomically, and expose accessible eligible/ineligible selection in the generic card UI.
- [x] 1.3 Add dependency-safe resolved-trait numeric evaluation for action/lifecycle quantities and direct-trait-derived passive statistics, including explicit round-up behavior, rejection of self/cyclic dependencies, and a reusable `whileEquipped` condition derived from canonical active Loadout/Vault placement without a toggle or persisted active state.
- [x] 1.4 Add reusable equipped-Armor conditions and a Boolean `modeToggle` primitive whose declared modifiers and player-resource restrictions update immediately with sourced runtime errors, no duplicated totals, and correction-safe behavior independent from usage marks.
- [x] 1.5 Add a reusable permanent-Vault disposition that rejects normal recall/Loadout movement while resolving only declared ownership-scoped global effects from the owned Vault card.
- [x] 1.6 Add a reusable atomic bounded multi-selection state with canonical option IDs, exact-count validation, option-conditioned modifiers, persisted confirmation, and a correction-safe replacement operation.
- [x] 1.7 Inventory existing and upcoming card definitions for exact permanent-Vault choice semantics: implement in-scope Vitality, record Master of The Craft for reuse during Grace curation, and keep outcome-conditional Resurrection outside this ownership-time disposition under the result-neutral roll boundary.
- [x] 1.8 Read the installed Next.js client-component, accessibility, Tailwind/CSS, and Vitest guidance before changing shared TSX controls, then add focused validator/runtime/component tests for all new primitives.

## 2. Arcana manifest checkpoint

- [x] 2.1 Curate Rune Ward, Unleash Chaos, Wall Walk, Cinder Grasp, Floating Eye, Counterspell, and Flight from the canonical Arcana SRD using only the approved charged reminder, resources, tokens, sourced rolls, damage, and lifecycle patterns; Counterspell exposes only its sourced Spellcast Roll.
- [x] 2.2 Curate Blink Out, Preservation Blast, Chain Lightning, Premonition, Rift Walker, Telekinesis, Arcana-Touched, and Cloaking Blast with separate rule windows and no target/location persistence.
- [x] 2.3 Curate Arcane Reflection, Confusing Aura, Earthquake, Sensory Projection, Adjust Reality, and Falling Sky, preserving result-neutral Feature Rolls and external outcomes.
- [x] 2.4 Give every Arcana manual/partial entry an explicit rationale where required, assert exact 21-feature coverage, add `arcana` to `AUDITED_DOMAIN_KEYS`, and regenerate `domain-arcana.json`.
- [x] 2.5 Add Arcana catalog/runtime/persistence/UI regressions for session tokens, rest refresh, derived token bounds, selected token damage, variable Hope/Stress dice, spell profiles, reminders, Counterspell's single Spellcast Roll with no inferred result/Vault movement, and absence of targets/adversary state.

## 3. Blade manifest checkpoint

- [x] 3.1 Curate Get Back Up, Not Good Enough, Whirlwind, A Soldier's Bond, Reckless, Scramble, and Versatile Fighter with explicit costs/uses and no automatic contextual combat benefit.
- [x] 3.2 Curate Deadly Focus, Fortified Armor, Champion's Edge, Vitality, Battle-Hardened, Rage Up, and Blade-Touched, implementing Vitality with the reusable permanent-Vault disposition and atomic exactly-two choice state.
- [x] 3.3 Curate Glancing Blow, Battle Cry, Frenzy, Gore and Glory, Reaper's Strike, Battle Monster, and Onslaught with a correctable Frenzy mode toggle, separate Long Rest usage mark, immediate mode-conditioned effects, and no adversary/ally mutation.
- [x] 3.4 Give every Blade manual/partial entry an explicit rationale where required, assert exact 21-feature coverage, add `blade` to `AUDITED_DOMAIN_KEYS`, and regenerate `domain-blade.json`.
- [x] 3.5 Add Blade catalog/runtime/persistence/UI regressions for eligible-face rerolls, owner-only resource alternatives, equipped-Armor thresholds, Frenzy toggle on/off modifiers, Armor restriction, usage independence and correction, usage refresh, Vitality exact-two confirmation/correction, global benefits from Vault, rejected movement, and absence of fabricated critical/attack/target context.

## 4. Bone manifest checkpoint

- [x] 4.1 Curate Deft Maneuvers, I See It Coming, Untouchable, Ferocity, Strategic Approach, Brace, and Tactician with resolved passive statistics, automatic `whileEquipped` activation for Untouchable, tokens, costs, Feature Rolls, and intentional generic-roll guidance.
- [x] 4.2 Curate Boost, Redirect, Know Thy Enemy, Signature Move, Rapid Riposte, Recovery, and Bone-Touched without processing dice results or mutating ally/GM state.
- [x] 4.3 Curate Cruel Precision, Breaking Blow, Wrangle, On The Brink, Splintering Strike, Deathrun, and Swift Step with ordinary Trait/weapon procedures left on shared surfaces.
- [x] 4.4 Give every Bone manual/partial entry an explicit rationale where required, assert exact 21-feature coverage, add `bone` to `AUDITED_DOMAIN_KEYS`, and regenerate `domain-bone.json`.
- [x] 4.5 Add Bone catalog/runtime/persistence/UI regressions for Untouchable's resolved/rounded Agility and automatic Loadout/Vault activation without a toggle, Long Rest Knowledge tokens, proficiency Feature Rolls, atomic Stress/Armor operations, resource fallbacks, usage refresh, intentional damage-engine deferral, and absence of duplicate Trait/weapon buttons.

## 5. Documentation and combined regression QA

- [x] 5.1 Update `resources/cards/README.md` to replace the three individual TODOs with `DONE(cards-feature-curation-domains-arcana-blade-bone)` and retain the two remaining grouped increments plus the final regression responsibility.
- [x] 5.2 Verify all three generated files are fresh and all audited manifests exactly match the 63 canonical SRD feature identifiers with no legacy fallback coverage.
- [x] 5.3 Run focused and full catalog/runtime/persistence/component tests, `pnpm cards:check`, TypeScript, lint, and the production build; resolve every regression.
- [x] 5.4 Run a responsive visual review on mobile and desktop using representative Arcana spell/token/reminder, Blade reroll/Frenzy/permanent-Vault choice, and Bone passive/token/Feature Roll cards; record or fix accessibility, overflow, disabled-reason, and correctability defects.
- [x] 5.5 Review the final diff for duplicated mechanics, card-name runtime branches, speculative automation, incomplete manual rationales, and unrelated worktree changes before marking the change complete.

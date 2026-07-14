## 1. Shared Declarative Primitives

- [x] 1.1 Review the applicable project skills, `AGENTS.md`, and installed Next.js Client Component, accessibility, Tailwind/CSS, and testing guides before changing runtime or TSX code; record the verification boundary used for this increment.
- [x] 1.2 Extend card numeric-expression types, catalog helpers, validation, and evaluation with `ownedDomainCount(domain)` derived from unique owned cards across Loadout and Vault, without persisting a duplicate total.
- [x] 1.3 Add reusable `armorUnequipped` and resolved `resourceAtCapacity(resource)` conditions, validate their declarations, and reevaluate them from current Equipment and resolved resource maxima.
- [x] 1.4 Add a sourced Damage-Roll-only Proficiency modifier that changes only canonical Proficiency-derived Damage Roll dice counts and never global Proficiency, fixed Damage Rolls, Feature Rolls, usages, or token capacities.
- [x] 1.5 Add schema, validation, and runtime regressions for owned-domain counts across card movement, automatic Armor absence, Stress-capacity changes, scoped Damage Roll Proficiency, fixed Damage Roll exclusion, and source provenance.

## 2. Shared Runtime and Character Sheet Presentation

- [x] 2.1 Ensure generic toggle, usage, token, step-die, resource, and conditional-action controls can present the approved Sage/Splendor/Valor states without card-name branches, invented target state, or inaccessible correction paths.
- [x] 2.2 Present conditionally available Force of Nature actions, derived Bare Bones and Voice of Reason explanations, and independently correctable Full Surge mode/use lifecycle through shared Character Sheet controls.
- [x] 2.3 Add component and persistence regressions for targetless reminder toggles, active-only actions, unbounded nonnegative tokens, automatic equipment/resource conditions, Damage Roll expressions, and Short Rest versus Long Rest lifecycle differences.

## 3. Sage Manifest and Verification

- [x] 3.1 Curate Gifted Tracker, Nature's Tongue, Vicious Entangle, Conjure Swarm, Natural Familiar, Corrosive Projectile, and Towering Stalk with the approved variable resources, reminder, Spellcast controls, fixed or Proficiency-scaled Damage Rolls, usage, and external-state boundaries.
- [x] 3.2 Curate Death Grip, Healing Field, Thorn Skin, Wild Fortress, Conjured Steeds, Forager, and Sage-Touched with shared alternatives, bounded trackers, Feature Rolls, usages, Touched behavior, and no target/entity simulation.
- [x] 3.3 Curate Wild Surge, Forest Sprites, Rejuvenation Barrier, Fane of The Wilds, Plant Dominion, Force of Nature, and Tempest with approved lifecycle, owned-domain initialization, transformation controls, fixed Damage Rolls, and manual result boundaries.
- [x] 3.4 Give all 21 Sage features exact manifest entries and every intentional manual feature a nonempty rationale, assert parsed identifier equality, add `sage` to `AUDITED_DOMAIN_KEYS`, and regenerate `domain-sage.json`.
- [x] 3.5 Add Sage catalog/runtime/persistence/UI regressions for Proficiency-scaled damage, Conjure Swarm's separate controls, Thorn Skin and Wild Surge preservation, Wild Fortress's 0–3 tracker, unbounded Fane tokens and Long Rest reset, Force of Nature active-only actions, Tempest's fixed expressions, and absence of entity/adversary state.

## 4. Splendor Manifest and Verification

- [x] 4.1 Curate Bolt Beacon, Mending Touch, Reassurance, Final Words, Healing Hands, Second Wind, and Voice of Reason with approved Spellcast/Damage Rolls, resources, usages, current-character alternatives, resource-capacity condition, and scoped Damage Roll Proficiency.
- [x] 4.2 Curate Divination, Life Ward, Shape Material, Smite, Restoration, Zone of Protection, and Healing Strike with targetless reminders, charged mode, selected token spending, step die, usages, and external healing boundaries.
- [x] 4.3 Curate Splendor-Touched, Shield Aura, Stunning Sunlight, Overwhelming Aura, Salvation Beam, Invigoration, and Resurrection with approved modifiers, toggles, selected costs, fixed Damage Rolls, Feature Rolls, and result-neutral behavior.
- [x] 4.4 Give all 21 Splendor features exact manifest entries and every intentional manual feature a nonempty rationale, assert parsed identifier equality, add `splendor` to `AUDITED_DOMAIN_KEYS`, and regenerate `domain-splendor.json`.
- [x] 4.5 Add Splendor catalog/runtime/persistence/UI regressions for Bolt Beacon Proficiency damage, Voice of Reason activation/deactivation and scope, Life Ward/Shield Aura targetless reminders, Smite correction/use independence, Restoration bounds/spending, Zone of Protection step die, Stunning Sunlight's two fixed expressions, and Resurrection's lack of result processing.

## 5. Valor Manifest and Verification

- [x] 5.1 Curate Bare Bones, Forceful Push, I Am Your Shield, Body Basher, Bold Presence, Critical Inspiration, and Lean On Me with automatic Armor absence, shared weapon/Trait boundaries, explicit resources, usages, current-character recovery, and manual contextual effects.
- [x] 5.2 Curate Goad Them On, Support Tank, Armorer, Rousing Strike, Inevitable, Rise Up, and Shrug It Off with intentional manual rationales, Armor-aware modifiers, approved Feature Rolls, resource controls, and no automatic severity or Vault movement.
- [x] 5.3 Curate Valor-Touched, Full Surge, Ground Pound, Hold The Line, Lead By Example, Unbreakable, and Unyielding Armor with correctable modes/usages, rest lifecycle, fixed Damage Roll, targetless reminder, result-neutral Feature Rolls, and no duplicate Strength/weapon controls.
- [x] 5.4 Give all 21 Valor features exact manifest entries and every intentional manual feature a nonempty rationale, assert parsed identifier equality, add `valor` to `AUDITED_DOMAIN_KEYS`, and regenerate `domain-valor.json`.
- [x] 5.5 Add Valor catalog/runtime/persistence/UI regressions for automatic Bare Bones projection/removal, Armorer's inverse equipment condition, Full Surge atomic activation and split rest lifecycle, Ground Pound's roll boundary, Hold The Line correction, Unbreakable result neutrality, Unyielding Armor's base-Proficiency Feature Roll, and absence of adversary/ally state.

## 6. Documentation and Full Verification

- [x] 6.1 Update `resources/cards/README.md` to replace the grouped TODO with `DONE(cards-feature-curation-domains-sage-splendor-valor)`, document the new shared primitives and reviewed toggle/damage boundaries, and preserve `TODO(cards-mechanics-regression-qa)` as the next independent increment.
- [x] 6.2 Verify all three generated definition files are fresh and the audited manifests exactly match the 63 canonical SRD feature identifiers with no legacy fallback counted as reviewed coverage.
- [x] 6.3 Run focused catalog, validation, runtime, persistence, and Character Sheet component tests followed by `pnpm cards:check`, the full test suite, TypeScript, lint, and the production build; resolve every regression.
- [x] 6.4 Run responsive mobile and desktop review using representative Fane/Force of Nature/Tempest, Voice of Reason/Smite/Life Ward, and Bare Bones/Full Surge/Unbreakable cards; fix accessibility, overflow, disabled-reason, conditional-visibility, and correction defects.
- [x] 6.5 Run `openspec validate --all --strict` and `git diff --check`, then review the final diff for duplicated mechanics, card-name runtime branches, invented caps, incorrect Proficiency scaling, speculative narrative automation, incomplete manual rationales, lifecycle coupling, and unrelated worktree changes before marking the change complete.

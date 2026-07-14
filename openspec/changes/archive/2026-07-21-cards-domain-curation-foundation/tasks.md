## 1. Catalog foundation

- [x] 1.1 Record in `AGENTS.md` that Trait Rolls use shared trait controls; Spellcast, Feature, and Damage Rolls have distinct purposes; multiclass Spellcast choices are explicit; reminders are non-authoritative; and separate rule windows remain separate actions.
- [x] 1.2 Extract the Domain curation data from the monolithic generator into one manifest per domain while retaining shared constructors and an explicit audited-domain set.
- [x] 1.3 Add feature-level declarative sourced-roll, attack-profile, and bounded `textNote` state types plus validation for available Spellcast traits, highest-trait non-roll expressions, reviewed per-feature minimum clamps, Feature Roll expressions and summaries, Difficulty, range, damage expression, damage type, and source provenance.
- [x] 1.4 Add exact per-domain manifest coverage validation and distinguish reviewed entries from the legacy manual fallback until each follow-up domain increment is complete.
- [x] 1.5 Reject unreachable executable mechanics while permitting actionless passive stat and usage-limit modifiers, with card/feature/mechanic IDs in validation errors.
- [x] 1.6 Migrate existing Domain prototypes without expanding unreviewed automation: implement Ground Pound's separate cost/damage actions; encode the agreed minimal controls for Sigil of Retribution, Thorn Skin, Wild Surge, Safe Haven, Disintegration Wave, Banish, Uncanny Disguise, Invisibility, Restoration, Spellcharge, Confusing Aura, Invigoration, Copycat, Resurrection, Natural Familiar, and Create Construct; remove duplicate Trait/weapon rolls; and neutralize unsafe dangling behavior such as Overwhelming Aura activating without its cost.

## 2. Shared runtime cleanup

- [x] 2.1 Resolve declarative feature attack profiles from active catalog definitions, current character statistics, and existing access restrictions instead of hard-coded card IDs.
- [x] 2.2 Migrate legitimate existing alternate attacks to the declarative resolver and remove compatibility wrappers that have no production consumers.
- [x] 2.3 Route toggle corrections and every other generic card-state mutation through the shared validated mutation boundary; remove duplicate production mutation paths.
- [x] 2.4 Preserve independent commands for costs and later rolls, and verify that executing one action never fabricates or executes intervening Trait, attack, reaction, target, or damage outcomes.
- [x] 2.5 Keep Spellcast Rolls parameterized by the player's resolved available trait choice, and add a shared highest-available-Spellcast-trait expression for non-roll quantities without depending on Foundation Card order or implementing the future character-creation selector.
- [x] 2.6 Support transient numeric action input and non-authoritative feature reminder state without persisting targets or creating adversary records.
- [x] 2.7 Add a shared atomic spend-selected-tokens-to-Feature-Roll path and use it for Thorn Skin, including `Nd6` provenance and no duplicate spending on roll or reroll.
- [x] 2.8 Add bounded opaque text-note state for Copycat-style player reminders without parsing or cross-character linkage.
- [x] 2.9 Add shared derived-token reset and token-to-existing-Damage-Roll guidance paths for Restoration and Spellcharge without automatic external triggers.

## 3. Character Sheet controls

- [x] 3.1 Read the installed Next.js guides relevant to the touched client components before changing TSX code.
- [x] 3.2 Render separately labeled feature-owned Spellcast, Feature, and Damage Roll controls for Spell cards and individual Grimoire spell features using the resolved declarative profile and existing dice bridge.
- [x] 3.3 Omit duplicate Trait Roll and Equipment attack buttons from card features while keeping official rules, costs, unique rolls, and owned state visible and accessible.
- [x] 3.4 Enhance the generic card state control to show resolved bounds, capacities, die sizes, and usage limits and to expose every runtime-valid correction path on active cards.
- [x] 3.5 Remove placeholder trigger fabrication from generic card actions; use authoritative event context or explicit declared input and show accessible unavailable reasons otherwise.
- [x] 3.6 Add shared transient amount, spend-to-roll token, bounded note, and reminder controls needed by Thorn Skin, Disintegration Wave, Safe Haven, Banish, Confusing Aura, Invigoration, and Copycat without introducing card-specific state components.
- [x] 3.7 Distinguish independent Feature Rolls from dice added to an existing Damage Roll, including Confusing Aura versus Spellcharge.

## 4. Documentation and verification

- [x] 4.1 Update `resources/cards/README.md` to track the foundation and the Arcana, Blade, Bone, Codex, Grace, Midnight, Sage, Splendor, and Valor increments independently under the shared capability.
- [x] 4.2 Add catalog validation tests for exact audited-domain coverage, manual rationales, declarative spell profiles, allowed passives, and rejected dangling mechanics.
- [x] 4.3 Add runtime tests for spell profile derivation, roll-purpose provenance, highest available Spellcast-trait values, Banish's `1d20` minimum, token initialization/reset/spending, Feature versus added-damage dice, bounded notes, transient inputs, non-authoritative reminders, access restrictions, shared state bounds, separate action windows, and every reviewed complex example including Create Construct's entity-free fixed Damage Roll without an attack profile.
- [x] 4.4 Add structural component tests for per-feature Grimoire controls, Spellcast/Feature/Damage labels, absence of duplicate Trait/weapon rolls, Thorn Skin's Current Tokens/usage corrections, Copycat notes, Feature versus damage guidance, bounded token/counter/reminder controls, transient amounts, disabled reasons, native control semantics, and narrow responsive markup. Defer complete keyboard and interaction-flow tests until Character Creation and the gameplay Character Sheet are integrated.
- [x] 4.5 Regenerate all card artifacts and run catalog freshness, unit/component tests, type checking, linting, and the production build; resolve every regression before marking the change complete.

## 5. Result-neutral Feature Roll corrections

- [x] 5.1 Simplify Honed Expertise to a standalone `1d6` Feature Roll with no pending or result-resolution state.
- [x] 5.2 Simplify Bonded to an `Nd6` Feature Roll derived from unmarked Companion Stress slots without requiring an already-recorded final Hit Point or mutating Companion/owner marks from the result.
- [x] 5.3 Simplify Rally to one level/card-upgraded Rally Die and one correctable once-per-session use, removing ally grants, destination transforms, and Stress clearing.
- [x] 5.4 Render the complete official Bonded guidance and result-neutral controls, regenerate affected definitions, and add focused catalog, runtime, and component regressions.
- [x] 5.5 Run catalog freshness, focused/full tests, type checking, linting, and the production build after the corrections.

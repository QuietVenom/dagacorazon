## 1. Rules and catalog

- [x] 1.1 Audit the six Transformation entries, questions, acquisition limits, and provenance against the official SRD 2.0; record any discrepancy with the supplied card image/text before encoding mechanics.
- [x] 1.2 Add six canonical Transformation definitions and complete English content with source-version metadata, without changing the existing v1.0 Ancestry/Community catalogs.
- [x] 1.3 Add locale labels/content or deliberate English fallbacks using the Daggerheart glossary; validate catalog IDs, references, and localized rendering.

## 2. Ownership and assessment

- [x] 2.1 Extend the card family/contracts and character record with one nullable Transformation selection; migrate existing records to `null` without altering other cards.
- [x] 2.2 Implement atomic select, replace, and remove commands for an always-active Transformation; preserve unrelated ancestry/community/domain state and discard only replaced card state.
- [x] 2.3 Validate zero-or-one ownership, reference integrity, and optional completion in the shared assessment and serialization tests; confirm Domain Loadout capacity is unaffected.

## 3. Heritage Builder

- [x] 3.1 Build reusable, responsive preview/selected-state presentation for single Ancestry and Community with complete feature text and clear confirmation/correction.
- [x] 3.2 Show Mixed Ancestry's top and bottom source, position, and complete feature text before confirmation; retain optional identity and same-source validation.
- [x] 3.3 Add the optional Transformation selector with all six benefits, drawbacks, source, GM-discretion guidance, and expandable “Rules & story” context.
- [x] 3.4 Verify keyboard/touch use, focus, dialog dismissal, ≥44px targets, localization, and no horizontal overflow at 390, 1024, and 1440px.

## 4. Character Sheet and scoped mechanics

- [x] 4.1 Render the owned Transformation as a Heritage card with complete official text and correctable owned state, separate from the Domain Loadout.
- [x] 4.2 Add sourced deterministic Demigod Gifted roll modifiers and Ghost damage-type guidance/projection only where the existing typed intake operation has authoritative context; test removal and stacking.
- [x] 4.3 Implement Shapeshifter's explicit one-feature choice and common effective-feature gating for single and Mixed Ancestry; test ancestry replacement, selection correction, and removal.
- [x] 4.4 Add Vampire's sourced Fangs profile, correctable 0–6 Feed tokens, explicit spend, one-token Long Rest decrement, and no-token roll disadvantage only in supported owned rolls; never infer target HP or mutate adversaries.
- [x] 4.5 Add correctable Werewolf Wolf Form mode and player-confirmed, bounded Stress cost; keep situational dice, Hope-result Stress, rampage, and target effects as visible guidance unless existing generic dice controls already cover them.
- [x] 4.6 Keep Reanimated, Ghost narrative consequences, and Shapeshifter downtime changes as complete visible rules with explicit player correction rather than inferred irreversible or GM state changes.

## 5. Verification

- [x] 5.1 Add unit/integration regressions for each Transformation, mixed/single ancestry interaction, migration, optional Heritage completion, correction, source attribution, and prohibited automatic GM/adversary/dice-result effects.
- [x] 5.2 Exercise a real Builder → save/reload → Character Sheet flow for one ordinary Heritage, Mixed Ancestry, and each Transformation, including changing/removing selections and mobile viewport review.
- [x] 5.3 Run repository tests, lint, typecheck, production build, and `openspec validate character-builder-heritage-transformations --strict`; resolve failures and review the final diff.
- [x] 5.4 Correct Shapeshifter to select any catalog Ancestry and one feature without replacing original Heritage; align mode/preview UI with the theme; verify mixed-to-unrelated-form persistence, sheet projection, responsive layout, tests, build, and strict spec validation.

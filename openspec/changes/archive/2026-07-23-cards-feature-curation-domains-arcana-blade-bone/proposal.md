## Why

Arcana, Blade, and Bone account for 63 of the 209 Domain features, but only Confusing Aura and the shared Touched patterns have been deliberately curated; the remaining generated definitions still fall through to unaudited manual behavior. Curating these three domains together amortizes the OpenSpec and regression cost while exercising the shared foundation across spells, martial abilities, token pools, sourced rolls, persistent statistics, and explicit player costs.

## What Changes

- Complete exact SRD-backed manifests for all 21 Arcana, 21 Blade, and 21 Bone features, including intentional rationale for every feature that remains manual.
- Add Arcana's sourced spell rolls, spell damage, session/rest token pools, correctable reminders, usages, and player-resource actions without storing targets, locations, adversaries, or narrative outcomes.
- Add Blade's confirmed costs and usages, eligible damage-die rerolls, equipment-aware passive thresholds, and a correctable Frenzy mode toggle whose deterministic effects follow its active state while leaving contextual advantage, temporary one-action bonuses, ally effects, and adversary consequences in official text.
- Add Bone's derived passive statistics, Long Rest token reset, sourced Feature Rolls, confirmed costs, usages, and player-resource alternatives while keeping ordinary Trait/weapon rolls and contextual combat effects on their shared surfaces.
- Add reusable `vaultPermanent` ownership and bounded multi-selection primitives so cards such as Vitality remain in the Vault while their confirmed permanent benefits project globally.
- Mark each domain audited only after its manifest exactly matches the canonical SRD feature set, then run focused checks per domain and one combined catalog/runtime/persistence/UI and responsive visual regression.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `domain-card-features`: Define the complete Arcana, Blade, and Bone curation contracts and the approved automation boundary for their representative complex features.
- `character-card-feature-runtime`: Add the reusable validation/evaluation needed for equipment-aware passive effects, resolved-trait-derived values, face-limited explicit rerolls, permanent-Vault ownership, and option-conditioned global benefits without inferring narrative triggers.
- `character-card-sheet-ui`: Present the three audited domains through shared sourced-roll, resource, usage, token, mode, reroll, and bounded permanent-choice controls while retaining correctability and visible manual rationale.

## Impact

- Expands `scripts/card-catalog/domain-curation/arcana.mjs`, `blade.mjs`, and `bone.mjs`, and marks their keys audited only after exact coverage validation.
- May extend shared card expressions, conditions, reroll validation, and resolved modifier evaluation in `lib/card-types.ts`, `lib/card-validation.ts`, and `lib/card-runtime.ts` rather than adding card-name branches.
- Regenerates `resources/cards/definitions/domain-arcana.json`, `domain-blade.json`, and `domain-bone.json` and updates the card backlog.
- Adds catalog, runtime, persistence, component, and responsive visual regressions; no adversary model, target persistence, automatic narrative resolution, or general character-progression workflow is introduced. The reusable permanent-Vault state is persisted through the existing card-state contract rather than a parallel total.

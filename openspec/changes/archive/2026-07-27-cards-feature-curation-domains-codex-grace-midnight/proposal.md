## Why

Codex, Grace, and Midnight still rely on incomplete legacy fallback coverage, so many of their 83 SRD features lack an explicit decision about which player-owned mechanics belong on the Character Sheet and which consequences must remain at the table. Curating the three domains together reuses the foundation proven by Arcana, Blade, and Bone while completing the next coherent block of Domain Cards without creating one change per domain.

## What Changes

- Give all 41 Codex, 21 Grace, and 21 Midnight features an exact SRD-backed manifest entry with deliberate `structured`, `partial`, or intentional `manual` coverage and a rationale for every manual entry.
- Preserve each Codex Grimoire spell as an independently sourced feature with at most one control for each approved Spellcast, Feature, Damage, resource, usage, or lifecycle operation in that spell's rule window.
- Reuse shared player-owned resources, usages, trackers, reminders, roll transformations, persistent modes, placement policies, and lifecycle behavior instead of adding card-name runtime branches.
- Add reusable support for safe nonnegative trackers, resource-aware numeric bounds, selected token spending into dynamic Damage Rolls, ownership-projected features, and correctable typed-immunity declarations.
- Model Master of The Craft as a permanent-Vault card while deferring Experience selection and global Experience modifiers to advanced Character Sheet construction; model Notorious as an ownership-active feature outside Domain Effects; and model Specter of The Dark and Magic Immunity as correctable current-character immunity declarations with distinct activation and clearing rules.
- Keep targets, positions, summoned entities, ally state, adversary state, GM Fear, conditions, narrative permissions, contextual advantage, temporary one-action bonuses, and inferred roll outcomes in the complete official text.
- Mark `codex`, `grace`, and `midnight` audited only after exact manifest equality, focused regression coverage, regenerated card definitions, and responsive UI verification.
- Replace the corresponding README backlog item with `DONE(cards-feature-curation-domains-codex-grace-midnight)` after the complete increment passes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `domain-card-features`: Specify exact Codex, Grace, and Midnight curation, including Grimoires, dynamic token-funded Damage Rolls, permanent-Vault deferrals, unbounded-by-rule trackers, ownership-active features, and persistent immunity declarations.
- `character-card-feature-runtime`: Extend generic runtime contracts for resource-aware numeric bounds, correctable nonnegative trackers without fabricated game-rule caps, token-spend Damage Rolls, ownership projection, and typed immunity declarations that a future damage workflow can enforce.
- `character-card-sheet-ui`: Present the three audited domains through accessible shared controls without simulating targets, conditions, allies, adversaries, GM Fear, or narrative outcomes.

## Impact

- Affects the three domain curation manifests, shared card schemas and validation, card runtime/state persistence, generic Character Sheet controls, generated Domain Card definitions, and related catalog/runtime/UI tests.
- Reuses the existing Spellcast selection, attack-profile, resource, usage, lifecycle, `vaultPermanent`, correctable mode, Loadout placement, dynamic dice-expression, and Touched-card contracts.
- Introduces no new external dependency, no data migration outside validated card-state evolution, and no adversary or cross-character model.

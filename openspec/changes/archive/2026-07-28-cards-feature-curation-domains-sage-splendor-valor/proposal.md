## Why

Sage, Splendor, and Valor still rely on incomplete legacy fallback coverage, so most of their 63 canonical Domain Card features have no explicit decision about which player-owned mechanics belong on the Character Sheet and which consequences remain at the table. Curating the final three domains completes the nine-domain audit while reusing the shared tabletop-aid foundation established by the previous domain increments.

## What Changes

- Give all 21 Sage, 21 Splendor, and 21 Valor features exact SRD-backed manifest entries with deliberate `structured`, `partial`, or intentional `manual` coverage and a rationale for every manual entry.
- Reuse shared Spellcast, Feature, and Damage Rolls; resource actions; correctable tokens, usages, toggles, modes, and step dice; lifecycle transitions; and placement-aware modifiers instead of adding card-name runtime branches.
- Add reusable support for counting owned Domain Cards across Loadout and Vault, automatically conditioning effects on having no Armor equipped, and detecting when a player resource is at capacity.
- Represent damage expressions exactly as written by the SRD, including Proficiency-scaled dice such as Corrosive Projectile's `Pd6+4` and fixed expressions such as Tempest's three non-Proficiency Damage Rolls.
- Add a Damage-Roll-only Proficiency modifier for Voice of Reason without changing global Proficiency or affecting Feature Rolls and other Proficiency-derived values.
- Keep roll success, target selection, ally and adversary state, external damage and conditions, movement, position, summoned entities, contextual advantage, and narrative endings under explicit player and GM control.
- Mark `sage`, `splendor`, and `valor` audited only after exact manifest equality, focused regression coverage, regenerated definitions, and responsive UI verification.
- Replace the corresponding README backlog item with `DONE(cards-feature-curation-domains-sage-splendor-valor)` after the complete increment passes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `domain-card-features`: Specify exact Sage, Splendor, and Valor curation, including owned-domain token initialization, Proficiency-scaled and fixed Damage Rolls, correctable transformation and reminder toggles, automatic unarmored benefits, resource-capacity effects, and manual result boundaries.
- `character-card-feature-runtime`: Extend generic numeric references, conditions, and scoped modifiers for owned Domain Card counts, unequipped Armor, full player resources, and Damage-Roll-only Proficiency while preserving atomic correction and lifecycle behavior.
- `character-card-sheet-ui`: Present the three audited domains through accessible shared controls without resolving success, targets, allies, adversaries, external damage, conditions, movement, or narrative outcomes.

## Impact

- Affects the Sage, Splendor, and Valor curation manifests; shared card schemas, validation, runtime, and generated definitions; Character Sheet card controls; and catalog/runtime/persistence/UI tests.
- Reuses existing resource, usage, token, step-die, toggle, mode, lifecycle, sourced-roll, Damage Roll, attack-profile, and Loadout/Vault contracts.
- Introduces no external dependency, no adversary or cross-character model, and no character-record migration beyond validated declarative card-state evolution.

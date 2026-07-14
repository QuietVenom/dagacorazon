## Why

The 36 features on the 18 generated Ancestry Cards and the nine features on the nine Community Cards still use unreviewed `manual` defaults, so the Character Sheet neither projects their deterministic player statistics nor offers reliable, correctable tracking for their costs, uses, modes, and tokens. Curating both families now completes the next SRD-backed catalog increment while preserving the Character Sheet as a tabletop aid rather than turning it into an authority over narrative or contextual rules.

## What Changes

- Audit every Ancestry and Community feature directly against the English Daggerheart SRD 1.0 and require an explicit `structured`, `partial`, or intentional `manual` decision with a rationale where applicable.
- Project only deterministic player-owned Ancestry values the sheet can resolve authoritatively, such as thresholds, resource capacities, Evasion, resistance modes, and declared attack profiles.
- Add explicit, atomic controls for player-owned Hope and Stress costs while leaving movement, positioning, targets, allies, adversaries, conditions, damage consequences, and narrative permissions in the official rules text.
- Track limited uses, modes, and tokens as bounded, player-correctable card state. Rest and session controls refresh or clear declared state, but roll results never add tokens, consume uses, or activate features automatically.
- Support Goblin Danger Sense as a once-per-rest editable use plus confirmed Stress cost; Seaborne Know the Tide as a manually adjusted Level-bounded token tracker with session-end cleanup; Wanderborne Nomadic Pack as a once-per-session editable use plus confirmed Hope cost; and Orderborne Dedicated as a once-per-rest editable use without a feature-specific dice workflow.
- Keep contextual advantage, special dice, rerolls, extra damage, external outcomes, and purely narrative permissions readable but player-managed whenever existing generic controls already cover the physical tabletop action.
- Update the catalog documentation and add generator, runtime, persistence, UI, and regression coverage for the curated families.

## Capabilities

### New Capabilities

- `ancestry-card-features`: Defines the complete SRD-backed curation, owned-state behavior, and intentional manual boundary for all 36 features on the 18 Ancestry Cards.
- `community-card-features`: Defines the complete SRD-backed curation, editable trackers, lifecycle behavior, and intentional manual boundary for all nine Community Card features.

### Modified Capabilities

- None. Existing card runtime, persistence, and Character Sheet contracts already support the required bounded states, lifecycle events, confirmed resource operations, deterministic modifiers, and player correction paths.

## Impact

- Card generation and validation in `scripts/generate-card-catalog.mjs` and the generated Ancestry and Community definition documents.
- Card runtime resolution and tests for deterministic Ancestry projections, confirmed costs, bounded uses/tokens, and rest/session lifecycle behavior.
- Character Sheet card controls and persistence tests for editable active-card state, reload round-trips, and explicit session/rest management.
- `resources/cards/README.md`, which will mark both curation TODOs complete and identify Domain Card curation as the next catalog increment.
- No record-version bump, external service, or web-derived rules source is required; canonical rules remain sourced from `content/daggerheart-srd/v1.0/core-materials/ancestries.md` and `content/daggerheart-srd/v1.0/core-materials/communities.md`.

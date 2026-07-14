## Context

The archived `level-up-guided-steps` change improved interaction but retained several incorrect progression assumptions. The review reproduced source-Tier Trait marks rejecting a legal Level 5 reset and accepting two increases to the same Traits at Level 5, Experience upgrades targeting future Levels, and Guardian/Seraph reaching 13 HP. Code inspection found normal Domain selectors excluding Multiclass and no acquisition slots for School of Knowledge grants. The 77 focused existing tests passed, exposing coverage gaps.

Canonical sources are `content/daggerheart-srd/v1.0/index.md`, its leveling-multiclassing and combat-and-attacking chapters, and the nine class documents. The official September 9, 2025 SRD confirms the 12 HP/Stress limits. Published class sheets are needed for checkbox counts absent from SRD prose; verify those rather than treating the existing catalog as evidence. Preserve the project's boundary between player-owned deterministic progression and contextual tabletop mechanics.

## Goals / Non-Goals

**Goals:** One acquisition-context rule resolver used by UI, commands, assessment, and projection; correct Trait windows, historical eligibility, feature grants, bounded capacities, correction and persistence; explicit coverage of all nine core classes and their two subclasses.

**Non-Goals:** Rebuild the visual layout, implement every class feature, automate contextual rolls or external targets, introduce expansion classes, or change the five-card default Loadout/Recall rules. This work does not add a new combat-time card-hand system. Free correction of existing choices remains distinct from any future domain-exchange workflow.

## Decisions

### Acquisition context is shared and chronological

Build a pure derived context for an exact creation/Level choice. It resolves primary domains, valid Multiclass access acquired no later than that Level, Experiences acquired by that Level, source-Tier checkbox counts, current Trait mark window, and existing Subclass branch order. The same resolver returns eligible choices and reason codes to selectors and command validation. Do not duplicate filters in normal, additional, and feature-granted Domain selectors. An unconfirmed preview does not consume slots. Same-Level Tier Experiences are available before Advancements; same-Level valid Multiclass grants apply to the subsequent normal Domain choice. A grant acquired by a Subclass choice uses context including that valid source choice.

Alternative rejected: UI-only filters. They leave imports, stale commands, and assessment inconsistent. Correcting an earlier choice re-assesses later choices without silently rewriting them or preventing navigation.

### Distinguish Trait windows from checkbox ownership

Keep `sourceTier` for finite option marks and exclusions. Derive Trait windows from acquisition Levels: 2–4, 5–7, and 8–10. At Levels 5 and 8 start a fresh Trait-mark set without refunding source-Tier option marks. All Trait selections in one window share marks even when consuming different source Tiers. Correct the existing spec wording that explicitly binds Trait marks to source Tier. Experience increases do not create Trait-style marks; eligibility comes from acquisition chronology and option checkbox limits.

### Feature grants have explicit source provenance

Represent a Domain grant declaratively on the canonical feature definition, initially only Prepared, Accomplished, and Brilliant. Use a source-instance/feature/grant-index key and a nullable selected card-instance reference. The stored grant also restates the source card's definition ID: a re-selected Foundation gets a new instance ID, and the definition is what lets a parked choice return to the same source. Derive scope and acquisition Level from the source Foundation or upgrade's canonical ownership; do not persist duplicated derived Level, completion, limit, or totals. A Foundation obtained through Multiclass grants Prepared at that Multiclass Level, not at creation.

Store grant selections in a versioned canonical collection and preserve corresponding dormant choices with their source. Reuse domain materialization, duplicate-ownership protection, atomic placement, capacity resolution, and cleanup rather than creating a second ownership path. Clearing a grant clears only its choice. Removing or invalidating its source excludes the grant from active requirements/effects and preserves recoverable player intent without leaving active orphan cards. Reactivating the same source restores its previous selection if still valid; otherwise expose it for correction. Reconfirming a choice preserves the card's identity and mutable state.

Alternative rejected: charge the existing additional-card Advancement or enlarge the two initial card slots. Both lose the granting feature and charge the wrong budget. A new generic rule engine is unnecessary; add a bounded grant primitive to current ownership semantics.

### Capacity is bounded at shared resolution and choice validation

Resolve HP and Stress to at most 12 after deterministic modifiers so Builder, Sheet, and resource operations agree. Keep the underlying selections rather than persisting capped totals. Reject a new HP/Stress Advancement if it cannot increase the resolved capacity, preserving the prior record. Resolve assessment in stable ledger order so earlier valid choices are not invalidated merely because a later choice reaches the cap; excess existing selections remain visible and correctable, with no silent deletion. For later class/equipment/card corrections, clamp current resource marks atomically to resolved bounds using existing infrastructure. Check whether any sourced explicit exception exists before applying an exception; do not infer one from a generic bonus.

Alternative rejected: cap only a rendered number, which leaves commands and resource mutations inconsistent.

### UI keeps choices local and counts honest

Show grant choices beneath the source Foundation/upgrade, with feature name, pending/complete/invalid state, and Select/Deselect or correction controls. Include them in creation or the acquiring Level's requirement leaves independently of two Advancement points and the normal Domain slot. Keep the existing compact contextual layout, keyboard controls, and phone accessibility. Reuse placement selection including an atomic outgoing card when Loadout is full; respect placement exceptions already supported by runtime. Localize labels/reasons through existing English/Spanish/Brazilian Portuguese resources and glossary.

### Verification is rules-led

Maintain `rules-matrix.md` with source citations, reproduction cases, and expected results. Cover every class at Levels 1, 2, 4, 5, 7, 8, and 10, both Subclass branches, ordinary and lower-source-Tier selections, and valid Multiclass acquisition. Use shared parameterized tests for common rules, targeted tests for exceptions, and UI tests for selector/command parity. Keep intentionally manual features manual. Do not call a whole class verified merely because a shared form renders.

## Risks / Trade-offs

- Existing saves can become rules-invalid → preserve choices, derive invalid reasons, allow corrections, and exclude invalid numeric effects; do not reject structurally valid records outright.
- New grant ownership can leak or duplicate cards → extend reference scanning, validation, dormant storage, Class resets, and idempotent confirmation together.
- Acquiring a source later can expose historical ambiguity → use its ledger provenance; never guess grants from unrelated owned cards.
- HP caps intersect passive card modifiers → test final resolution and atomic resource corrections, not only base stats.
- Ranger acquired through Multiclass has potentially ambiguous retrospective training/Experience entitlement → document this in the rules matrix and seek official clarification/project adjudication before changing that policy; do not assert a newly invented interpretation as SRD.

## Migration Plan

1. Add failing rules-based regressions and confirm source matrix before implementation.
2. Version the record from the actual current schema, with deterministic initialization of grant-reference storage and dormant equivalents. Existing owned cards, IDs, authored text, marks, and ledger references remain intact; missing grants become pending.
3. Ship shared rules, commands, assessment/projection, grant UI, and migration together. Reload/import/export and lower/restore-Level tests gate completion.
4. Preserve a pre-migration export for manual rollback; older application versions must reject unknown schema versions rather than drop new grant data. No lossy automatic downgrade.

## Open Questions

No user decision blocks the five confirmed fixes. Resolve the Ranger Multiclass acquisition ambiguity and verify class-sheet checkbox counts during the source-audit task; a discrepancy requiring a new rule adjudication must be documented before implementation rather than silently expanding this scope.

## Context

The catalog contains 279 official cards and 353 features, but only a small curated subset has executable mechanics. The nine Class Cards are always active and contain 24 features that exercise the main reusable behaviors needed by later card families: costs, stored dice, step dice, modes, temporary modifiers, rerolls, selected values, lifecycle resets, and external-target outcomes.

The current contracts already distinguish official definitions from mutable card instances, derive passive modifiers from active cards, execute Touched actions atomically, persist declared card state, and implement basic Loadout/Vault movement. However, lifecycle processing only resets usage, the sheet exposes only toggle and usage controls, and the floating dice roller is not connected to card action contexts. The implementation must keep English IDs and mechanics canonical, avoid deriving mechanics from localized rules text, and remain mobile-first.

## Goals / Non-Goals

**Goals:**

- Curate and test all 24 official Class Card features.
- Add the smallest reusable runtime vocabulary required by those features.
- Reuse actual dice roller results for card actions and preserve result provenance.
- Apply deterministic player-owned effects automatically and atomically.
- Expose partial external consequences honestly without adding external entity models.
- Support required card state and session, scene, rest, and next-event lifecycle transitions.
- Preserve canonical persistence and existing Touched behavior.

**Non-Goals:**

- Curating Subclass, Ancestry, Community, or Domain Card families.
- Implementing Beastform definitions, Ranger Companion sheets, class tables, or Mixed Ancestry.
- Modeling adversary, ally, party, range, line-of-sight, or scene entities.
- Parsing official rules text or localized copy into mechanics.
- Redesigning unrelated character-sheet, equipment, journal, or inventory areas.
- Creating a generic event bus, rules scripting language, or homebrew editor.

## Decisions

### Use curated definitions as the only mechanics source

Each Class feature will receive an explicit automation classification, declared state, and typed mechanics in the existing catalog generation pipeline. Runtime behavior will never be inferred from rules prose. This is more deliberate than a rules parser, but it is testable, translation-safe, and consistent with the existing Touched implementation.

### Extend the typed runtime incrementally

The mechanic contract will gain only operations exercised by Class features: mutate or spend declared state, roll and store dice, advance or clear a step die, select an exclusive mode or value, request or transform a roll, create a temporary sourced modifier, and emit a typed external instruction. Existing resource, modifier, card movement, usage, and trigger primitives will be reused.

A generic expression engine or arbitrary property-path mutation was rejected because it would increase validation and migration complexity before the complete card corpus is curated.

### Keep execution as one atomic command

The runtime will validate card activation, trigger timing, resources, usage, selections, roll ownership, and state capacity before applying any mutation. A successful command returns the updated character/card state plus zero or more typed results. Failure returns no partial mutations. This preserves the transaction boundary established for Touched actions.

### Bridge the dice roller through typed requests and immutable results

A card action may produce a `rollRequest` describing roll kind, dice, trait, difficulty, and source feature. The dice UI resolves that request and records an immutable `rollResult` with a unique ID and source metadata. A later card command references that result ID and the runtime validates its kind, owner, timing, and required outcome before using or transforming it.

This avoids duplicating dice values in card forms and avoids coupling the card runtime to a React component. A global event bus was rejected in favor of explicit data passed through the Character Sheet state boundary.

### Treat external consequences as typed partial results

Effects on allies, adversaries, visibility, positioning, or GM-owned rolls return a structured instruction containing source, target kind, operation, and resolved value when available. The UI presents it for player confirmation and does not persist an external entity mutation. This permits costs and player-owned state to remain automatic without inventing incomplete combat state.

### Model durations with explicit lifecycle keys

Temporary state and modifiers declare an expiration such as `nextSuccessfulIncomingAttack`, `nextRest`, `sceneEnd`, `sessionEnd`, `shortRestComplete`, or `longRestComplete`. Existing lifecycle entry points will clear or reset matching state. Event-dependent transitions receive typed context and remain no-ops when it does not match.

Only lifecycle keys required by the Class Cards are introduced. Broad scheduling or arbitrary predicates are out of scope.

### Derive modifiers with source provenance

Every automated modifier returned to the sheet includes card definition ID, feature ID, label key, value, and duration or condition. Derived values remain unpersisted. This allows Evasion, attack, damage, and other affected values to explain their composition and prevents official definitions from being copied into saves.

### Classify at feature level and degrade safely

Each of the 24 features is explicitly `structured`, `partial`, or `manual`. A feature is `structured` only when all normative effects are resolved from player-owned state and validated roll context. Features combining automated costs with external or contextual effects are `partial`; purely narrative effects remain `manual`. Partial/manual features retain official rules text and never present an external instruction as already applied.

## Risks / Trade-offs

- [Class features reveal primitives later cards need to generalize differently] → Keep discriminated unions narrow, add contract tests, and extend them only when another curated family demonstrates a concrete requirement.
- [Roll results become stale or are reused incorrectly] → Give results unique IDs, validate character/source/timing, and record whether a consumable transformation has already been used.
- [Partial automation can confuse players] → Separate automatic mutations from external instructions and label automation coverage next to every feature.
- [Lifecycle transitions may clear unrelated state] → Address state by card instance and state key, and test every supported lifecycle event independently.
- [Class curation grows into auxiliary systems] → Keep Druid Beastform partial and defer Beastform statistics; do not add ally/adversary records.
- [New controls overcrowd mobile cards] → Render controls only for declared state and place advanced controls in collapsible feature sections with accessible labels.

## Migration Plan

1. Extend types and validation with backward-compatible optional mechanic and result variants.
2. Implement runtime operations and lifecycle handling without changing existing persisted record versions unless serialization shape changes.
3. Add the typed roll bridge and generic state controls behind the existing Character Sheet state boundary.
4. Add curated Class feature overrides and regenerate the catalog.
5. Run catalog, runtime, persistence, UI, Touched regression, lint, TypeScript, and build checks.

Existing saves continue to hydrate because new Class state is initialized from definitions when absent and only mutable values are persisted. Rollback consists of reverting the change; no official content is duplicated and no external data migration is expected.

## Open Questions

None blocking. Beastform statistics, ally-held Rally/Prayer dice, and adversary state remain explicitly partial until their own scoped changes are proposed.

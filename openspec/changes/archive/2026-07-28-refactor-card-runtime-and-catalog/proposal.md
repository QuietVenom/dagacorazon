## Why

The card engine now concentrates runtime execution, validation, catalog parsing,
curation, generation, and broad regression coverage in a small number of files
whose largest functions and public surfaces are difficult to change safely.
This refactor is needed before Character Creation and final Character Sheet
gameplay mechanics add more consumers to those boundaries.

## What Changes

- Replace the monolithic card runtime implementation with cohesive internal
  modules for collection/placement, state mutation, numeric evaluation,
  derived effects, action execution, Beastforms, and lifecycle processing while
  preserving the current `lib/card-runtime.ts` public façade.
- Split card validation by expressions, conditions, state, mechanics, actions,
  feature reachability, and whole-catalog orchestration while preserving the
  current validation entry points and rejection behavior.
- Separate the catalog generator's declarative DSL and family curation from SRD
  parsing, audit enforcement, catalog assembly, serialization, and check/write
  orchestration.
- Reorganize runtime and catalog regression tests by capability without
  weakening behavioral, generated-output, or curated-manifest coverage.
- Add durable architecture and generation contracts so future card work extends
  focused modules rather than rebuilding a monolith.
- Preserve all generated definitions, public TypeScript contracts, card IDs,
  state keys, persisted data, runtime results, validation outcomes, and
  tabletop-automation boundaries.

## Capabilities

### New Capabilities

- `card-runtime-architecture`: Defines the stable runtime/validation façade,
  cohesive internal module boundaries, dependency direction, and compatibility
  requirements for behavior-preserving card-engine refactors.
- `card-catalog-generation`: Defines deterministic SRD parsing, curated override
  composition, audit enforcement, generated-output parity, and check/write
  behavior for the offline card catalog.

### Modified Capabilities

None. Existing card gameplay, persistence, curation, and Character Sheet
requirements remain behaviorally unchanged.

## Impact

- Primary code: `lib/card-runtime.ts`, `lib/card-validation.ts`,
  `lib/card-types.ts`, `scripts/generate-card-catalog.mjs`, supporting card
  runtime/generator modules, and their direct imports.
- Tests: `lib/card-runtime.test.ts`, `lib/card-catalog.test.ts`, and focused
  regression files created from those suites.
- Generated resources under `resources/cards/definitions/` are verification
  outputs and must remain byte-for-byte unchanged unless formatting is proven
  semantically irrelevant and explicitly approved.
- No new runtime dependency, persistence migration, card schema version,
  gameplay mechanic, UI behavior, or external service is introduced.

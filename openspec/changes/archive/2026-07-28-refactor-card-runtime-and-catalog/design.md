## Context

The card implementation has grown through Class, subclass, Ancestry, Community,
Beastform, and all nine Domain curation increments. The behavior is well covered
and the current public contracts are already consumed by the Character Sheet,
dice bridge, persistence, Ranger Companion, Beastforms, and tests, but the
implementation is concentrated in a few files:

- `lib/card-runtime.ts`: 2,709 lines, more than 60 exports, a 414-line action
  executor, and a 241-line state mutator.
- `lib/card-validation.ts`: 1,285 lines, including a 769-line feature validator.
- `scripts/generate-card-catalog.mjs`: 2,151 lines combining the curation DSL,
  family overrides, SRD parsers, audits, orchestration, and file output.
- `lib/card-runtime.test.ts` and `lib/card-catalog.test.ts`: 2,773 combined
  lines spanning unrelated behavioral areas.

The next product phases—Character Creation and final Character Sheet gameplay
mechanics—will add consumers and card behaviors. The engine therefore needs
clear extension points now, but the refactor cannot change current gameplay,
generated definitions, persistence, validation results, or source provenance.

## Goals / Non-Goals

**Goals:**

- Preserve the current runtime, validation, and type import paths as stable
  compatibility facades.
- Establish cohesive, acyclic internal modules with one authoritative
  implementation per rule.
- Keep action execution atomic while making step families independently
  readable and testable.
- Separate generator configuration, parsing, auditing, assembly, and output.
- Preserve byte-identical generated resources and deterministic validation
  issue ordering.
- Split broad test files by public capability and add targeted pure-module tests
  where extraction creates a meaningful seam.

**Non-Goals:**

- Adding or revising a card mechanic, catalog schema, state kind, action step,
  gameplay rule, automation boundary, or UI.
- Renaming public exports or making consumers import internal modules.
- Rewriting the engine around classes, dependency injection, plugins, or a
  generic rules framework.
- Changing card IDs, feature IDs, state keys, schema versions, generated JSON,
  persistence records, or migrations.
- Refactoring Character Sheet components, Canvas, Workshop, Resources, or the
  global dice boundary in this change.
- Splitting declarative Domain manifests merely to reduce their line counts.

## Decisions

### 1. Keep public files as facades during and after extraction

`lib/card-runtime.ts`, `lib/card-validation.ts`, and `lib/card-types.ts` remain
the supported imports. They will define or re-export the existing public
contracts from focused internal modules. Consumers continue importing the
facades; internal modules never import a facade to reach a sibling.

This permits incremental extraction, minimizes diff size in consumers, and
provides a stable rollback point.

**Alternative considered:** update every consumer to import deep modules.
Rejected because it leaks internal organization into UI and persistence code,
creates unnecessary churn, and makes future reorganizations breaking.

### 2. Use explicit functional modules with one-way dependencies

The intended runtime boundaries are:

```text
card-types facade
  └─ card-types/* contracts

card-runtime facade
  ├─ contracts/errors
  ├─ collection-placement
  ├─ state-and-bounds
  ├─ expressions-and-conditions
  ├─ derived-effects
  ├─ beastforms
  ├─ action-execution
  └─ lifecycle

card-validation facade
  ├─ validation-primitives
  ├─ expressions-and-dice
  ├─ conditions
  ├─ states-mechanics-actions
  └─ catalog-orchestration
```

Foundational contracts have no runtime dependency. Validation depends on card
types but not action execution. Runtime orchestration depends on focused domain
modules, and focused modules may depend on shared contracts and lower-level
pure helpers but not on orchestration or public facades.

Exact filenames may adapt during implementation when imports reveal a more
cohesive grouping, but the responsibilities and acyclic direction are fixed.

**Alternative considered:** introduce engine classes, interfaces, factories, or
a dependency-injection container. Rejected as unnecessary ceremony for pure
deterministic domain functions.

### 3. Extract types from leaves upward while preserving the type facade

Types will be grouped by dependency level: numeric/dice expressions and
conditions first, then state and mechanics, then actions/catalog documents.
`lib/card-types.ts` re-exports the current names. Type extraction precedes
runtime extraction so TypeScript exposes accidental cycles early.

No type is redesigned only to fit a preferred file layout. A type moves when it
has a clear owner; otherwise it remains in the facade.

### 4. Preserve one transactional action orchestrator

`executeCardAction` remains the public atomic boundary. Its validation,
selection, resource, state, roll, transformation, movement, and external
instruction work will be delegated to explicit pure helpers by step family.
The orchestrator continues accumulating candidate character/card/results in
local immutable values and returns only after every step succeeds.

There will be no open-ended handler plugin registry. A small explicit
dispatcher or direct exhaustive branch over the existing mechanic union is
preferred because the variants are compile-time known and must remain
exhaustive.

**Alternative considered:** one command class per mechanic. Rejected because it
adds indirection without a current need for runtime-loaded behaviors.

### 5. Share evaluation and mutation services instead of compatibility copies

State controls, actions, lifecycle events, roll previews, and derived effects
must call the same state-bound, resource, numeric-expression, condition, usage,
and provenance helpers. During extraction, the old implementation is moved,
not copied. Temporary wrappers may delegate for migration but may not contain a
second rule implementation when the change completes.

Static dependency checks and focused regression tests will protect this
direction.

### 6. Preserve validation issue ordering

Validation will use a small explicit context containing the current path,
declared IDs, and issue sink. Focused validators append issues in the same
catalog/feature/mechanic/action traversal order as today. Public
`validateCardCatalog` and `assertValidCardCatalog` remain the only supported
whole-catalog entrypoints.

The baseline invalid fixtures will assert full ordered `{path, message}` arrays,
not merely the issue count.

**Alternative considered:** return unordered issue sets from parallel
validators. Rejected because deterministic diagnostics are more useful and
changing order would create needless compatibility noise.

### 7. Make the generator a staged offline pipeline

`scripts/generate-card-catalog.mjs` remains the command entrypoint but becomes
thin orchestration over repository-local modules:

```text
SRD readers/parsers
        ↓
canonical groups
        ↓
reviewed curation overrides and policies
        ↓
family/subclass/domain/Beastform audits
        ↓
assembled documents
        ↓
one serializer
        ↓
check or write output adapter
```

The existing Domain curation manifests remain declarative inputs. Ancestry,
Community, Class, subclass, and Beastform reviewed configuration moves out of
the entrypoint into family-focused curation modules. Parsers accept source text
or an injected repository reader so they can be tested without writing output.

The serializer remains `JSON.stringify(value, null, 2)` plus one trailing
newline. Check and generate modes use the same assembled documents and
serializer.

**Alternative considered:** keep one file and only extract the existing Domain
manifests. Rejected because parsing, non-Domain curation, auditing, and I/O would
remain coupled in the 2,000-line entrypoint.

### 8. Use byte parity and public-behavior tests as migration gates

Before moving implementation, record the current generated file hashes and run
the complete test suite. Each extraction phase must leave focused tests,
`cards:check`, TypeScript, and `git diff --check` green. Final verification also
runs lint and the production build.

Large test files will be split by capability—collection/placement, state,
expressions/derived effects, actions/rolls, Beastforms/lifecycle, validation,
parsing, audits, and output—while assertions continue exercising public
facades. Internal tests are added only for pure seams that are otherwise
awkward to diagnose through the facade.

**Alternative considered:** rewrite tests to mirror the new files before moving
code. Rejected because simultaneous assertion and implementation rewrites make
regressions harder to distinguish.

## Risks / Trade-offs

- **[Risk] Extraction introduces circular imports through facade re-exports.**
  → Move leaf contracts first, prohibit internal imports from public facades,
  and add a static dependency-cycle check for the card-engine directories.
- **[Risk] Action atomicity changes when step handlers move.**
  → Keep one orchestrator, preserve immutable candidate results, and run
  failure-after-earlier-step regressions for every step family.
- **[Risk] Validation diagnostics retain failures but change order or paths.**
  → Capture ordered issue baselines and preserve traversal order explicitly.
- **[Risk] Generator module boundaries reorder objects or files.**
  → Use one serializer, stable sequential assembly, before/after hashes, and
  byte-for-byte catalog checks.
- **[Risk] A broad refactor becomes a rewrite.**
  → Execute in small green phases, move existing logic before simplifying it,
  and reject behavior changes or new abstractions from this change.
- **[Risk] Facades conceal duplicate implementations after migration.**
  → Finish with an import/dead-code audit and require each rule family to have
  one production implementation.
- **[Trade-off] Public facades retain many exports.**
  → This is intentional compatibility. Redesigning their consumer-facing API
  can be evaluated only after Character Creation and gameplay-sheet consumers
  are complete.

## Migration Plan

1. Capture baseline tests, generated file hashes, public export names, validation
   issues, and the card-engine import graph.
2. Extract type contracts from leaf to dependent modules; keep
   `lib/card-types.ts` as the re-export facade and typecheck after every move.
3. Extract validation primitives, expressions/dice, conditions, feature
   sections, and catalog orchestration; preserve ordered diagnostics and public
   facade functions.
4. Extract runtime contracts/errors, collection and placement, state/bounds,
   expressions/conditions, and derived effects behind `lib/card-runtime.ts`.
5. Extract Beastform, action-execution, and lifecycle modules while preserving
   the single atomic public orchestrator and shared helpers.
6. Split generator DSL/configuration, parsers, audits, assembly, serialization,
   and check/write adapters; keep the current script and package commands as
   entrypoints.
7. Split tests by capability without changing behavior assertions, then add
   cycle, byte-parity, check-mode read-only, and ordered-validation regressions.
8. Run the complete verification gate and audit the final diff for duplicated
   rules, deep internal imports from consumers, generated changes, new
   dependencies, schema changes, and unrelated refactors.

Each phase is independently revertible because consumers continue using the
facades. If a phase cannot preserve parity, revert that extraction without
rolling back already verified earlier phases.

## Open Questions

No blocking product decision remains. Exact internal filenames may change
during extraction to avoid cycles, but they must preserve the responsibility
and dependency boundaries defined above.

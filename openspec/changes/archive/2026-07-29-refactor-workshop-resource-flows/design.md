## Context

The Workshop and Resources flows are local-first browser experiences that
connect content creation, official-resource discovery, saved Brew management,
portable JSON files, full backups, Canvas snapshots, image export, and
localStorage-backed hooks.

Four modules currently concentrate most of these responsibilities:

| Module | Approximate size | Concentrated responsibilities |
| --- | ---: | --- |
| `components/brew-creator.tsx` | 1,518 lines | Draft state, schema-driven fields, specialized editors, saved and official resource selection, preview, persistence, JSON export, image export, and Canvas handoff |
| `components/resource-hub.tsx` | 495 lines | File drop, detection, individual imports, templates, Canvas imports, backups, library management, and user feedback |
| `lib/resource-transfer.ts` | 519 lines | Portable contracts, sanitization, compatibility parsing, templates, Canvas extraction, backups, and format detection |
| `lib/resource-transfer.test.ts` | 537 lines | Characterization of several independent transfer concerns in one suite |

The current behavior is valuable and already connects several parts of the
application. The refactor therefore has a compatibility-first boundary:

- `components/brew-creator.tsx`, `components/resource-hub.tsx`, and
  `lib/resource-transfer.ts` remain stable public entry points.
- The per-resource format remains `dagacorazon-brew` version 3.
- Legacy version 1 wrappers, version 2 resources, and unversioned Colossus
  resources remain accepted.
- Full backups remain `dagacorazon-backup` version 1.
- Canvas files remain `dagacorazon-lienzo` version 1.
- Existing localStorage schemas, route paths, content schemas, Canvas
  snapshots, public imports, and dependencies remain unchanged.
- The Workshop and Resource Hub remain Client Components because they own
  browser files, localStorage-backed hooks, and interactive state. Their route
  boundaries remain Server Components and pass serializable configuration.

The workflows also intentionally use different identity semantics:

- Loading an existing saved Brew retains its ID and subsequent saves update it.
- Starting from an official resource or importing a portable resource into the
  creator starts a new draft without the source ID.
- Importing an individual Brew through the Resource Hub creates a copy and
  applies a case-insensitive name suffix when needed.
- Extracting resources embedded in a Canvas adds only resources whose type and
  name are not already present; it does not rename duplicates.
- Restoring a backup replaces Brews that share an ID, while imported Canvas
  sessions are created through the existing Canvas copy behavior.

These rules must remain explicit during decomposition instead of becoming
incidental consequences of React state or storage-hook implementation.

## Goals / Non-Goals

### Goals

- Establish one typed owner for the complete editable Workshop draft and its
  derived payload.
- Separate generic schema fields from the specialized Traits, Equipment
  Effects, Colossus Segments, and tracker editors.
- Separate saved-resource selection, official-resource selection, preview, and
  creator actions into focused components with narrow interfaces.
- Split resource-transfer responsibilities into cohesive modules behind the
  existing facade.
- Give the Resource Hub explicit import, library, Canvas, backup, and template
  workflow boundaries.
- Preserve every supported file format, version, validation error, identity
  rule, and storage contract.
- Consolidate concrete duplication in pure facet filtering and browser
  downloads without creating a generic form or workflow framework.
- Improve keyboard access, mobile layout, busy-state ownership, and visible
  success or failure feedback.
- Add behavior-focused regression coverage before removing monolithic
  implementations.
- Load the image-export dependency only when the user requests an image.

### Non-Goals

- Changing resource schemas, portable versions, localStorage versions, routes,
  public APIs, or user-facing creation features.
- Making full-backup restoration transactional across all local stores.
- Adding cloud sync, authentication, server persistence, deletion
  confirmation, or collaborative editing.
- Refactoring the creator catalog in `lib/creators.ts` beyond the minimum
  import-shape changes required to preserve the client boundary.
- Replacing specialized editors with a universal declarative form engine.
- Changing Canvas content, snapshots, image resolution, or missing-image
  semantics.
- Lazy-loading the primary Workshop editor or Resource Hub merely to reduce
  source-file size.
- Treating a file split by itself as a client-bundle optimization.

## Decisions

### 1. Preserve stable facades and move implementation behind feature folders

The existing public modules remain import-compatible:

- `components/brew-creator.tsx` composes focused modules under a Workshop
  feature folder.
- `components/resource-hub.tsx` composes focused modules under a Resources
  feature folder.
- `lib/resource-transfer.ts` re-exports the existing portable types, constants,
  parsers, serializers, templates, backup helpers, Canvas helpers, detection
  helpers, and errors.

Internal modules SHALL import one another directly rather than importing back
through the public facade. This prevents circular dependencies while allowing
routes and existing tests to migrate incrementally.

### 2. Use one Workshop draft controller as the editable-state boundary

A typed Workshop draft controller will own:

- the complete resource data;
- the selected content language;
- saved-resource identity;
- validation and derived payloads;
- reset, load, import, edit, save, export, image-export, and Canvas handoff
  transitions;
- transient action status that belongs to the creator as a whole.

Pure functions will translate among an empty resource, an official resource, a
portable resource, a saved Brew, and the canonical draft. React components will
receive values and typed callbacks; they will not independently persist
overlapping fragments of the resource.

Loading a saved Brew and starting a draft from another source will use distinct
controller commands so that ID retention cannot be inferred from object shape.

The draft must preserve values that are temporarily hidden by category or
language-dependent UI. A conditional field disappearing from the view does not
erase its value unless an existing explicit domain rule already does so.

### 3. Keep specialized editors explicit

The creator will retain explicit editors for:

- Traits and their recommendations;
- Equipment Effects and their validation;
- Colossus Segments, adjacency, damage, and segment counts;
- trackers and other type-specific structured values;
- generic declarative fields and damage expressions.

Each editor owns only its presentation and local editing affordances. Canonical
updates flow through the draft controller. Shared low-level controls may be
reused, but no schema-agnostic editor framework will be introduced.

This keeps complex domain invariants visible and avoids coupling unrelated
resource types through one over-generalized abstraction.

### 4. Separate saved and official resource selection

The saved-resource library and official-resource picker are distinct
workflows:

- The saved library loads or deletes locally owned Brews and preserves the
  update-by-ID behavior.
- The official picker filters canonical resources and starts a new draft
  without importing the official identity as a saved Brew identity.

They may share pure facet derivation and filtering utilities where the inputs
and semantics are actually identical. Display filters preserve canonical
English enum values internally and localize only their labels. Content
language remains independent from interface language.

### 5. Give creator actions one explicit orchestration boundary

Save, JSON import/export, image export, and Canvas handoff will be coordinated
by one action boundary that consumes a validated derived draft.

Child editors will not call storage hooks, create object URLs, or mutate Canvas
state. The action boundary will expose typed pending, success, and failure
state, prevent accidental duplicate submissions while an action is running,
and return focus or announce the result accessibly.

The `html-to-image` package will be imported dynamically inside the image
export action. It will not be present in the initial Workshop client graph
solely because the image button exists.

### 6. Model Resource Hub workflows independently

The Resource Hub will use a controller that delegates to focused views for:

- file selection and drag/drop;
- individual-resource import and export;
- saved library operations;
- Canvas import and embedded-resource inspection;
- full backup export and restore;
- empty-template downloads.

The controller owns the active asynchronous operation and its typed result.
Views render accessible status and disable only conflicting actions. One
workflow's parsing or storage logic does not live inside another workflow's
component.

Storage remains owned by `useBrews` and `useCanvas`. The refactor will not add a
second storage layer or claim cross-store transactionality that the current
hooks cannot provide.

### 7. Extract pure import planning from storage mutations

Portable-file parsing and import planning will be pure wherever possible.
Planning resolves:

- detected file kind;
- sanitized resource payloads;
- identity disposition;
- collision behavior;
- Canvas embedded resources;
- missing image references;
- backup payloads and supported versions.

The UI controller then applies the plan through the existing hooks. This makes
the four identity rules independently testable and prevents filename, name, or
ID collisions from being handled ad hoc in components.

Full-backup restore remains a sequence of existing storage operations. If an
operation fails, the user receives explicit failure feedback; this refactor
does not promise rollback of earlier successful operations.

### 8. Split resource transfer by contract while retaining one facade

The resource-transfer implementation will be divided into focused internal
modules, such as:

- contracts and shared sanitization;
- individual Brew codecs and compatibility parsing;
- empty-resource templates;
- Canvas resource inspection and missing-image analysis;
- full-backup serialization and parsing;
- top-level format detection.

The exact filenames may follow the repository's established naming style, but
the responsibility boundaries above are normative.

The facade retains existing export names and error contracts. Compatibility
parsers retain their current accepted inputs and canonical outputs. Detection
uses the focused parsers rather than duplicating validation rules.

### 9. Share browser-file mechanics only where behavior is identical

A small browser-download helper may own object URL creation, click dispatch,
element cleanup, and URL revocation for JSON/template/backup downloads.

It must not decide resource names, formats, identity, or serialization. Those
remain with their owning workflow. File-reading and detection errors remain
typed domain results rather than being reduced to console output or generic
booleans.

### 10. Preserve intentional Client Component boundaries

The Workshop and Resource Hub roots remain Client Components. Focused
interactive descendants may also be Client Components, but pure helpers and
types remain outside the client boundary.

The route continues to select the creator schema on the server and pass only
serializable data. Client modules should use type-only imports where possible
and avoid importing the complete creator catalog at runtime.

The primary editor and Resource Hub will not use `ssr: false` or route-level
dynamic loading as part of this refactor. Image export is the only identified
optional heavy interaction that benefits from deferred loading.

### 11. Characterize behavior before replacing monoliths

Tests will be reorganized around behavior instead of source-file ownership:

- pure transfer tests for each portable contract and legacy input;
- identity-planning tests for load, copy, Canvas extraction, and backup restore;
- draft-transition tests for every supported creator kind;
- component tests for the Workshop and Resource Hub user workflows;
- integration tests with the existing storage hooks and Canvas handoff;
- desktop and mobile browser checks for adversary, equipment, Colossus, and
  Resources flows.

Existing monolithic code will be removed only after the extracted boundary has
equivalent characterization coverage.

## Risks / Trade-offs

- **Portable-format drift:** Moving codecs can accidentally change optional
  keys, error codes, or compatibility behavior. Existing fixtures and
  round-trip assertions will be established before extraction, and the facade
  will remain the contract under test.
- **Identity drift:** Similar-looking imports intentionally behave
  differently. Pure import-planning tests will name and cover all four identity
  paths.
- **Parallel state divergence:** Extracted editors could maintain stale copies
  of the draft. The controller remains the canonical owner, and editors emit
  typed updates rather than persisting whole resources.
- **Client graph growth:** A feature folder can still import too much runtime
  code. Type-only imports, the existing Server route boundary, bundle-aware
  import review, and production builds mitigate this risk.
- **Partial backup restore:** Better error reporting may make the existing
  sequential behavior more visible, but it does not make it atomic. The UI
  will describe completion or failure accurately without claiming rollback.
- **Object URL leaks:** Centralizing downloads creates one cleanup point.
  Unit tests will verify URL revocation even when the click path throws.
- **Over-abstraction:** Shared facets and file helpers are useful only for
  identical behavior. Specialized editors and workflow orchestration remain
  explicit.
- **Large test migration:** Splitting the implementation and test suite at the
  same time can obscure regressions. Characterization tests land first and
  remain passing throughout the migration.

## Migration Plan

1. Record current module sizes, public exports, client boundaries, supported
   formats, storage schemas, identity rules, and representative fixtures.
2. Add missing characterization tests for Workshop and Resource Hub behavior
   before moving implementation.
3. Extract pure resource-transfer contracts and parsers one responsibility at
   a time, preserving facade exports after each move.
4. Introduce pure draft transitions and the Workshop controller, then extract
   selection, editor, preview, and action components incrementally.
5. Introduce pure import planning and the Resource Hub controller, then extract
   its focused workflows incrementally.
6. Consolidate verified duplicate facet and browser-download behavior.
7. Defer `html-to-image` to the image action and verify the production client
   graph.
8. Run focused tests after every extraction, followed by the complete quality
   gates and desktop/mobile browser regression.
9. Record final module sizes and update the refactor roadmap when the change is
   complete.

The stable facades provide the rollback boundary: an extracted module can be
replaced with its previous implementation without changing routes or external
imports.

## Open Questions

None. Cross-store transactional backup restore and broader creator-catalog
changes are explicitly deferred to separate functional changes.

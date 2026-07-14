## Context

`components/table-canvas.tsx` is a 1,751-line Client Component that owns 24
local state declarations, Canvas mutations, image uploads, four resource
catalogs, desktop and mobile tools, the stage, six element presentations, and
all pan, drag, pinch, wheel, ruler, and resize behavior. The existing
`useCanvasInteractions` helper contains only coordinate conversion and reset,
so most interaction semantics remain embedded in the component.

`lib/canvas.ts` is the supported `useCanvas` hook used by the Table, Workshop,
and Resource Hub. It currently combines session metadata, active-session
elements, localStorage, legacy migrations, IndexedDB image migration and
cleanup, and transfer orchestration. Those operations contain intentional
write ordering and rollback paths that must survive extraction.

There is no direct Canvas or session component suite. Current coverage is
limited to resource-file detection and extraction in
`lib/resource-transfer.test.ts`. The `/mesa` page is already a minimal Server
Component whose interactive leaf is `TableCanvas`, and Blob/Data URL images
correctly use a native image element because they cannot use Next.js image
optimization.

## Goals / Non-Goals

**Goals:**

- Preserve the existing public imports, storage keys, exported data, IDs,
  shared-consumer behavior, visual language, and player workflows.
- Establish explicit boundaries for orchestration, geometry and gestures,
  tools/catalogs, element presentation, images, sessions, and persistence.
- Characterize high-risk behavior before moving it and add direct regression
  coverage at pure, DOM, integration, and browser levels.
- Keep one authoritative Canvas persistence path and one deterministic geometry
  model.
- Correct dialog focus restoration and undersized interaction targets when the
  correction can retain the current dense presentation.

**Non-Goals:**

- No undo/redo, collaboration, remote synchronization, new element types,
  additional Canvas tools, or gameplay automation.
- No redesign of the Table, Statblock, range ruler, tools, or session dialog.
- No change to `CanvasElement`, `TrackerState`, statblock snapshots,
  localStorage keys, IndexedDB names, session transfer version, or generated
  identifiers.
- No refactor of Workshop or Resource Hub beyond compatibility tests for their
  existing `useCanvas` calls.
- No new global store, generic plugin system, production dependency, or
  speculative lazy-loading boundary.

## Decisions

### 1. Preserve public facades and keep orchestration local

`components/table-canvas.tsx`, `components/canvas-sessions-dialog.tsx`,
`components/statblock.tsx`, and `lib/canvas.ts` remain supported entry points.
`TableCanvas` becomes the composition and command-wiring owner; extracted
children receive focused models and commands rather than the entire hook result
or independent storage access.

This preserves `app/mesa/page.tsx`, `BrewCreator`, and `ResourceHub` while
avoiding a global Canvas context. A new global store was rejected because the
current state has one clear persistence owner and no demonstrated
cross-subtree coordination problem that explicit composition cannot solve.

### 2. Separate the stage from element presentation and tools

The intended component boundary is:

```text
TableCanvas facade / controller
├── CanvasToolsShell
│   ├── CanvasToolsPanel
│   ├── Resource catalog sections
│   └── SelectedElementInspector
├── CanvasStage
│   ├── CanvasElementLayer
│   │   ├── image / token
│   │   ├── counter / note
│   │   └── statblock / Colossus
│   ├── CanvasRangeRuler
│   └── floating controls and guidance
└── CanvasSessionsDialog
```

The tools body remains one mounted interactive form selected by the responsive
shell. Catalog repetition is reduced with small typed picker primitives, but
resource-specific wrappers retain quantity, filters, trackers, copy, and
snapshot construction. A fully schema-driven catalog was rejected because it
would replace visible repetition with a large configuration API and hide real
differences.

### 3. Move geometry into pure operations and gestures into one controller

Coordinate conversion, clamping, cursor-anchored zoom, pinch transforms,
snapping, image-center adjustment, and transient position/width resolution
become pure functions. A focused interaction hook owns active pointers, pointer
capture transitions, drag mode, pinch state, cancellation, and the native
non-passive wheel listener.

`CanvasStage` binds the returned handlers and renders the current view. Element
renderers do not calculate gesture transitions. A general state-machine
library was rejected: the existing finite modes are small, mutually exclusive,
and testable with a discriminated local interaction state.

### 4. Keep transient previews separate from persisted elements

Drag offset, resize preview, range measurement, selection, view transform,
responsive panel state, catalog selections, and dialog state remain ephemeral.
Only completed element or session commands call the Canvas persistence facade.
Pointer cancellation clears previews. Session changes reset selection,
measurement, and pending gesture state through one controller reset.

This preserves the current write frequency and avoids persisting viewport or
in-progress gesture details that are not canonical Table state.

### 5. Split Canvas persistence by responsibility behind `useCanvas`

`lib/canvas.ts` remains the React-facing compatibility facade. Internal modules
separate:

- key construction, normalized reads, and session filenames;
- session registry and active-session element operations;
- legacy single-Canvas and legacy `map` normalization;
- inline-image migration and unreferenced-image cleanup;
- existing import/export transfer adapters.

The existing localStorage and IndexedDB implementations remain concrete; this
change does not introduce a repository framework. Pure planning helpers and
small injected test adapters may be used where needed to prove ordering and
rollback without coupling every test to browser globals.

### 6. Preserve transactional ordering and image ownership

Session creation writes element storage before registering metadata and removes
it if registration fails. Import stores and normalizes embedded images before
committing the session and deletes them if commit fails. Deletion removes only
images no longer referenced by retained sessions. Legacy migration retains its
restore path. `setElements` continues to derive removed image IDs from the
previous and next canonical arrays.

Image presentation moves to a focused component/hook that owns object URL
creation and revocation. Native `<img>` remains intentional for browser-local
Blob and data URLs; forcing `next/image` was rejected because these sources are
not optimizer-addressable.

### 7. Keep Statblock scope narrow

`Statblock` remains the shared Workshop/Table presentation facade. Tracker
controls may move to an internal module to gain focused tests and accessible hit
areas, but schema display, authored-content rendering, damage buttons, and
Colossus composition are not redesigned. The persisted `TrackerState` and
controlled/uncontrolled behavior remain unchanged.

### 8. Make the session dialog recoverable without global modal infrastructure

The dialog retains local create, rename, delete-confirmation, transfer, busy,
and feedback state. Focus trapping, body-scroll locking, initial focus, Escape,
backdrop dismissal, and focus restoration are owned by a focused local dialog
boundary. List rows and transfer controls may be extracted when that reduces
responsibility without creating a generic application-wide modal system.

A global modal abstraction was rejected because only this flow requires the
combined session CRUD and transfer behavior, and broad modal replacement would
expand the change beyond the Table initiative.

### 9. Preserve the current Next.js client boundary

`app/mesa/page.tsx` remains a Server Component and `TableCanvas` remains its
interactive Client leaf. Extracted interactive modules stay in that client
graph. No `next/dynamic`, `React.lazy`, `ssr: false`, or new loading UI is added
without measured bundle evidence; component extraction alone is not treated as
a performance feature.

### 10. Characterize before extracting

Tests are added against supported facades and pure contracts before each
high-risk move:

- pure geometry, range, normalization, filenames, and transfer planning;
- storage initialization, migration, rollback, session CRUD, and image cleanup;
- DOM behavior for tools, elements, trackers, session dialog, keyboard, and
  feedback;
- browser behavior for pointer pan/drag, wheel, representative touch/pinch,
  ruler, resize, responsive tools, focus, and overflow.

Tests assert player-visible and persisted behavior rather than internal hook
state. Existing resource-transfer coverage remains intact.

## Risks / Trade-offs

- **Pointer behavior changes during handler extraction** → Capture current
  coordinates, bounds, pointer-mode transitions, pointer cancellation, and
  pointer-capture behavior before moving handlers; verify representative flows
  in a real browser.
- **Storage refactor loses or leaks user images** → Preserve write ordering,
  add rollback and orphan-cleanup tests, and keep storage keys and IndexedDB
  identifiers unchanged.
- **Responsive extraction mounts duplicate forms or IDs** → Keep exactly one
  tools surface mounted according to the established breakpoint and verify
  mobile/desktop transitions.
- **Focused components acquire giant prop surfaces** → Group only cohesive view
  data, interaction state, and command contracts; do not pass the complete
  controller to every element.
- **Catalog reuse becomes over-generalized** → Reuse small select/add
  presentation primitives while retaining explicit resource-kind adapters.
- **Accessibility corrections alter dense layout** → Enlarge hit areas or add
  equivalent keyboard controls without changing visual size where possible;
  browser-review 390 px and desktop layouts.
- **JSDOM cannot prove pointer or IndexedDB integration** → Keep deterministic
  logic in unit tests and use browser verification for platform behavior rather
  than relying on fragile DOM mocks alone.

## Migration Plan

1. Record a green project baseline and browser examples for desktop, mobile,
   sessions, representative elements, ruler, and image handling.
2. Add pure geometry and storage characterization around the current behavior.
3. Extract persistence and migration internals behind the unchanged
   `useCanvas` facade; verify Workshop and Resource Hub consumers.
4. Extract image, tools/catalog, inspector, stage, element, gesture, session,
   and limited tracker modules incrementally while façade tests remain green.
5. Run complete automated and browser gates, confirm storage and exported
   resources remain compatible, and audit the final diff for scope expansion.

Each extraction can be reverted independently because public facades and
persisted data remain unchanged. If a migration or cleanup regression appears,
restore the facade's prior internal implementation without converting stored
records.

## Open Questions

No product decision blocks implementation. Exact internal filenames may follow
the cohesive boundaries above, but the implementation SHALL avoid splitting
simple markup into modules that have no independent responsibility or test
surface.

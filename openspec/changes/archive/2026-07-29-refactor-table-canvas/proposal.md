## Why

The Game Table currently concentrates Canvas persistence, migrations, catalog
selection, element editing, responsive presentation, image handling, and every
pointer gesture in a 1,751-line Client Component with no direct behavioral test
suite. Refactoring now establishes testable ownership boundaries before the
Workshop and resource-flow initiatives build further on the same Canvas
contracts.

## What Changes

- Preserve `TableCanvas`, `CanvasSessionsDialog`, `Statblock`, and `useCanvas`
  as supported compatibility facades while dividing their internal
  responsibilities into cohesive modules.
- Separate Canvas orchestration, tools/catalog presentation, selected-element
  inspection, stage rendering, element renderers, image presentation, and
  pointer/keyboard interaction logic behind focused explicit contracts.
- Separate session registry, active-session element storage, legacy migration,
  image migration/cleanup, and import/export orchestration while retaining the
  current localStorage keys, IndexedDB store, exported format, IDs, and rollback
  ordering.
- Add characterization and interaction coverage before extraction for pan,
  drag, snap, wheel and pinch zoom, ruler measurement, image resize, element
  editing, responsive tools, sessions, migrations, and shared Workshop/Resource
  Hub consumers.
- Preserve the existing visual language and interaction model while correcting
  scoped accessibility defects exposed by the refactor, including dialog focus
  restoration and undersized interactive hit areas where they can be enlarged
  without redesigning the dense Canvas presentation.
- Keep `/mesa` as a minimal Server Component that renders the interactive
  `TableCanvas` Client boundary; do not introduce speculative lazy boundaries
  or loading states.

## Capabilities

### New Capabilities

- `table-canvas`: Defines the stable Game Table composition, deterministic
  Canvas interactions, responsive and accessible presentation, session
  persistence and migration guarantees, image ownership, and behavioral
  verification boundary.

### Modified Capabilities

None.

## Impact

- Primary code: `components/table-canvas.tsx`,
  `components/canvas-sessions-dialog.tsx`, `components/statblock.tsx`,
  `components/canvas-range-ruler.tsx`, and new focused modules under
  `components/table-canvas/` and `components/canvas-sessions/`.
- Persistence and transfer code: `lib/canvas.ts`,
  `lib/use-canvas-interactions.ts`, `lib/canvas-image-storage.ts`,
  `lib/canvas-session-transfer.ts`, and new internal Canvas modules.
- Shared consumers: `app/mesa/page.tsx`, `components/brew-creator.tsx`, and
  `components/resource-hub.tsx` retain their existing public imports and
  behavior.
- Tests: new pure geometry/storage tests, JSDOM component interactions, and
  browser verification for pointer, touch, keyboard, responsive, image, and
  session flows.
- No intended schema, export-format, localStorage-key, resource-content,
  production-dependency, gameplay, or visual-redesign changes.

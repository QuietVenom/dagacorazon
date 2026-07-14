## 1. Baseline and Characterization

- [x] 1.1 Record the supported `TableCanvas`, `CanvasSessionsDialog`, `Statblock`, and `useCanvas` imports, current public contracts, storage keys, IndexedDB identifiers, transfer version, and shared Workshop/Resource Hub consumers before extraction.
- [x] 1.2 Capture representative desktop and 390 px browser baselines for an empty Table, populated elements, desktop/mobile tools, selected-element inspection, range ruler, and Canvas Sessions, including focus order and page-overflow measurements.
- [x] 1.3 Add shared Canvas fixtures and typed command spies for tokens, images, counters, notes, statblocks, Colossi, sessions, tracker state, storage failures, and deterministic IDs without bypassing the public facades.
- [x] 1.4 Add pre-extraction DOM characterization for adding and editing elements, rapid counter correction, note threads, selected-element removal, tracker correction, responsive tools, and keyboard deletion exclusions.
- [x] 1.5 Add pre-extraction session characterization for initial focus, focus trapping, Escape/backdrop dismissal, creation, selection, rename, delete confirmation, last-session protection, import/export feedback, and busy states.

## 2. Geometry and Interaction Controller

- [x] 2.1 Extract pure Canvas geometry for scale and image-width clamping, screen-to-world conversion, transient positions, snap-to-grid, image-center adjustment, cursor-anchored wheel zoom, and midpoint-anchored pinch zoom.
- [x] 2.2 Add deterministic unit regressions for geometry bounds, cursor and pinch anchors, grid snapping, resize steps, preview resolution, and degenerate pointer distances.
- [x] 2.3 Expand the focused Canvas interaction controller to own drag modes, active pointers, pinch transitions, pointer capture, cancellation, range measurement, resize preview, and the native non-passive wheel listener.
- [x] 2.4 Add controller regressions for stage pan, element drag, ruler priority, two-pointer pinch overriding a single-pointer gesture, pointer-up commit, pointer-cancel rollback, and session-reset cleanup.
- [x] 2.5 Extract `CanvasStage` to bind the controller's focused model and handlers while keeping selection, view, measurement, drag offset, and resize preview transient.

## 3. Canvas Persistence and Migration Boundaries

- [x] 3.1 Extract storage keys, session-key construction, normalized element reads, legacy `map` conversion, session-name normalization, and download filename generation behind the unchanged `lib/canvas.ts` facade.
- [x] 3.2 Add storage regressions for malformed or absent JSON, stable keys, filename normalization, legacy element normalization, active-session fallback, and cross-hook reactivity.
- [x] 3.3 Extract legacy single-Canvas initialization and inline-image migration planning while preserving write ordering, rollback, and newly stored Blob cleanup.
- [x] 3.4 Add migration regressions for successful legacy initialization, failed session write restoration, partial inline-image migration, failed canonical element commit, and repeat-safe normalization.
- [x] 3.5 Extract session create, select, rename, delete, element update, timestamp touch, unreferenced-image cleanup, import, and export operations into focused internal modules.
- [x] 3.6 Add session transaction regressions for last-session rejection, stale IDs, create rollback, import rollback, deletion of shared versus orphaned images, transfer filenames, and immutable source snapshots.
- [x] 3.7 Reduce `lib/canvas.ts` to the compatible React-facing `useCanvas` composition facade and verify unchanged `BrewCreator` `addElement` and `ResourceHub` session-transfer behavior.

## 4. Images, Elements, and Statblock Trackers

- [x] 4.1 Extract the Canvas image hook/component with IndexedDB reads, Blob URL creation/revocation, legacy data URL fallback, native image semantics, and localized upload failure feedback.
- [x] 4.2 Add image lifecycle regressions for loading, replacement, unmount cleanup, missing images, upload failure cleanup, and no element creation after failed persistence.
- [x] 4.3 Extract focused renderers for free images and tokens with selection, transient position/size, token type, resize pointer/keyboard controls, accessible names, and removal commands.
- [x] 4.4 Extract focused counter and note renderers with latest-value correction, nonnegative bounds, dated thread creation, opaque text editing, original timestamps, removal, and drag-handle isolation.
- [x] 4.5 Extract standard Statblock and Colossus element renderers with snapshot content, authored language, rollable damage, controlled tracker state, collapse state, and drag/removal commands.
- [x] 4.6 Extract Statblock tracker presentation only where it creates a cohesive test surface, preserving `Statblock` controlled/uncontrolled behavior and improving undersized dense controls through usable targets or equivalent keyboard correction.
- [x] 4.7 Compose the extracted renderers through one `CanvasElementLayer` that dispatches canonical element kinds without adding a parallel element schema or independent persistence.

## 5. Tools, Catalogs, Inspector, and Responsive Shell

- [x] 5.1 Extract localized Canvas copy, shared tool-button presentation, resource labels, Workshop descriptions, and explicit tracker defaults without duplicating creator schemas or resource normalization.
- [x] 5.2 Extract small official/Workshop picker primitives and explicit adversary, Colossus, environment, and equipment catalog sections, preserving quantity limits, category reset/filtering, empty states, tracker defaults, authored language, and snapshot construction.
- [x] 5.3 Add catalog interaction regressions for official adversary quantity, Workshop snapshots, Colossus/environment trackers, equipment category changes, disabled add actions, and localized option descriptions.
- [x] 5.4 Extract the selected-element inspector with name correction, plain-token type switching, removal, and mobile selected-element shortcut behavior.
- [x] 5.5 Extract the responsive tools shell so exactly one desktop side panel or mobile bottom sheet is mounted and interactive, preserving breakpoint behavior, safe areas, overlays, close actions, and the existing visual hierarchy.
- [x] 5.6 Add DOM and keyboard regressions for panel collapse/expand, mobile open/close, one-form mounting, inspector edits, image-storage errors, focus visibility, disabled feedback, and representative touch targets.

## 6. Session Dialog and Public Composition

- [x] 6.1 Refactor `CanvasSessionsDialog` into a compatible facade over focused dialog, session-list, confirmation/editing, and transfer controls without introducing global modal infrastructure.
- [x] 6.2 Preserve body-scroll locking, focus trap, initial focus, Escape and backdrop dismissal, and add focus restoration to the opener when it remains available.
- [x] 6.3 Add behavior-focused session-dialog tests for focus entry/restoration, Tab wrapping, localized status feedback, rename cancellation/confirmation, destructive confirmation, final-session protection, and import/export reset paths.
- [x] 6.4 Reduce `components/table-canvas.tsx` to a compatible orchestration facade that wires `useCanvas`, transient Table state, focused view models, and commands without direct element-kind presentation or storage access.
- [x] 6.5 Confirm `app/mesa/page.tsx` remains a minimal Server Component and the refactor adds no `next/dynamic`, `React.lazy`, `ssr: false`, speculative loading UI, global store, or new production dependency.

## 7. Integration and Verification

- [x] 7.1 Run targeted geometry, range, image, transfer, persistence, migration, Statblock, session-dialog, Canvas element, responsive tools, Workshop, Resource Hub, and Table composition suites.
- [x] 7.2 Run `pnpm cards:check`, `pnpm test`, `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`, and `openspec validate --all --strict`.
- [x] 7.3 Verify the complete Table in a browser at 390 px and desktop widths with representative tokens, images, counters, notes, Statblocks, Colossi, trackers, tools, inspector, range ruler, and sessions.
- [x] 7.4 Verify real-browser pointer pan/drag, snap, wheel zoom, representative touch/pinch behavior, ruler measurement, pointer cancellation, image resize by pointer and keyboard, modal focus restoration, usable targets, and no horizontal page overflow.
- [x] 7.5 Run `git diff --check` and audit the final diff for public-import breakage, storage-key or transfer-format changes, data-shape or ID changes, missing rollback paths, duplicate Canvas ownership, generated-resource changes, production dependencies, speculative lazy boundaries, visual redesign, or unrelated Workshop/resource-flow work.

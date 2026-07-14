## 1. Baseline and characterization

- [x] 1.1 Record the current public exports, module sizes, Client Component boundaries, localStorage owners, portable versions, error codes, and four identity rules in a change-local baseline document.
- [x] 1.2 Add or organize representative fixtures for `dagacorazon-brew` v3, the supported v1 and v2 compatibility inputs, unversioned Colossus, `dagacorazon-lienzo` v1, and `dagacorazon-backup` v1.
- [x] 1.3 Extend transfer characterization tests to lock current sanitization, optional-key, round-trip, version, error, embedded-resource, and missing-image behavior before extraction.
- [x] 1.4 Add BrewCreator characterization tests for saved-load/update, official-resource/new-draft, portable-import/new-draft, conditional values, content language, validation, save, export, and Canvas handoff.
- [x] 1.5 Add ResourceHub characterization tests for file selection, detection, individual-copy naming, Canvas extraction deduplication, backup restore semantics, templates, and existing feedback.
- [x] 1.6 Run the focused pre-refactor transfer, resource, creator, and Resource Hub tests and record the passing baseline.

## 2. Resource-transfer decomposition

- [x] 2.1 Extract portable format constants, public types, shared sanitization, and typed errors into focused internal transfer modules.
- [x] 2.2 Extract `dagacorazon-brew` v3 serialization plus current and legacy individual-resource parsing without changing canonical output or errors.
- [x] 2.3 Extract empty-resource template construction and serialization without changing filenames or payloads.
- [x] 2.4 Extract Canvas parsing, embedded-resource inspection, deduplication inputs, and missing-image analysis.
- [x] 2.5 Extract full-backup v1 serialization and parsing while preserving Brew and Canvas payload behavior.
- [x] 2.6 Extract top-level file detection so it delegates to canonical focused parsers instead of duplicating validation.
- [x] 2.7 Keep `lib/resource-transfer.ts` as an import-compatible facade that re-exports every existing public contract.
- [x] 2.8 Move the monolithic transfer tests into behavior-focused suites and add a facade contract test for public exports.
- [x] 2.9 Verify transfer modules do not import back through the public facade and contain no circular dependency.
- [x] 2.10 Run the complete transfer and existing resource regression suites after the facade migration.

## 3. Shared browser and facet utilities

- [x] 3.1 Extract only the identical saved/official facet derivation and filtering behavior into pure typed utilities.
- [x] 3.2 Add facet tests covering canonical English values, localized labels, case-insensitive search, categories, and content-language independence.
- [x] 3.3 Extract a browser JSON download helper that owns object URL creation, anchor dispatch, cleanup, and URL revocation without owning serialization or filenames.
- [x] 3.4 Add download-helper tests for successful dispatch and cleanup when dispatch throws.
- [x] 3.5 Replace verified duplicate facet and JSON download mechanics without changing their owning workflows.

## 4. Canonical Workshop draft and focused editors

- [x] 4.1 Define the canonical Workshop draft, action status, validation result, and typed transition contracts.
- [x] 4.2 Implement and test pure transitions for empty reset, saved Brew load with ID retention, official-resource start without ID, and portable import without ID.
- [x] 4.3 Implement the Brew draft controller as the sole owner of editable data, content language, identity, validation, and derived payloads.
- [x] 4.4 Preserve temporarily hidden category values and canonical enum values through draft transitions and add regression tests.
- [x] 4.5 Extract the saved Brew library with explicit load/delete callbacks and no direct storage ownership.
- [x] 4.6 Extract the official-resource picker with shared pure facets and explicit new-draft selection.
- [x] 4.7 Extract declarative fields, damage input, and low-level controls behind typed draft updates.
- [x] 4.8 Extract the Traits editor and preserve recommendations, add/remove behavior, ordering, and validation.
- [x] 4.9 Extract the Equipment Effects editor and preserve every structured value, add/remove behavior, and validation.
- [x] 4.10 Extract the Colossus Segments editor and preserve segment count, adjacency, damage, ordering, and correction behavior.
- [x] 4.11 Extract tracker and remaining type-specific editors without introducing a universal form framework.
- [x] 4.12 Extract the creator preview so it renders only the canonical derived draft and does not own persistence.

## 5. Workshop actions and facade

- [x] 5.1 Implement one Workshop action boundary for save, portable import/export, image export, and Canvas handoff.
- [x] 5.2 Ensure save, JSON export, image export, and Canvas handoff all consume the same validated derived draft.
- [x] 5.3 Add typed pending, success, validation-failure, and operation-failure feedback with accessible announcement and duplicate-action prevention.
- [x] 5.4 Move `html-to-image` to a dynamic import inside the image-export action and preserve current image content and filename.
- [x] 5.5 Keep storage hooks, Canvas mutation, object URLs, and file parsing out of focused field and editor components.
- [x] 5.6 Reduce `components/brew-creator.tsx` to the stable composition facade without changing its public props.
- [x] 5.7 Add component and integration tests covering specialized edits, identity transitions, validation, save/update, JSON actions, deferred image export, and Canvas handoff.

## 6. Resource Hub workflows

- [x] 6.1 Implement pure import planning for detected kind, sanitized payload, identity disposition, case-insensitive copy naming, Canvas deduplication, missing images, and backup payloads.
- [x] 6.2 Add identity-planning tests for individual Brew copies, Canvas embedded-resource deduplication, backup Brew replacement by ID, and Canvas copy import.
- [x] 6.3 Implement a Resource Hub controller that owns the active asynchronous operation and typed result while delegating persistence to `useBrews` and `useCanvas`.
- [x] 6.4 Extract the accessible file chooser and drag/drop workflow with supported-kind routing and invalid-file feedback.
- [x] 6.5 Extract the saved-resource library workflow for individual export and existing library operations.
- [x] 6.6 Extract the Canvas import workflow, embedded-resource summary, and missing-image feedback.
- [x] 6.7 Extract the full-backup export and sequential restore workflow without claiming transactional rollback.
- [x] 6.8 Extract the empty-template download workflow using the focused template contract and shared browser download helper.
- [x] 6.9 Add operation-specific busy, success, and failure feedback and disable only conflicting controls.
- [x] 6.10 Reduce `components/resource-hub.tsx` to the stable composition facade without changing its route-level contract.
- [x] 6.11 Add component and integration tests for detection, routing, collisions, Canvas, backup partial failure, templates, busy state, feedback, and browser-file cleanup.

## 7. Next.js, accessibility, and browser verification

- [x] 7.1 Verify Workshop routes remain Server Components that pass serializable creator configuration to the Client Component boundary.
- [x] 7.2 Replace avoidable runtime catalog imports with type-only or focused imports and verify the client graph does not load every creator schema for one Workshop.
- [x] 7.3 Confirm the primary Workshop and Resource Hub use normal Client Component rendering without new `ssr: false` boundaries.
- [x] 7.4 Verify keyboard operation, focus visibility, status announcements, labels, and disabled/busy semantics for extracted controls.
- [x] 7.5 Verify mobile layouts for Workshop and Resource Hub have readable controls, usable touch targets, and no horizontal page overflow.
- [x] 7.6 Run browser regression for representative adversary, equipment, Colossus, and Resource Hub flows at desktop and mobile viewports.

## 8. Final regression and roadmap

- [x] 8.1 Run the focused Workshop, Resource Hub, transfer, storage, and Canvas test suites.
- [x] 8.2 Run `pnpm cards:check`, the complete test suite, lint, TypeScript validation, and the production build.
- [x] 8.3 Run `openspec validate --all --strict` and `git diff --check`.
- [x] 8.4 Record final module sizes and compare them with the baseline, confirming that stable facade and portable contracts remain intact.
- [x] 8.5 Review the diff for accidental schema, format, dependency, route, localStorage, and user-facing behavior changes.
- [x] 8.6 Mark `refactor-workshop-resource-flows` complete in `docs/refactors/codebase-refactor-roadmap.md` only after every implementation and verification task passes.

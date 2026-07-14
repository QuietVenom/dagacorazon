## Refactor baseline

Recorded on 2026-07-29 before implementation.

### Module sizes

| Public module | Lines | Current boundary |
| --- | ---: | --- |
| `components/brew-creator.tsx` | 1,518 | Client Component |
| `components/resource-hub.tsx` | 495 | Client Component |
| `lib/resource-transfer.ts` | 519 | Pure portable-resource facade and implementation |
| `lib/resource-transfer.test.ts` | 537 | Node Vitest suite |

### Stable public exports

- `components/brew-creator.tsx`
  - `BrewCreator`
- `components/resource-hub.tsx`
  - `ResourceHub`
- `lib/resource-transfer.ts`
  - `BREW_FORMAT`
  - `BACKUP_FORMAT`
  - `CANVAS_FORMAT`
  - `BREW_VERSION`
  - `BREW_TYPES`
  - `BrewPayload`
  - `sanitizeBrewPayload`
  - `sanitizeBrew`
  - `resourceCodecs`
  - `brewName`
  - `serializeBrew`
  - `emptyBrewTemplate`
  - `extractCanvasBrews`
  - `countMissingCanvasImages`
  - `BackupExport`
  - `buildBackup`
  - `DetectedResource`
  - `detectResource`

Routes consume only the stable component exports:

- `app/taller/[slug]/page.tsx` is a Server Component that resolves a creator
  schema and passes it to `BrewCreator`.
- `app/taller/recursos/page.tsx` is a Server Component that renders
  `ResourceHub`.

### Portable contracts

| Contract | Current version | Compatibility |
| --- | ---: | --- |
| `dagacorazon-brew` | 3 | Accepts v1 wrapped resources, v2 flat resources, v3 resources, and unversioned structurally recognized Colossus resources |
| `dagacorazon-lienzo` | 1 | Preserves the Canvas session-transfer contract and embedded images |
| `dagacorazon-backup` | 1 | Stores saved Brews with IDs and Canvas-session exports |

Canonical Brew types are `adversary`, `colossus`, `environment`, and
`equipment`. Canonical content languages are `en`, `es`, and `pt-br`.

Current typed error messages relied upon by consumers include:

- `invalid-json`
- `unrecognized`
- `unsupported-version`
- `invalid-brew`
- `invalid-brew-type`
- `invalid-brew-language`
- equipment-effect validation errors propagated by strict normalization

### Storage ownership

- `useBrews` owns `localStorage["dagacorazon.brews"]`.
- `useCanvas` owns the session index at
  `localStorage["dagacorazon.lienzo.sessions"]`.
- Canvas elements are stored per session under the existing
  `dagacorazon.lienzo.session.*` keys.
- `localStorage["dagacorazon.lienzo"]` remains the legacy Canvas migration
  source.
- This refactor does not introduce another persistence owner or change these
  keys and shapes.

### Identity and collision behavior

1. Loading a saved Brew in the Workshop retains its ID, so a later save updates
   that saved Brew.
2. Starting from an official resource or importing portable JSON in the
   Workshop clears saved identity, so the next save creates a new Brew.
3. Importing an individual Brew through the Resource Hub always creates a copy
   and resolves same-type name collisions case-insensitively with ` (N)`.
4. Importing a Canvas adds embedded resources only when the same canonical type
   and case-insensitive name are absent; it does not suffix duplicates.
5. Restoring a backup preserves Brew IDs so the backup overwrites by ID, while
   Canvas sessions continue through `useCanvas.importSession` copy semantics.

### Client and dependency boundaries

- Workshop and Resource Hub legitimately require Client Components for files,
  localStorage hooks, state, and event handlers.
- Their route pages remain Server Components and pass serializable props.
- `html-to-image` is statically imported by the pre-refactor Workshop and is a
  required deferred-loading target.
- `lib/resource-transfer.ts` is browser-independent and must remain usable in
  Node tests.

### Pre-refactor verification target

The characterization gate covers:

- individual resource codecs and legacy compatibility;
- templates, Canvas extraction, missing images, backup, and detection;
- saved/update versus imported/new Workshop identity;
- Resource Hub copy naming, Canvas deduplication, and backup restore behavior;
- content language, canonical enum values, specialized resource values, and
  current accessibility feedback.

Pre-refactor focused gate:

```text
Test Files  5 passed (5)
Tests      52 passed (52)
```

The gate includes `resource-transfer`, resource loading, BrewCreator, and
ResourceHub characterization suites.

## Post-refactor comparison

Recorded on 2026-07-29 after implementation.

| Stable/public module | Before | After |
| --- | ---: | ---: |
| `components/brew-creator.tsx` | 1,518 | 4 |
| `components/resource-hub.tsx` | 495 | 3 |
| `lib/resource-transfer.ts` | 519 | 30 |

The largest focused composition modules are now
`components/workshop/brew-creator.tsx` at 382 lines and
`components/resources/resource-hub.tsx` at 226 lines. Draft ownership,
Workshop actions, Resource Hub operations, transfer codecs, templates, Canvas
inspection, backups, detection, browser downloads, facets, and import planning
live in independent modules with focused tests.

The stable component props and `resource-transfer` exports remain unchanged.
Portable versions, storage keys, the four identity dispositions, and route
boundaries remain intact. Image export now loads `html-to-image` only when the
player requests that action.

## Why

Workshop creation and resource transfer currently concentrate unrelated form,
catalog, preview, browser-file, persistence, and Canvas responsibilities in
four modules totaling more than 3,000 lines. Refactoring them now will make the
remaining local-first creation flows independently testable and maintainable
without changing the portable files or player-visible workflows that already
connect the Workshop, Resources, and Game Table.

## What Changes

- Preserve `BrewCreator`, `ResourceHub`, and `lib/resource-transfer.ts` as
  stable public facades while dividing their internals into cohesive modules.
- Give one Workshop draft boundary ownership of editable data, Traits,
  Equipment Effects, Colossus Segments, trackers, content language, saved
  identity, validation, and derived payloads.
- Extract the saved library, official-resource picker, declarative form,
  specialized editors, preview, and creator actions behind focused typed
  interfaces.
- Separate individual-resource codecs, compatibility parsing, empty templates,
  Canvas resource inspection, full backups, and resource detection while
  preserving every current format, version, error code, and public export.
- Divide the Resource Hub into explicit import, library, Canvas, backup, and
  template workflows with shared browser-file behavior, typed busy state, and
  accessible success or failure feedback.
- Preserve the distinct identity rules for loading, importing as a copy,
  extracting embedded Canvas resources, and restoring backups.
- Reuse pure facet filtering and browser download behavior where current
  duplication is concrete, and load `html-to-image` only when image export is
  requested.
- Add pure, component, integration, and browser regressions before removing the
  monolithic implementations.

## Capabilities

### New Capabilities

- `workshop-resource-flows`: Defines Workshop draft ownership, specialized
  editors, saved and official resource selection, creator outputs, portable
  resource contracts, Resource Hub routing, identity behavior, accessibility,
  and regression coverage.

### Modified Capabilities

None.

## Impact

- Affected UI: `components/brew-creator.tsx`,
  `components/resource-hub.tsx`, and focused Workshop/Resource child modules.
- Affected libraries: `lib/resource-transfer.ts`,
  `lib/use-resource-picker.ts`, local Brew storage consumers, browser download
  helpers, and focused codec/template/backup/detection modules.
- Affected integrations: `/taller/[slug]`, `/taller/recursos`, `useBrews`,
  `useCanvas`, official resource APIs, Statblock preview, and Canvas snapshots.
- Tests will be reorganized by behavior and expanded for creator and Resource
  Hub interactions.
- Existing JSON formats and versions, localStorage schemas, public imports,
  dependencies, routes, content schemas, and Canvas contracts remain
  compatible.

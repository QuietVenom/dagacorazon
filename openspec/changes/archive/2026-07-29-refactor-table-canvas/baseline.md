# Table Canvas Baseline

Captured on 2026-07-28 before implementation.

## Supported public contracts

- `@/components/table-canvas` exports `TableCanvas`.
- `@/components/canvas-sessions-dialog` exports `CanvasSessionsDialog`.
- `@/components/statblock` exports `Statblock`, `Pips`, and
  `StatblockProps`.
- `@/lib/canvas` exports `useCanvas`, `CANVAS_KEY`,
  `CANVAS_SESSIONS_KEY`, `CanvasSessionSummary`, and
  `CanvasSessionDownload`.
- `/mesa` remains a Server Component that renders `TableCanvas`.
- `BrewCreator` consumes `useCanvas().addElement`.
- `ResourceHub` consumes Canvas session import and export through
  `useCanvas`.

## Persistence and transfer identifiers

- Legacy Canvas key: `dagacorazon.lienzo`.
- Session registry key: `dagacorazon.lienzo.sessions`.
- Pending-session key: `dagacorazon.lienzo.session.pending`.
- Per-session key prefix: `dagacorazon.lienzo.session.`.
- IndexedDB database: `dagacorazon`, version `1`.
- IndexedDB image store: `canvas-images`.
- Transfer format: `dagacorazon-lienzo`, version `1`.

## Browser characterization

At 1440 × 1000, the empty Table rendered the desktop side panel, stage
controls, and no dialog. Both document and body measured 1440 px of scroll
width against 1440 px of client width.

At 390 × 844, the closed tools surface rendered no aside and the document
measured 390 px of scroll width against 390 px of client width. Opening Tools
mounted exactly one aside and retained the same width.

Opening Canvas Sessions moved focus to its Close control, trapped body
scrolling, and mounted one dialog. Before the refactor, Escape closed the
dialog and restored body scrolling but left focus on `body`; restoring focus to
the opener is an intentional scoped correction.

## Final browser verification

After extraction, the populated Table was verified at 1440 × 1000 with plain
tokens, a correctable counter, an opaque note thread, an official adversary,
an official Colossus, controlled tracker marks, the range ruler, and an
uploaded Canvas image. Real browser input moved an element, zoomed around the
cursor, measured 10 squares, corrected a tracker, and resized the uploaded
image by both pointer and keyboard. The focused controller suite additionally
covers pointer cancellation, two-pointer pinch transition, and session reset
cleanup deterministically.

Canvas Sessions opened with focus on Close and locked body scrolling. Escape
closed it, restored scrolling, and restored focus to the Sessions opener.

At 390 × 844, the closed tools surface mounted no aside; opening tools or the
selected-element shortcut mounted exactly one aside and one inspector. Both
desktop and mobile retained `scrollWidth === clientWidth` with populated
content.

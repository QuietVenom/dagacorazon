# table-canvas Specification

## Purpose

Define the stable composition, interaction, persistence, accessibility, and
regression contracts for the Game Table Canvas and its session workflows.

## Requirements

### Requirement: Game Table preserves stable composition facades
The Game Table SHALL preserve `TableCanvas`, `CanvasSessionsDialog`,
`Statblock`, and `useCanvas` as supported public facades while their internal
presentation, interaction, and persistence responsibilities are divided into
cohesive modules. Existing consumers SHALL NOT need to import internal Canvas
modules or adopt a new state owner.

#### Scenario: Table route renders the refactored Canvas
- **WHEN** `/mesa` imports and renders `TableCanvas`
- **THEN** the complete interactive Game Table remains available through the existing component import

#### Scenario: Shared consumers use Canvas state
- **WHEN** Workshop calls `addElement` or Resource Hub calls session import or export through `useCanvas`
- **THEN** those operations retain their existing signatures, persistence behavior, and reactive updates without importing internal storage services

### Requirement: Canvas modules retain explicit state and command ownership
The Game Table SHALL pass immutable view data, transient interaction state,
feedback, and typed commands through focused explicit interfaces. Extracted
stage, tools, inspector, element, range, image, and session components SHALL NOT
persist independent Canvas records, duplicate canonical elements, or mutate
browser storage directly. Committed element and session changes SHALL continue
through the single `useCanvas` boundary.

#### Scenario: Element edit is committed
- **WHEN** the player renames, moves, resizes, updates, or removes an element from an extracted control
- **THEN** the control submits one Canvas command and renders the persisted result returned by the shared state boundary

#### Scenario: Interaction remains transient until completion
- **WHEN** the player previews a drag or image resize without completing the pointer interaction
- **THEN** the visual preview remains local and no persisted element position or width changes until the interaction completes

### Requirement: Canvas interactions use one deterministic geometry model
Canvas pan, element drag, snap-to-grid, pointer conversion, wheel zoom, pinch
zoom, range measurement, and image resize SHALL derive from one set of pure
geometry operations used by the interaction controller and its tests. Scale
SHALL remain bounded from `0.3` through `3`; image width SHALL remain bounded
from `120` through `4000`; wheel and pinch zoom SHALL preserve their existing
anchor behavior; and pointer cancellation SHALL clear transient gesture state
without committing a partial mutation.

#### Scenario: Wheel zoom is anchored to the cursor
- **WHEN** a wheel event changes the Canvas scale within the supported bounds
- **THEN** the world point under the cursor remains under the cursor after the view transformation

#### Scenario: Two pointers begin a pinch
- **WHEN** a second active touch pointer begins while the range ruler is inactive
- **THEN** the current single-pointer pan or element drag is cancelled and the Canvas follows the bounded pinch scale and midpoint

#### Scenario: Element is dropped with snap enabled
- **WHEN** an element drag completes while snap-to-grid is enabled
- **THEN** its committed position is rounded to the existing Canvas grid while the unsnapped drag preview remains transient

#### Scenario: Image is resized by keyboard
- **WHEN** a keyboard user focuses an image resize control and presses an Arrow key with or without Shift
- **THEN** the image width changes by the existing step, remains within its bounds, and preserves the current center adjustment

### Requirement: Canvas element renderers preserve canonical element behavior
The stage SHALL render the existing token, image, counter, note, statblock, and
Colossus presentations from canonical `CanvasElement` records. Extracted
renderers SHALL receive only the element data, transient position or size
preview, and commands they require. They SHALL preserve selection, removal,
editable names, counters, dated note threads, controlled tracker state,
collapse state, rollable damage, content language, and source snapshots without
changing the stored `CanvasElement` shape.

#### Scenario: Counter receives rapid corrections
- **WHEN** the player presses a counter correction repeatedly before the component rerenders
- **THEN** every correction applies to the latest persisted value and the counter never becomes negative

#### Scenario: Statblock tracker changes
- **WHEN** the player corrects Hit Points, Stress, countdown, tokens, reverse mode, or Colossus segment state on a Table statblock
- **THEN** the corresponding element receives one updated `TrackerState` without modifying the embedded source snapshot

#### Scenario: Note thread is edited
- **WHEN** the player adds, edits, or removes a dated note thread
- **THEN** the canonical element retains the thread ID, player text, and original creation timestamp through the Canvas state boundary

### Requirement: Canvas tools preserve explicit catalog differences
The tools surface SHALL preserve official and Workshop selection for
adversaries, Colossi, environments, and equipment. Shared picker presentation
MAY be reused, but resource-specific quantity, category filtering, tracker
defaults, authored language, empty state, labels, and snapshot construction
SHALL remain explicit rather than being inferred by a generic framework.

#### Scenario: Official adversaries are added in quantity
- **WHEN** the player selects an official adversary and a quantity from 1 through 20
- **THEN** the Table adds that many fanned-out statblock snapshots with all existing tracker defaults

#### Scenario: Equipment category changes
- **WHEN** the player selects a different official equipment category
- **THEN** the official equipment selection resets and the picker displays only resources in the chosen canonical category group

#### Scenario: Workshop resource is added
- **WHEN** the player selects a Workshop resource
- **THEN** the Table snapshots its authored data, traits, segments, trackers, and content language without retaining a live dependency on the Workshop record

### Requirement: Game Table remains responsive and accessible
The Game Table SHALL preserve its desktop side panel, mobile bottom sheet,
floating controls, selected-element shortcut, range legend, visual language,
safe-area positioning, and viewport-filling stage. Exactly one tools surface
SHALL be interactive at a time. The complete Table SHALL remain operable at a
390 px viewport without horizontal page overflow, and controls SHALL retain
accessible names, visible keyboard focus, error or disabled feedback, and
usable hit areas appropriate to their density.

#### Scenario: Mobile tools are opened
- **WHEN** the player opens Tools below the desktop breakpoint
- **THEN** one accessible bottom sheet presents the same tools and selected-element inspector without mounting a second interactive tools form

#### Scenario: Dense tracker is operated without precision pointing
- **WHEN** the player uses a dense pip, counter, range, or resize control by touch or keyboard
- **THEN** the control provides a usable target or an equivalent accessible correction path without changing the established visual hierarchy

#### Scenario: Table is inspected at desktop width
- **WHEN** the Game Table is rendered at the desktop breakpoint
- **THEN** the tools side panel, stage, elements, floating controls, and session workflow preserve their current layout and remain free of unintended page overflow

### Requirement: Canvas sessions preserve atomic storage and migration behavior
Canvas session state SHALL retain the existing localStorage keys, active-session
selection, per-session element records, IndexedDB image store, export format
and version, generated IDs, filenames, and at-least-one-session invariant.
Session creation, legacy initialization, import, deletion, and image migration
SHALL either commit their declared persistent state or execute their existing
rollback and orphan-cleanup path without leaving a partially registered
session.

#### Scenario: Legacy single Canvas initializes sessions
- **WHEN** session metadata is absent and the legacy single-Canvas key contains elements
- **THEN** one principal session receives those elements, the legacy key is removed only as part of the successful migration, and a failed write restores the prior data

#### Scenario: Legacy inline image is migrated
- **WHEN** a stored element contains a legacy data URL without an `imageId`
- **THEN** the image Blob is stored in IndexedDB and the element is updated to reference it, while a failed element commit removes the newly stored Blob

#### Scenario: Session import fails after storing images
- **WHEN** imported image Blobs are created but the session record cannot be committed
- **THEN** every Blob created for that import is deleted and no session summary is added

#### Scenario: Session is deleted
- **WHEN** the player confirms deletion of a non-final session
- **THEN** its element storage is removed, another session remains active, and only image IDs unreferenced by all retained sessions are deleted

### Requirement: Session management is an accessible recoverable workflow
The Canvas Sessions dialog SHALL preserve creating, selecting, renaming,
deleting, importing, and exporting sessions with localized feedback and
explicit busy states. Opening the modal SHALL move focus inside it; Tab and
Shift+Tab SHALL remain trapped while open; Escape or the backdrop SHALL close
it; and closing SHALL restore focus to the control that opened it when that
control remains available. Destructive deletion SHALL retain explicit
confirmation and SHALL remain unavailable for the final session.

#### Scenario: Dialog is closed by keyboard
- **WHEN** a keyboard user opens Canvas Sessions and presses Escape
- **THEN** the dialog closes, body scrolling is restored, and focus returns to the Sessions control

#### Scenario: Session deletion is confirmed
- **WHEN** the player chooses Delete on a non-final session
- **THEN** the dialog displays the irreversible consequence and performs no deletion until the player confirms

#### Scenario: Session transfer reports failure
- **WHEN** session import or export fails
- **THEN** the dialog clears its busy state, exposes a localized error as status feedback, and leaves the current session usable

### Requirement: Canvas images preserve browser-local ownership
Canvas images SHALL continue to store binary content in the existing IndexedDB
store and canonical elements SHALL persist only their `imageId` after migration.
Rendered Blob URLs SHALL be revoked when replaced or unmounted. Browser-local
Blob and legacy data URLs SHALL continue through the reviewed native image
presentation rather than being sent through Next.js image optimization.

#### Scenario: Stored Canvas image is rendered
- **WHEN** an element references a valid IndexedDB image
- **THEN** the renderer creates a temporary object URL, displays the image with its existing alternative-text semantics, and revokes the URL during cleanup

#### Scenario: Image upload cannot be saved
- **WHEN** IndexedDB rejects an uploaded Table image
- **THEN** the attempted Blob is cleaned up, no Canvas element is added, and the tools surface presents the localized storage error

### Requirement: Canvas refactor has behavior-focused regression coverage
The refactored Game Table SHALL have direct pure, component, integration, and
browser regressions for its persisted state and player-visible interactions.
Static markup assertions SHALL NOT be the only coverage for gestures, element
editing, session commands, responsive tools, focus management, image lifecycle,
or shared `useCanvas` consumers. Browser verification SHALL cover representative
desktop and 390 px mobile flows without introducing a speculative Client
Component lazy boundary or asynchronous loading state.

#### Scenario: Interaction module is extracted
- **WHEN** gesture or geometry code moves out of `TableCanvas`
- **THEN** deterministic tests cover bounds, anchoring, snapping, resizing, pinch transitions, and cancellation before the original implementation is removed

#### Scenario: Complete Table is verified
- **WHEN** the refactor passes automated checks
- **THEN** a browser review confirms desktop and mobile tools, element editing, sessions, range ruler, pointer or touch behavior, keyboard focus, and absence of horizontal page overflow

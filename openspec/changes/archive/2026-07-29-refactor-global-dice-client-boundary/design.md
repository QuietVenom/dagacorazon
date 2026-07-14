## Context

`app/layout.tsx` renders `DiceRoller` globally so every route can respond to a
manual roll, a rollable table damage expression, or a sourced Character Sheet
request. That global availability is useful and remains intentional.

The current Client Component statically imports `DicePhysicsOverlay`, which
statically imports Three.js, Cannon, and `lib/dice-physics/visual-die.ts`.
Consequently the production build places the entire visual simulation in the
initial client graph of every route. The current build contains a 641,203-byte
uncompressed (163,327-byte gzip) global chunk with the roller,
`WebGLRenderer`, and `ConvexPolyhedron`; it accounts for 53.4 percent of the
uncompressed initial JavaScript on the root route.

The same files currently combine several independent responsibilities:

- manual pool editing and expression formatting;
- Damage, Duality, and sourced-card roll planning;
- browser event subscription and result publication;
- active physical-throw lifecycle;
- panel rendering and localization;
- Three.js scene construction and Cannon simulation; and
- die definitions, geometry, collision shapes, canvas textures, materials, and
  face reading.

The current sourced-card path copies a request into the editable generic pool
while keeping the original request in a separate ref. Editing that pool or
starting a different roll can therefore leave obsolete provenance attached.
The pending physical result is also not identified independently from the
latest mutable pending ref. These are identity risks even though a roll result
does not mutate persistent game state by itself.

The installed Next.js canary documentation defines `"use client"` as a module
graph boundary, recommends conditional client-side dynamic imports for
on-demand UI and libraries, and notes that dynamically importing a Client
Component from a Server Component does not currently provide the intended
automatic code splitting. Therefore the global lightweight shell stays a
normal Client Component rendered by the Server layout, while the visual module
is loaded from inside that client boundary.

## Goals / Non-Goals

**Goals:**

- Keep the existing floating Dice Roller available on every route.
- Remove Three.js, Cannon, visual-die construction, and physics orchestration
  from every route's initial client graph.
- Give roll planning, controller state, panel presentation, event adapters, and
  visual simulation cohesive owners.
- Preserve exact sourced request identity and ensure stale callbacks cannot
  complete a different attempt.
- Preserve manual pools, Duality, damage expressions, reduced motion, the
  12-die visual cap, result presentation, and current public entrypoints.
- Keep roll results non-authoritative until the player explicitly invokes a
  feature or another existing gameplay action.
- Add deterministic pure and component coverage plus production bundle and
  browser verification.

**Non-Goals:**

- Changing Daggerheart roll rules, card definitions, dice expressions,
  resources, uses, targets, outcomes, or result interpretation.
- Adding roll history, networking, multiplayer synchronization, sound, new
  dice, new animations, settings, or a global state library.
- Redesigning the floating panel or changing its visual language.
- Moving the complete Dice Roller into a route-specific layout.
- Replacing Three.js or Cannon, changing the physical tuning, or predetermining
  physical outcomes.
- Changing card/runtime schemas, persistence, generated resources, or public
  event names.
- Solving deferred Character Creation or final gameplay-sheet work.

## Decisions

### 1. Keep a statically rendered lightweight global shell

`app/layout.tsx` continues rendering the supported `DiceRoller` export. That
entrypoint becomes a thin Client Component façade over a focused controller and
panel, retaining server-prerendered button markup and immediate registration of
global request listeners.

The shell's static import graph must contain only lightweight contracts,
planning, controller, presentation, localization, icons, and event adapters. It
must not statically import Three.js, Cannon, the physics overlay, or any module
that imports them.

**Alternative considered:** dynamically import `DiceRoller` from the Server
layout. Rejected because the installed Next.js documentation states that
Server-to-Client dynamic imports do not currently provide the required
automatic code splitting, and `ssr: false` is not valid in a Server Component.
It would also unnecessarily delay the global button and event subscriptions.

### 2. Load the complete visual implementation only after a visual throw request

The lightweight client controller checks reduced-motion preference before
requesting the visual implementation. A non-reduced-motion attempt initiates a
client-side dynamic import whose isolated graph owns `DicePhysicsOverlay`,
Three.js, Cannon, scene setup, and visual-die construction. Merely loading a
route or opening the panel must not request this module.

The loader is a narrow adapter so component tests can substitute a deterministic
visual driver without importing WebGL. The imported module remains cached by
the browser after the first successful load. A visible and programmatically
announced busy state covers the first load and throw. If module loading or
WebGL scene initialization fails, the controller completes the same immutable
attempt with the existing random fallback and presents a recoverable notice;
it does not strand a sourced request.

**Alternative considered:** statically import an overlay that internally
imports only Three.js dynamically. Rejected because it leaves model and
physics ownership split across two lifecycle paths and makes it easier for a
future static import to reintroduce the global dependency.

### 3. Represent every invocation as an immutable identified roll attempt

Pure roll planning produces an immutable attempt containing:

- a unique attempt ID;
- its manual, damage-event, Duality, or sourced-card origin;
- ordered dice specifications and tones;
- modifier and display expression;
- at most the first 12 visual dice;
- precomputed nonvisual values for the remaining dice; and
- the exact completion strategy and optional sourced request snapshot.

The controller owns at most one active visual attempt. Physical callbacks carry
that attempt ID. A callback can complete only the matching active attempt and
can report at most once. A stale callback from an unmounted or superseded scene
is ignored. Incoming requests may update the next panel draft while an active
attempt settles, but they never replace the immutable attempt already in
flight.

Values above the visual cap are generated once when the attempt is created and
are not rerolled by React renders or overlay remounts. Reduced-motion and visual
load failure use the same plan and completion code, differing only in the
source of the visible dice values.

**Alternative considered:** retain mutable refs for pending type and extras.
Rejected because the physical callback cannot prove which plan it is
completing, especially when another event or click occurs before settlement.

### 4. Keep sourced requests exact and detach provenance on manual editing

A `CardRollRequest` draft retains its request ID, character ID, roll type,
ordered dice and tones, modifier, Difficulty, summary, damage type, and full
runtime source. Invoking it creates an attempt directly from that immutable
snapshot rather than reconstructing it from the generic pool. Hope/Fear tones
and die order therefore reach both the visual throw and completed result.

The panel may still display the dice through the shared pool controls. If the
player adds or removes a die, changes the modifier, clears the pool, or chooses
a different roll purpose, the draft becomes a manual roll and its sourced
badge and request association are removed immediately. This preserves player
freedom without publishing different dice under the old card provenance. The
original card action can be invoked again to create another sourced request.

Only an unchanged sourced attempt publishes `CARD_ROLL_RESULT_EVENT` with its
original request data. Manual, legacy damage-event, and generic Duality rolls
remain visible results but do not fabricate a card source.

**Alternative considered:** lock the pool while a sourced request is present.
Rejected because the tabletop aid should not prevent the player from correcting
or replacing a roll. **Alternative considered:** allow edits while retaining
the source. Rejected because the existing result contract validates and
attributes the canonical request, not an untracked replacement.

### 5. Separate orchestration, presentation, and physics without over-fragmenting

The intended responsibility graph is:

```text
DiceRoller public façade
  ├─ roll controller
  │  ├─ pure planning/completion
  │  ├─ card-roll event adapter
  │  ├─ damage-roll event adapter
  │  └─ visual-module loader
  └─ panel presentation

on-demand visual module
  ├─ React overlay and scene lifecycle
  └─ visual die model
     ├─ canonical die definitions
     ├─ render geometry and collision construction
     ├─ textures and materials
     └─ up-face reading
```

Small helpers that change together may stay grouped. The objective is a
traceable import boundary and cohesive ownership, not one file per function.
Lightweight visual contracts such as die sides, tone, attempt ID, and callback
shape live outside the heavy graph so type sharing cannot create a runtime
import back to physics.

`components/dice-roller.tsx`, `lib/dice.ts`, and
`lib/card-roll-bridge.ts` remain supported façades. Existing event constants
and request helpers keep their names and payloads.

### 6. Keep result completion pure and game-state neutral

Manual pool totals, Duality labels, damage totals, Difficulty comparison,
highest-die summaries, and immutable card result construction move into pure
functions with injectable randomness where needed. Visual physics supplies
face values; it does not publish events or interpret a card feature.

Completing any attempt updates only the roller's displayed result and, for an
unchanged sourced request, publishes the existing immutable completed-result
event. It never spends or gains Hope, marks Stress, applies damage, consumes a
use, activates a card, or infers an external consequence.

### 7. Verify both behavior and the production import boundary

Pure tests cover pool normalization, expressions, exact ordered sourced plans,
Duality tones, the 12-die split, stable extras, result validation, and stale
attempt rejection. JSDOM component tests cover global event subscriptions,
manual detachment, busy/error states, keyboard operation, reduced motion, and
single publication of sourced results with a mocked visual driver.

Browser verification covers first and subsequent visual throws, mixed dice,
Duality, damage events, sourced card rolls, mobile/desktop layout, reduced
motion, focus visibility, and console errors. Production verification compares
the route bundle graph before and after: initial route chunks must not contain
Three.js, Cannon, `WebGLRenderer`, `ConvexPolyhedron`, or the visual-die/physics
implementation, while a visual throw must load the isolated chunk on demand.

## Risks / Trade-offs

- **[Risk] A dynamic import adds perceptible latency to the first visual
  throw.** → Keep the shell interactive, announce a localized busy state,
  disable duplicate submission while loading, and reuse the cached module on
  later throws.
- **[Risk] A load or WebGL failure leaves a card request unresolved.** → Route
  failure through the same random completion path and preserve the attempt's
  exact source.
- **[Risk] Separating modules accidentally changes die geometry, numbering, or
  physical tuning.** → Move definitions and algorithms without rewriting them,
  retain fixed constants, and add representative face/definition tests plus
  browser comparisons.
- **[Risk] Editing a sourced pool surprises a player by removing the card
  association.** → Remove the source badge immediately and keep all resulting
  controls usable as a normal manual roll.
- **[Risk] An old animation publishes after a newer interaction.** → Require
  exact attempt-ID matching and one-shot completion in the controller.
- **[Risk] A future import crosses the boundary and restores the global
  bundle.** → Add a production import-graph assertion to the verification gate,
  not only a source-text assertion.
- **[Trade-off] Public façades retain adapters and compatibility code.** → This
  keeps existing table and Character Sheet consumers stable; public API cleanup
  can happen only after real repetition justifies it.

## Migration Plan

1. Record the current production route bundles, public imports, event payloads,
   panel behavior, reduced-motion behavior, and representative visual throws.
2. Add pure characterization for planning and current bridge completion before
   extracting state.
3. Introduce lightweight contracts, pure plans, and an identified controller
   behind the unchanged `DiceRoller` façade.
4. Extract panel presentation and event adapters while preserving public
   helpers and event names.
5. Move the overlay and all Three.js/Cannon consumers behind the client-side
   visual loader, then split the visual model by cohesive responsibility.
6. Add interaction, accessibility, failure, stale-callback, browser, and bundle
   regressions; run the complete repository gate.
7. Mark Initiative 5 complete in the ignored roadmap only after sync and
   archive succeed.

The implementation is client-only and introduces no persisted-data migration.
Rollback consists of restoring the prior façades and static overlay import; no
saved character or catalog data needs conversion.

## Open Questions

None. The exploration established the source-detachment policy, on-demand
client boundary, fallback behavior, and compatibility scope.

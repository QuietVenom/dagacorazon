## Why

The globally mounted Dice Roller currently pulls Three.js, Cannon, the complete
visual-die model, and physics orchestration into the initial client JavaScript
for every route. The same components also mix event adapters, mutable roll
planning, sourced-result identity, panel presentation, and the visual
simulation, making roll provenance and overlapping attempts harder to verify.

## What Changes

- Keep the floating Dice Roller globally available while reducing its initial
  client boundary to the lightweight shell, controller, panel, and event
  adapters.
- Load Three.js, Cannon, visual-die construction, and the physics overlay only
  after a non-reduced-motion visual throw is requested.
- Separate pure roll planning and result completion from React presentation and
  browser event bridges.
- Treat each roll as an immutable identified attempt so a stale physical result
  cannot complete a newer request.
- Preserve an exact sourced card request—including ordered dice, tones,
  modifier, character, and feature provenance—until it completes or the player
  edits it. Editing its dice or modifier converts it into a manual roll and
  visibly removes the old provenance rather than attributing different dice to
  the original card.
- Split visual-die definitions, geometry/collision construction,
  textures/materials, face reading, and scene lifecycle where those boundaries
  improve traceability.
- Preserve reduced-motion behavior, the 12-die visual cap, mixed pools,
  Duality, damage expressions, existing public entrypoints, and the rule that a
  completed roll never mutates authoritative game state by itself.
- Add pure, component, event-integration, accessibility, browser, and production
  bundle regressions for the new boundary.

## Capabilities

### New Capabilities

- `global-dice-interface`: Define the globally available dice shell, manual and
  sourced roll attempts, on-demand visual physics, reduced-motion fallback,
  visual limits, immutable results, and client-bundle boundary.

### Modified Capabilities

- `character-card-sheet-ui`: Clarify how sourced card roll requests retain exact
  provenance, how manual edits detach that provenance, and how completed results
  return without inferred game-state mutations.

## Impact

- Affected code includes `app/layout.tsx`, `components/dice-roller.tsx`,
  `components/dice-physics-overlay.tsx`, `lib/dice-physics/visual-die.ts`,
  `lib/dice.ts`, `lib/card-roll-bridge.ts`, focused extracted modules, and their
  tests.
- `DiceRoller`, damage-roll requests, card-roll requests, completed result
  contracts, card/runtime IDs, and persisted character schemas remain
  compatible.
- Three.js and Cannon remain production dependencies but move out of every
  route's initial client import graph.
- No SRD content, card catalog, generated resource, gameplay rule, resource
  operation, target state, or automatic roll-result consequence changes.

# Pre-refactor baseline

Captured on 2026-07-29 before implementation.

## Public boundary

- `app/layout.tsx` statically imports and globally renders
  `DiceRoller` from `components/dice-roller.tsx`.
- Rollable table and Colossus damage controls call
  `requestDamageRoll()` from `lib/dice.ts`.
- Character Sheet, Class, Domain, Beastform, and Ranger Companion actions call
  `requestCardRoll()` from `lib/card-roll-bridge.ts`; the Character Sheet
  listens for completed results through the same façade.
- `components/dice-roller.tsx` statically imports
  `DicePhysicsOverlay`, which imports Three.js, Cannon, and
  `lib/dice-physics/visual-die.ts`.
- Supported event contracts are:
  - `dagacorazon:roll-damage`, with a normalized damage-expression string.
  - `dagacorazon:card-roll-request`, with the complete `CardRollRequest`.
  - `dagacorazon:card-roll-result`, with the immutable
    `CardCompletedRollResult`.
  - the existing Table ruler Boolean event from `lib/canvas-range.ts`.

## Characterized behavior

- Manual rolls accept mixed standard polyhedral dice, at most 99 of each size,
  and a modifier bounded from -99 through 99.
- Duality rolls preserve ordered Hope and Fear `d12` dice and the current
  critical/with-Hope/with-Fear presentation.
- Legacy damage requests normalize the expression and present its dice,
  individual values, modifier, and total without card provenance.
- Sourced card completion validates die count and face bounds, preserves
  character, roll purpose, trait, Difficulty, summary, damage type, and runtime
  source, and publishes exactly the existing completed-result payload.
- Reduced motion resolves through nonvisual random values.
- Visual throws show the first 12 dice and generate all remaining dice once as
  nonvisual extras.
- A roll result alone mutates no character resource, card state, target,
  persistence record, or narrative outcome.

## Known unsupported paths to close

- The editable pool and modifier are copied from a sourced request while the
  original request remains in an independent mutable ref. Editing the visible
  draft can therefore publish a different roll under obsolete provenance.
- One mutable pending-roll ref owns the latest completion strategy. A late or
  duplicate callback cannot identify the attempt it belongs to and can
  complete a newer pending roll.

## Production bundle baseline

The pre-refactor production build emitted
`.next/static/chunks/09mp0tzzsfn6_.js` at 641,203 bytes uncompressed and
163,327 bytes gzip. That global initial chunk contains `DiceRoller`,
`WebGLRenderer`, and `ConvexPolyhedron`.

The chunk appears in every inspected initial route graph. It accounts for
53.4% of the root route's uncompressed initial JavaScript; representative
shares are 34.4% for `/personaje`, 42.7% for `/taller/[slug]`, 45.6% for
`/taller/recursos`, 48.8% for `/mesa`, and 52.5% for `/taller`.

Generated `.next` output remains untracked; post-refactor verification will
compare the production graph against these recorded values.

## Post-refactor production verification

The 2026-07-29 production build keeps the globally available lightweight shell
in a 46,308-byte uncompressed (15,631-byte gzip) initial chunk. Its dynamic
module registration may contain the overlay export name, but it contains
neither `WebGLRenderer` nor `ConvexPolyhedron`.

Three.js, Cannon, the physics overlay implementation, and visual-die
construction are isolated in
`.next/static/chunks/3ii6nrw9zv9as.js`, at 624,940 bytes uncompressed and
157,981 bytes gzip. The production route graph confirms that this chunk is in
none of the ten inspected initial routes. Chrome network inspection confirms
that loading a route and opening the panel request it zero times, the first
non-reduced visual throw requests it once, and a later visual throw reuses the
loaded driver without another request.

The root route's initial JavaScript fell from 1,200,750 to 581,494 uncompressed
bytes: a reduction of 619,256 bytes, or 51.6%. All other inspected initial
route graphs are likewise free of the physics chunk.

Browser verification covered 1440x900 and 390x844 viewports, manual and
Duality rolls, legacy damage, exact sourced Spellcast/Feature/Damage requests,
source detachment, first/cached visual throws, reduced motion, an aborted
physics-chunk fallback, keyboard focus visibility, accessible control names,
and horizontal overflow. The app produced no framework overlay or application
console error. Local `next start` returns the expected 404 for the absent
Vercel Analytics development endpoint; it is unrelated to the Dice Roller.

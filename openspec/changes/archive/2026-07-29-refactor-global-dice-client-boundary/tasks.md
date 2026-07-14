## 1. Baseline and Refactor Boundary

- [x] 1.1 Record the current `DiceRoller`, damage-roll, card-roll, layout, and physics public imports; existing event names and payloads; reduced-motion behavior; 12-die visual cap; and representative manual, Duality, damage, and sourced-card results before extraction.
- [x] 1.2 Capture the production route-bundle baseline, including the current global chunk containing `DiceRoller`, `WebGLRenderer`, and `ConvexPolyhedron`, its uncompressed/gzip size, and its presence in every initial route graph.
- [x] 1.3 Mark Initiative 5 `refactor-global-dice-client-boundary` as `Active` in `docs/refactors/codebase-refactor-roadmap.md` without resuming the paused cards work or marking the initiative complete before sync and archive.
- [x] 1.4 Add pre-refactor characterization for card-roll completion provenance and the legacy damage request, and document the unsupported mutable-source and stale-pending paths that the new regressions must close.

## 2. Pure Roll Planning and Completion

- [x] 2.1 Introduce lightweight shared dice, tone, draft, result, visual-driver, and immutable attempt contracts whose runtime import graph contains no Three.js, Cannon, overlay, or visual-die implementation.
- [x] 2.2 Extract pure manual-pool, Duality, normalized-damage, and sourced-card planning with injectable IDs/randomness, ordered dice and tones, stable expression formatting, and the unchanged modifier bounds.
- [x] 2.3 Centralize the 12-die visual split so every plan keeps at most 12 ordered visual dice, generates every nonvisual extra exactly once, and completes with every die exactly once.
- [x] 2.4 Extract pure attempt completion that validates result count and face bounds, preserves sourced Difficulty/summary/damage metadata, produces immutable results, and never performs browser publication or game-state mutation.
- [x] 2.5 Add deterministic unit regressions for mixed pools, expressions, Duality tones/outcomes, damage totals, exact sourced plans, at-cap and over-cap throws, stable extras, invalid faces/counts, and non-authoritative completion.

## 3. Dice Roller Controller, Panel, and Event Adapters

- [x] 3.1 Extract a focused Dice Roller controller that owns the panel draft, result, one identified active visual attempt, busy/fallback state, ruler lift, and one-shot attempt completion without a global store or independent persistence.
- [x] 3.2 Make attempt callbacks carry the attempt ID and ignore duplicate or stale physical results while preserving an in-flight attempt when a newer event updates the next draft.
- [x] 3.3 Preserve exact sourced request identity and tones through invocation; detach and visibly clear provenance when dice, modifier, clear, or roll-purpose controls turn that draft into a manual roll.
- [x] 3.4 Extract the localized floating panel presentation behind the unchanged `DiceRoller` export, preserving current layout, manual corrections, result display, ruler positioning, touch targets, focus visibility, and keyboard operation.
- [x] 3.5 Extract card-request, card-result, damage-request, and ruler event subscription/publication adapters while preserving existing constants, payloads, helpers, and compatible `lib/dice.ts` and `lib/card-roll-bridge.ts` façades.
- [x] 3.6 Add JSDOM interaction regressions for manual pool editing, clear/modifier bounds, Duality, damage events, exact sourced completion, manual source detachment, incoming requests during an active attempt, stale/duplicate callbacks, ruler lift, and single event publication.

## 4. On-Demand Visual Physics Boundary

- [x] 4.1 Add a narrow client-side visual-module loader that is invoked only for a valid non-reduced-motion throw; route loading and merely opening the Dice Roller SHALL leave the physics module unloaded.
- [x] 4.2 Move `DicePhysicsOverlay`, Three.js, Cannon, scene lifecycle, and every runtime consumer of the visual-die implementation behind that loader while keeping the lightweight global shell server-prerenderable and immediately interactive.
- [x] 4.3 Add accessible localized busy feedback and prevent ambiguous duplicate submissions during module load and the active throw without blocking later rerolls or manual correction.
- [x] 4.4 Route reduced-motion throws directly through the pure nonvisual completion path without requesting physics, and route module/WebGL failures through the same attempt-preserving fallback with a recoverable localized notice.
- [x] 4.5 Split the visual-die implementation into cohesive definitions, render geometry/collision, textures/materials, and up-face-reading modules, preserving current die numbering, d4 handling, geometry constants, palettes, physics tuning, disposal, and result deadlines.
- [x] 4.6 Add loader/controller regressions proving that reduced motion and initial panel use do not import physics, the first visual throw loads it once, failures complete once through fallback, and later throws reuse the loaded driver.

## 5. Character Sheet and Table Integration

- [x] 5.1 Verify every Character Sheet, Ranger Companion, Beastform, Class, and Domain roll request reaches the new controller with its original character, purpose, ordered dice/tones, modifier, Difficulty, summary, damage type, and runtime source.
- [x] 5.2 Verify an unchanged sourced result returns to the matching Character Sheet feature exactly once, while a manually edited replacement returns no result under the old source and cannot enable a post-roll action as that feature.
- [x] 5.3 Preserve rollable Statblock and Colossus damage controls through the existing damage event without inventing card provenance, targets, adversary state, or automatic damage application.
- [x] 5.4 Verify accidental Hope/Fear, high/low face, critical, Feature, and Damage results change no character resources, card/Companion state, usage, target, persistence record, or narrative outcome until a separate player action is confirmed.
- [x] 5.5 Run focused card-roll bridge, Character Sheet actions, Ranger Companion, Beastform, Class/Domain roll, Statblock, and Table/Canvas regressions after integration.

## 6. Browser, Accessibility, and Bundle Verification

- [x] 6.1 Verify the globally available closed/open panel, manual mixed pool, Duality, damage event, sourced Spellcast/Feature/Damage requests, first and cached visual throws, and fallback notice in a real browser at desktop and 390 px widths.
- [x] 6.2 Verify keyboard order, accessible names, source-detachment feedback, announced busy/fallback states, disabled duplicate submission, focus visibility, reduced motion, no horizontal overflow, and no framework overlay or console errors.
- [x] 6.3 Build and inspect the production client graph: every route's initial chunks SHALL exclude Three.js, Cannon, `WebGLRenderer`, `ConvexPolyhedron`, physics overlay, and visual-die implementation, while the first visual request SHALL load their isolated on-demand chunk.
- [x] 6.4 Compare route and physics chunk sizes against the captured baseline and record the verified reduction without committing generated analyzer/build output or introducing a new production dependency.

## 7. Complete Verification and Scope Audit

- [x] 7.1 Run `pnpm cards:check`, `pnpm test`, `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`, and `openspec validate --all --strict`.
- [x] 7.2 Run `git diff --check` and audit the final diff for broken public imports/events, generated-resource changes, schema or persistence changes, gameplay automation, visual redesign, physics retuning, speculative state/dependencies, or unrelated roadmap work.
- [x] 7.3 Record the successful apply verification in the roadmap progress log and leave Initiative 5 `Active` until `openspec-sync-specs` and `openspec-archive-change` complete; cards work remains paused until the roadmap completion conditions are satisfied.

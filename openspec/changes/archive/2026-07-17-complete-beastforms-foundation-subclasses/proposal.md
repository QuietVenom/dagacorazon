## Why

Druid Beastform currently records only a partial active mode, so its canonical statistics, attack profile, Evasion, trait bonus, restrictions, and granted features are not projected onto the Character Sheet. At the same time, 26 of the 27 Foundation Subclass features still use the generator's safe manual default and have not received the individual mechanical review already completed for Class Cards.

This is the next bounded vertical slice before character creation: complete the auxiliary system already required by Druid and curate one comparable tier of Subclass Cards without introducing Ranger Companion, progression UI, localization, or Homebrew.

## What Changes

- Generate a canonical English-keyed catalog for all 24 official Beastform categories, separating mechanical definitions from visible SRD content.
- Resolve eligible Beastforms by character tier and support canonical selections for standard, Evolved, and Hybrid forms without persisting copied official definitions.
- Project an active Beastform's trait, Evasion, attack profile, damage-threshold effects, restrictions, and curated player-owned features onto the character; keep position, adversary, ally, and GM-owned consequences partial or manual.
- Replace Druid's placeholder Beastform mode and external instruction with validated entry, Evolution entry, active-form projection, and exit behavior, including last Hit Point, Fragile, rest, and form-specific exits.
- Curate all 27 features on the 18 Foundation Subclass Cards and explicitly classify each as `structured`, `partial`, or intentional `manual`.
- Reuse the existing atomic action, roll, advanced state, lifecycle, provenance, persistence, and partial-instruction boundaries; add only the state references, trigger contexts, derived attack/restriction projection, and operations demanded by this official content.
- Present Beastform selection and active statistics plus Foundation feature controls in the existing mobile-first cards panel and Character Sheet.
- Add focused catalog, runtime, persistence, component, and regression tests, then update `resources/cards/README.md` only after implementation and all quality gates are complete.
- Keep Ranger Companion features partial, and keep Prepared/acquisition behavior outside the implementation until their dedicated auxiliary or character-creation increments.

## Capabilities

### New Capabilities

- `beastform-character-state`: Canonical Beastform catalog, eligibility and composition, active mutable selection, derived player statistics and attack profile, restrictions, exits, persistence, and UI behavior.
- `foundation-subclass-card-features`: Explicit automation classification and canonical runtime behavior for every Foundation Subclass feature.

### Modified Capabilities

- `class-card-features`: Replace the Druid Beastform partial boundary with resolved auxiliary Beastform selection and player-owned projection while preserving external consequences as partial.
- `character-card-feature-runtime`: Add the minimal validated auxiliary-reference state, trigger conditions, derived attack/restriction effects, and lifecycle behavior required by Beastforms and Foundation features.
- `character-card-persistence`: Round-trip active Beastform and new Foundation mutable state using canonical IDs and selections without duplicating definitions.
- `character-card-sheet-ui`: Render eligible Beastform choices, active form statistics and restrictions, derived attack data, and declared Foundation controls on mobile and desktop.
- `touched-card-actions`: Keep Bone-Touched's player-owned Hope cost and usage while leaving the GM-owned attack result outside Character Sheet mutation.

## Impact

- Card and auxiliary content generation under `scripts/generate-card-catalog.mjs` and `resources/cards/`.
- Card, Beastform, runtime, validation, character projection, roll, persistence, and catalog modules under `lib/`.
- Character Sheet, cards panel, active weapon/attack presentation, and dice integration under `components/`.
- Generated Class/Subclass definitions and new Beastform definition/content resources.
- Existing Class, Touched, Loadout, lifecycle, persistence, and UI regression suites.
- OpenSpec and `resources/cards/README.md` documentation after the implementation is verified.

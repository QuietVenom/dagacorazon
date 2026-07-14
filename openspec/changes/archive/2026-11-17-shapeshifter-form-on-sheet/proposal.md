## Why

Choosing the Shapeshifter Transformation in the Builder currently forces the player to pick an Ancestry form and one of its features before Heritage counts as complete, and from then on the sheet treats that form as permanently in effect: the character's birth Ancestry never applies again. That misreads the feature. Change Shape is something the character does at the table (a downtime move during a rest), so it belongs to the Character Sheet, and a Shapeshifter who has not changed shape is simply their birth Ancestry with all its benefits.

## What Changes

- The Builder no longer asks a Shapeshifter for an Ancestry form or feature. Selecting Shapeshifter in Heritage is complete on its own; the `creation.shapeshifterFeature` pending node and the Builder's form/feature panel are removed.
- The Shapeshifter form becomes a player-activated mode with two states:
  - **Original form** (default): the birth Ancestry, single or Mixed, resolves normally with all its features.
  - **Assumed form**: one chosen canonical Ancestry and exactly one of its features are in effect, and the birth Ancestry's benefits are suspended until the player returns to the original form.
- The Character Sheet's Shapeshifter card shows which form is in effect and offers a **Change Shape** control that opens a floating module: pick an Ancestry, read its features in full, choose one, and confirm; or return to the original form. It replaces the inline select on the card.
- Player-owned marks on the birth Ancestry's features are kept while suspended and come back unchanged when the original form resumes.
- Existing characters keep working without a data rewrite: a Shapeshifter with no form chosen is now in original form (and no longer pending); a Shapeshifter with a saved form keeps it as the assumed form and can return to the original form from the Sheet.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `player-character-transformations`: Shapeshifter form is an optional, Sheet-managed mode instead of a required Builder choice; the Builder preview scenario moves to the Sheet.
- `player-character-mixed-ancestry`: the effective-feature rule distinguishes original form (ordinary resolution) from assumed form (one feature, birth Ancestry suspended, its state preserved).
- `player-character-initial-builder`: Heritage no longer contains a Shapeshifter form/feature preview.
- `character-card-sheet-ui`: the Shapeshifter card gains the form status and the floating Change Shape module.

## Impact

- Runtime: `lib/card-runtime/collection.ts` (`resolveEffectiveCardFeatures`, `reconcileCharacterCardInstanceState`), `lib/player-character-projection.ts`, `lib/player-character-assessment.ts`, `lib/player-character-record-validation.ts`.
- Commands: `lib/player-character-builder/commands.ts` (`selectShapeshifterFeature`, new return-to-original command, Ancestry/Transformation replacement paths).
- UI: `components/player-character-builder/heritage-traits-sections.tsx` and `copy.ts` (panel removed), `components/character-cards/card-article.tsx`, `copy.ts`, `types.ts`, `panel.tsx`, `components/player-character-container.tsx`, a new floating module component.
- Data: no schema version bump; the meaning of `shapeshifterFeature: null` on the Ancestry instance changes from "choice pending" to "original form". Character JSON files remain compatible in both directions.
- Tests: Builder, level-up, transformations, card panel, validation and regression suites that assume a mandatory form.

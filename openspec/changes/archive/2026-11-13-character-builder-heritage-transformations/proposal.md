## Why

The current Heritage builder saves Ancestry, Mixed Ancestry, and Community, but its compact selectors do not show enough feature text to make an informed choice. It also cannot represent the six optional Hope & Fear Transformations, even though these can become part of a character's heritage and remain visible during play.

## What Changes

- Present single Ancestry, Mixed Ancestry (one top and one bottom feature from different ancestries), and Community as mobile-first choices with full rules previews, a clear saved selection, and concise expandable guidance.
- Add a separate optional Transformation choice: none or one of Demigod, Ghost, Reanimated, Shapeshifter, Vampire, and Werewolf. Show both benefit and drawback, narrative context, and the GM-discretion note before selection.
- Persist the chosen Transformation on the same character, show it on the Character Sheet as heritage-like content outside the five-card Domain Loadout, and let the player correct or remove it.
- Project only deterministic, player-owned effects for which the sheet has authoritative context; use correctable controls or visible rules guidance for modes, tokens, costs, dice-dependent effects, and GM/narrative consequences. Shapeshifter can adopt any catalog Ancestry as a current form, but must never grant more than one feature of that form at once; the original Heritage remains recorded.
- Keep the existing SRD v1.0 ancestry/community catalog unchanged in this change. Source the six Transformations from the official SRD 2.0 with explicit version provenance; adding SRD 2.0's other ancestry/community options is a separate content expansion.

## Capabilities

### New Capabilities

- `player-character-transformations`: Catalog, selection, persistence, sheet presentation, and scoped player-owned mechanics for optional Transformation cards.

### Modified Capabilities

- `player-character-initial-builder`: Heritage decision flow and informed, accessible previews for Ancestry, Community, and optional Transformation.
- `player-character-mixed-ancestry`: Clarify positioned feature previews and interaction with Shapeshifter's one-active-ancestry-feature rule.

## Impact

Character catalog definitions/content and source metadata; builder Heritage UI, commands, assessment, record schema/migration, and localization; Character Sheet heritage/card rendering and deterministic projections; tests for correction, persistence, responsive behavior, and rule boundaries. No backend or account changes.

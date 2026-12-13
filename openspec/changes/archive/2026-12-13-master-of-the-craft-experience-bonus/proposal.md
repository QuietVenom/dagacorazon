## Why

Master of The Craft is one of the two cards that work from the Vault permanently. Its placement was already built, but its benefit was deferred (`TODO(character-sheet-advanced-experience-benefits)`): the player could not choose Experiences and the Sheet added no bonus, so the bonus had to be remembered by hand.

## What Changes

- A reusable card state, `experienceBonus`, declares the allowed ways to take a permanent Experience bonus as tiers (`count` Experiences at `bonus` each). The stored value is the chosen Experience IDs; the bonus is derived.
- Master of The Craft declares the tiers one at `+3` and two at `+2`, and moves from `manual` to `structured`.
- The projection adds the derived bonus to the chosen Experiences while the card is active or permanently in the Vault. An Experience that no longer exists is ignored.
- The card shows the choice and opens the same bounded-choice control Vitality uses, now shared by both.
- No change to the record version: a stored card gains the empty choice on read, like any state added to a card.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `domain-card-features`: Master of The Craft's Experience choice and derived bonus replace the deferral.
- `character-card-sheet-ui`: the card presents the choice through the shared bounded-choice control.
- `character-card-loadout`: the permanent-Vault exception for Master of The Craft now projects its confirmed choice.

## Impact

- `lib/card-types`, `lib/card-validation/states.ts`, `lib/card-runtime` (state kind, mutation, `experience-bonuses.ts`), `lib/player-character-record-validation.ts`, `lib/player-character-projection.ts`.
- `scripts/card-catalog/domain-curation/grace.mjs` and the generated `resources/cards/definitions/domain-grace.json`.
- `components/character-cards/state-control.tsx`, `sheet-card.tsx`, `card-article.tsx`, `copy.ts`.

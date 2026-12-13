## Context

Vitality models a permanent choice with `multiSelect`: fixed option IDs, an exact count, and stat modifiers conditioned on each option. Master of The Craft differs in two ways: its options are the character's own Experiences, and it allows two shapes of choice (one at `+3`, two at `+2`). Experience modifiers are not runtime stats; the projection builds them from the record.

## Decisions

1. **A dedicated state kind, `experienceBonus`, with tiers.** Extending `multiSelect` would need a dynamic option source, a set of allowed counts, and a count-to-bonus table on a state every fixed-option card also uses. A small dedicated kind states the rule directly and names no card.
2. **Store IDs, derive the bonus.** The value is `experienceIds`. The bonus comes from the tier whose `count` equals their number, as the project rule for permanent benefits requires (canonical selected IDs, no stored totals). The record's `experiences` are never rewritten.
3. **Projected, not a stat modifier.** `deriveCardExperienceBonuses` (`lib/card-runtime/experience-bonuses.ts`) lists the bonuses and `projectPlayerCharacterRecord` adds them where it already adds the level-up Experience bonuses. A card counts while active or while ownership keeps it in the Vault permanently, the same rule stat modifiers use.
4. **Experience existence is checked when choosing, not structurally.** The mutation refuses an ID the character does not have. Record validation only checks shape, because an Experience can be removed later in the Builder; the projection then ignores the missing ID and the rest of the choice stands. The control drops the missing ID from its draft, so the player sees an incomplete choice to correct.
5. **One bounded-choice control.** `MultiSelectControl` became `BoundedChoiceControl` (labelled options, allowed counts, an optional line stating what the draft grants). Vitality and Master of The Craft both use it.
6. **No record version change.** `addMissingCardStates` already gives a stored card the states its definition gained.

## Risks / Trade-offs

- **The dice interface reads the projected modifier**, so a roll that uses the Experience includes the bonus with no further change. Not verified in the browser.
- **Card text is in English**; the state label "Permanent Experience Bonus" is too, like every state label today. It is localized with the card content work.

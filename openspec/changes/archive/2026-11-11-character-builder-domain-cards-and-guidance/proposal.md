## Why

The Builder already saves two initial Domain Cards, but its two bare dropdowns hide the cards' rules and make a consequential choice hard to compare. Equipment has a similar gap: the choices are visible, while the SRD explanation of how starting weapons, armor, proficiency, and inventory work is not. The requested navigation should lead players through Class, Traits, Equipment, and Domain Cards in that order.

## What Changes

- Place Class → Traits → Equipment → Domain Cards consecutively after Getting Started; keep all other sections accessible and in their existing relative order.
- Replace the opaque initial Domain Card dropdown experience with a mobile-first, class-scoped review of the six eligible Level 1 cards (three from each Class Domain), showing complete canonical card rules before confirmation and clearly distinguishing preview from saved choices.
- Let players choose two distinct cards from either Domain, including two from the same Domain, while preserving the current canonical save, correction, assessment, and first-acquisition Loadout behavior.
- Add localized, on-demand “Rules & guidance” panels for Equipment and Domain Cards. Use the repository English SRD as the mechanical source; include the supplied shared-Domain coordination advice as optional table guidance, not an enforced rule.
- Explain starting weapon configurations, Spellcast access, Proficiency dice, armor thresholds/Armor Score/Slots, and the universal and Class-specific inventory without burying the selection controls under long text.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `player-character-initial-builder`: Navigation order, inspectable initial Domain Cards, and accessible on-demand creation-rule guidance.
- `character-creation-reference-data`: Localized Equipment and Domain guidance grounded in the English SRD, with stable Class-to-Domain eligibility and English card-text fallback.

## Impact

Builder navigation, Domain Cards and Equipment sections, localized creation guidance, card-catalog presentation, accessibility and responsive tests, and OpenSpec coverage. No character-record migration, new card mechanics, or change to later level-up Domain acquisition is planned.

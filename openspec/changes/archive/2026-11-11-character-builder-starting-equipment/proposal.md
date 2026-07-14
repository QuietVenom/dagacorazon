## Why

The Equipment section currently offers bare selectors and an opaque class preset: players cannot compare what a weapon or armor does, see the recommended loadout before accepting it, or see the guaranteed starting supplies and gold on their sheet. The next builder pass should make those choices understandable without changing the existing section structure or Daggerheart's rules.

## What Changes

- Present mobile-first, localized Equipment guidance and readable, selectable Tier 1 weapon and armor details, with persistent summaries of the current choices and their mechanical effects.
- Show the selected class's complete suggested weapon and armor loadout before the optional preset action; preserve manual choice and correction.
- Keep a compact, collapsible class recommendation and clear selected-item feedback. A secondary weapon may be owned alongside a two-handed primary, but cannot be equipped at the same time; the Character Sheet validates hand burden when the player equips it.
- Show and persist the universal starting supplies, one starting handful of gold, the chosen potion, the class-specific item, and any applicable spell carrier in the canonical character and Character Sheet. The sheet also keeps existing owned equipment visible, whether narrative-only or rules-bearing, with its available description and rule text.
- Separate inventory visibility from effect automation: preserve existing weapon, armor, and equipment projections, but do not add new consumption actions, healing workflows, generic active toggles, or new stat-effect mappings in this change.
- Validate all nine class suggestions and class-item pairs against the official character guides, and all mechanical details and eligibility against the English SRD. Keep guide/SRD discrepancies explicit rather than copying outdated statistics.
- Add focused validation, migration, interaction, localization, and responsive tests.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `player-character-initial-builder`: Make Equipment selection, recommendation, and guaranteed inventory visible and intelligible, including class-specific spell-carrier input.
- `character-creation-reference-data`: Verify the nine class equipment suggestions and universal starting items against primary sources, and resolve their localized presentation from canonical IDs.
- `player-character-canonical-state`: Persist player-correctable starting inventory and gold, migrate existing records safely, and project owned items into the Character Sheet without duplicating derived equipment statistics or inventing mechanics.

## Impact

Character Builder Equipment UI/copy, creation catalog and localized resources, record schema/upgrade/validation/commands/assessment/projection, Character Sheet inventory and gold display, and corresponding tests. No new service, route, or external dependency is anticipated.

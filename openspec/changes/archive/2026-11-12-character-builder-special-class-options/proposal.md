## Why

The Beastbound Ranger gains a companion at character creation, but the Builder offers no guided place to define it. The Character Sheet already has a companion model and panel, so players currently have to discover and populate that data later; the Builder also gives no clear indication of whether the companion is ready.

## What Changes

- Add a conditional, mobile-first Companion step for a character whose selected Foundation is Ranger: Beastbound. Let the player name and describe the animal, enter two Companion Experiences, describe its standard attack, and choose physical or magic damage while seeing the SRD-derived base profile and guidance.
- Reflect the same saved companion on the Character Sheet, using its existing companion panel/runtime rather than a second record or duplicate mechanics. The portrait is an optional visual placeholder in this change, not a required upload.
- Derive completion from meaningful required fields; save partial text without blocking navigation, and do not add a manual completion checkbox. Keep dormant companion data recoverable when Beastbound is temporarily deselected, without exposing its runtime for an ineligible character.
- Audit all core classes for comparable extras. Druid Beastform is an existing in-play mode, not a creation-time companion form; Seraph Prayer Dice and Guardian Unstoppable are in-play sheet features. Preserve their existing Sheet access and do not invent additional required Builder steps for them.

## Capabilities

### New Capabilities

- `character-builder-special-class-options`: Conditional class/subclass-specific creation steps, Companion readiness, and discoverability of existing in-play class extras.

### Modified Capabilities

- `player-character-initial-builder`: Add a conditional Companion navigation/progress node while preserving free navigation and the planned Class → Traits → Equipment → Domain Cards order.
- `ranger-companion-character-state`: Connect Builder-authored Companion identity and starting choices to the existing canonical Sheet profile and keep non-Beastbound runtime gated.

## Impact

Builder shell, assessment, copy, and section UI; existing `PlayerCharacterRecord.companion`, Ranger Companion projection/validation and Sheet panel; localized EN/ES/PT labels and mobile layout tests. No new persistence entity, external upload service, or adversary state.

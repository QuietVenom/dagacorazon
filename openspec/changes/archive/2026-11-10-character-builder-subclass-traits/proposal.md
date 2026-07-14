## Why

After choosing a Class, the Builder currently reduces Subclass selection to a compact dropdown and Traits to six bare value selectors. The player can save the correct canonical choices, but the flow does not provide enough rules context to compare the two Subclasses or understand and confidently assign the required Trait distribution.

## What Changes

- Turn initial Subclass selection into an informed choice between exactly the two Foundation branches belonging to the selected Class.
- Present each Subclass's official playstyle description, Spellcast Trait when present, and complete Foundation feature text before selection, while keeping Specialization and Mastery informational rather than initially acquired.
- Add the canonical SRD explanation for Agility, Strength, Finesse, Instinct, Presence, and Knowledge to the Traits step.
- Move Traits ahead of Heritage in the Builder navigation and show a live six-Trait summary so the player can see the current distribution while assigning modifiers.
- Present the selected Class's official suggested Trait distribution as an optional, explicit switch action.
- When suggested Traits are enabled, atomically apply the full valid distribution and temporarily disable manual assignment; when disabled, retain the current values and make every Trait correctable again.
- Replace unrestricted per-Trait value entry with a guided manual assignment for `+2`, `+1`, `+1`, and `-1`, deriving `+0` for the two remaining Traits and preventing duplicate Trait assignments.
- Keep incomplete and previously invalid records navigable and recoverable without persisting the switch, expanded-detail state, or completion counters.
- Preserve canonical English IDs and mechanics while localizing visible Builder labels and Trait guidance for English, Spanish, and Brazilian Portuguese, with existing English fallback for untranslated official card content.
- Leave starting weapons, starting Armor, starting inventory, and initial Domain Cards outside this change; they will be specified in subsequent Builder changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `player-character-initial-builder`: Replace compact Subclass and raw Trait controls with an informed, accessible, non-blocking Subclass-and-Traits authoring flow.
- `character-creation-reference-data`: Separate and validate Class-specific Trait recommendations and add localized canonical Trait guidance without duplicating Subclass card rules.

## Impact

- Affects the initial Class/Subclass and Traits Builder sections, their localized copy, responsive presentation, accessibility behavior, and component tests.
- Reuses canonical Class and Foundation definitions from the card catalog and Class Trait recommendations from the character-creation catalog.
- Extends localized character-creation content for Trait names, action examples, and descriptions.
- Reuses the existing canonical `PlayerCharacterRecord`, Foundation card instances, Trait fields, assessment, and atomic commands; no record schema migration or third-party runtime dependency is expected.
- Treats Demiplane only as a UX reference. The repository's English SRD and generated card catalog remain the rules authority.

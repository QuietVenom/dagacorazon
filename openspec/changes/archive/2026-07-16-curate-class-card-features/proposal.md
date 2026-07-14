## Why

The character sheet can resolve official cards, persist their mutable state, and execute the Touched subset, but the 24 features on the nine Class Cards remain almost entirely manual. Curating this representative family now provides useful class behavior while adding only the shared runtime and UI primitives proven necessary by official class rules.

## What Changes

- Curate every feature on the nine official Class Cards and explicitly classify it as `structured`, `partial`, or `manual`.
- Execute deterministic player-owned class mechanics, including resource costs, usage limits, stored dice, step dice, modes, rerolls, temporary modifiers, and card movement when the sheet owns the required state.
- Represent contextual, narrative, ally, adversary, Beastform, and other externally resolved consequences as partial or manual behavior without claiming automatic resolution.
- Add a small typed bridge between card actions and the existing dice roller so class features can request rolls and consume validated roll results without manual value re-entry.
- Add generic card-state controls and lifecycle transitions required by the curated class features.
- Show the automation level and source of class-derived modifiers, actions, and state on the mobile-first character sheet.
- Preserve official definitions in the catalog and persist only canonical references plus mutable character-owned state.

## Capabilities

### New Capabilities

- `character-card-feature-runtime`: Typed execution, roll integration, state operations, lifecycle behavior, and partial external results shared by curated card features.
- `class-card-features`: Curated automation contracts for all features on the nine official Class Cards.

### Modified Capabilities

- `character-card-sheet-ui`: Extend the sheet with roll-connected actions, generic state controls, modifier provenance, and clear structured/partial/manual presentation for class features.

## Impact

- Affects the card catalog generator and curated mechanics overrides for Class Cards.
- Extends card mechanic, action context, state operation, lifecycle, and runtime result types.
- Connects the existing dice roller and Character Sheet card panel through typed requests and results.
- Adds regression coverage for catalog validation, atomic runtime execution, lifecycle resets, persistence round-trips, and accessible mobile-first controls.
- Does not introduce adversary or ally state models, parse rules text into mechanics, model Beastforms or Ranger Companion data, or redesign unrelated sheet areas.

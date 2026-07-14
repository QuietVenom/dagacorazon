## Why

The canonical character record can now represent an incomplete build, but players still lack the reference data and interface needed to create or correct that build. Implementing the reference catalogs and initial Builder together provides one usable Level 1 creation flow while preserving unrestricted access to the Character Sheet.

## What Changes

- Add canonical Equipment IDs, localized Equipment lookup, structured Class Item choices, optional class Trait and Equipment presets, and declarative Tier-achievement and Advancement rules.
- Add a freely navigable initial Character Builder for identity, Class, Foundation Subclass, Ancestry, Community, Traits, Tier 1 Equipment, Experiences, and two Level 1 Domain Cards, with immediate persistence of each confirmed edit.
- Address characters by canonical UUIDv7 IDs so Builder and Character Sheet routes can open different characters independently in multiple browser tabs.
- **BREAKING** Advance `PlayerCharacterRecord` to a new schema version that requires a UUIDv7 `id` and adds `createdBy`, which is `null` without authentication and otherwise contains a valid user UUID. Existing schema-version-3 records receive a lossless local migration rather than being discarded.
- Create and replace canonical owned card and Equipment references atomically from Builder selections, without silently deleting unrelated later progression choices.
- Keep Character Sheet access available for partial or rules-invalid characters and provide reciprocal navigation between Builder and Sheet.
- Leave Level 2–10 progression UI, Mixed Ancestry composition, Multiclass selection, authenticated ownership enforcement, portrait uploads, and the final Inventory/Gold model to their dedicated increments.

## Capabilities

### New Capabilities

- `character-creation-reference-data`: Canonical, localized creation-time Equipment and Class Item catalogs, optional class presets, and declarative Tier and Advancement rules.
- `player-character-initial-builder`: The accessible, responsive, freely navigable Level 1 Builder flow backed directly by a canonical partial character record.

### Modified Capabilities

- `player-character-canonical-state`: Require UUIDv7 character identity, add nullable UUID `createdBy`, and derive initial Equipment validity from the canonical creation reference data.
- `character-card-persistence`: Migrate supported schema-version-3 records to the new identity shape and preserve UUID ownership metadata in portable JSON and local storage.
- `character-card-loadout`: Materialize initial card selections as canonical owned instances and place the two initial Domain Cards without Recall cost.
- `character-card-sheet-ui`: Address the Sheet by character ID and keep reciprocal Builder navigation available for incomplete characters.

## Impact

- Affects the canonical character schema, migration and local repository boundary, card acquisition helpers, Equipment resource adapters, card-catalog Class Item parsing, assessment rules, and import/export validation.
- Adds dynamic App Router pages for character-specific Builder and Sheet views while keeping server page shells outside the smallest required client persistence boundary.
- Adds Builder components, localized copy, accessible selection controls, responsive states, and targeted catalog, migration, assessment, persistence, routing, and interaction tests.
- Uses the existing `uuid` dependency for UUIDv7 generation and UUID validation; this change introduces no database, login session, server mutation, or authorization behavior.

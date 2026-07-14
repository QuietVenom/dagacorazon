## Context

`EquipmentSection` currently renders three Tier 1 selectors, the potion and class-item selectors, and an optional class-preset button. Equipment choices are canonical IDs in `creation.equipment` and equipped instances in `record.equipment`; the Character Sheet currently lists only those equipment instances. There is no canonical general-inventory or gold field. The English SRD in `content/daggerheart-srd/v1.0/02-character-creation.md`, `equipment/weapons.md`, `equipment/armor.md`, and `equipment/loot.md` defines the starting rules. The nine class-specific equipment recommendations and class items come from Darrington Press's [Character Sheets and Guides (May 21, 2025)](https://www.daggerheart.com/wp-content/uploads/2025/05/Character-Sheets-and-Guides-Daggerheart-May212025.pdf), not the class chapters of the SRD; `definitions.json` already maps those recommendations to stable IDs.

The guide's Warrior Longsword damage is `d8+3`, while the repository's English SRD Tier 1 Longsword is `d10+3`. This change keeps the recommended *item ID* but displays and calculates the current SRD definition, consistent with the existing initial-builder spec. Demiplane screenshots are interaction references, not a source of mechanics or a layout to clone.

## Goals / Non-Goals

**Goals:** Keep the existing Builder navigation and structure; make recommendations and selected equipment comprehensible on mobile and desktop; grant and display universal starting supplies and one handful of gold; make the inventory and gold player-correctable; show the complete owned equipment list and available rule text on the Character Sheet; cover all nine classes and all three locales.

**Non-Goals:** General shopping, prices, loot management, automated potion consumption or healing, GM-approved custom inventory, Tier 2–4 acquisition, new item-specific stat automation, generic activation controls, broad equipment rebalancing, or redesign of the whole Character Sheet. Domain Cards remain their own section.

## Decisions

1. **One canonical equipment catalog.** Resolve names, damage, traits, range, burden, armor thresholds/score, and features from existing equipment IDs. English resources own mechanics; locale files own presentation with English fallback. The recommendation panel lists the primary, optional secondary, and armor with the same detail component as manual choices; applying the existing preset remains an explicit, reversible action. Do not copy statistics into `definitions.json` or invent a second equipment catalog. Existing `BuilderSelect` remains the selection primitive, complemented by nearby item details rather than a new search/table system.

2. **Selection feedback is immediate.** The Equipment section is organized as compact stacked groups: starting rule summary; collapsible suggested loadout; weapons; armor; starting inventory. A selected weapon has a visible summary of trait, range, proficiency-aware damage, type, burden, and feature, with the category beside its name; selected armor has base and current thresholds, Armor Score, and feature. Present important values before selection using a preview of the focused/selected catalog item, not only after selection. At phone width, each group and preview stacks in one column; wider screens can pair selector and detail. Do not render a feedback container when it has no relevant messages. Highlight the chosen potion card instead of repeating its name in a separate status line. Magic-damage weapons explain their Spellcast requirement.

   Starting Equipment selections establish possession. The SRD starts with a chosen primary and armor equipped, so keep that behavior, but allow an additional selected secondary to remain owned and unequipped while a two-handed primary occupies both hands. Changing from a one-handed to a two-handed primary unequips, but does not delete, the secondary. Assessment validates the secondary's Tier 1 category and requires one for a one-handed primary; it does not flag a stored secondary merely because the primary uses two hands. The Character Sheet rejects only an attempted simultaneous equip that exceeds the SRD's two-hand maximum, with a visible localized error and no state mutation. This change does not expand the SRD's two additional inventory-weapon limit or allow carrying armor as an inventory weapon.

3. **Universal inventory has owned state; choices stay single-source.** Introduce a versioned, bounded canonical collection for the three guaranteed supplies (torch, 50 feet of rope, basic supplies) and a separate player-correctable gold balance initialized to one handful. Gold is a resource, not a fourth inventory item. The chosen potion and class item remain sourced from their existing creation selections and are composed into the Character Sheet's inventory display, avoiding duplicate persisted choices. A short optional spell-carrier description is stored separately for classes whose official guide requests it (Bard and Wizard); it is narrative, not mechanical, and appears in inventory when entered. The player can correct/remove guaranteed supplies and gold after initialization; merely revisiting Equipment or reapplying a class preset never re-grants them. Gold display uses SRD handful/bag/chest terminology, but this scope only grants the first handful and allows bounded correction rather than introducing economy transactions.

   The sheet composes these starting entries with every existing owned `record.equipment` instance (including non-weapon items already present in a character), deduplicating by canonical source/instance. Catalog-backed entries show localized name and available description or rule text; narrative supplies and Class Items show their known label without a fabricated mechanical description. Equipped primary/secondary weapons and armor retain their existing equipped state. A potion, narrative object, or relic does not acquire a new generic `active` toggle merely because a reference UI shows one.

4. **Visibility is not activation.** Treat a torch or class keepsake as narrative inventory; show a Minor Health Potion's `1d4` HP rule and a Bolster Relic's `+1` Strength rule when such an item is owned, but do not add item-specific buttons or infer that a potion was consumed, healing happened, or a relic's effect was activated from its presence in a list. Preserve any already-supported canonical equipment projections (especially equipped weapons/armor and existing generic effects) unchanged. Later work may review owned-item activation, consumption, and stat effects individually against the SRD and the sheet's player-confirmation boundary. The current change is about reliable possession and readable rules, not a new automation engine.

5. **Versioned, idempotent upgrade.** A new record version initializes exactly one of each guaranteed supply and one handful. An upgrade from version 6 adds these once, with no guessed potion, class item, or spell carrier. Subsequent loads never replenish a deleted supply or spent gold. Preserve existing equipment selections and instances. Schema validation accepts partial builds, rejects malformed inventory/gold state, and assessment continues to count only explicit potion and class-item choices as pending; guaranteed grants are not extra required clicks.

6. **Source audit as part of the change.** Confirm each row of `definitions.json` against its class-guide page and that each ID resolves to the English SRD's Tier 1 category/burden/feature and allowed weapon shape. Confirm all nine pairs of class items against the SRD class chapter and guide. Record any guide/SRD mismatches (including the Warrior Longsword) in a short audit note; do not import guide statistics over SRD data. The official guides identify spell-carrier prompts only for Bard and Wizard.

| Class | Guide page | Suggested primary / secondary / armor |
| --- | ---: | --- |
| Bard | 2 | Rapier / Small Dagger / Gambeson |
| Druid | 6 | Shortstaff / Round Shield / Leather |
| Guardian | 8 | Battleaxe / none / Chainmail |
| Ranger | 11 | Shortbow / none / Leather |
| Rogue | 13 | Dagger / Small Dagger / Gambeson |
| Seraph | 15 | Hallowed Axe / Round Shield / Chainmail |
| Sorcerer | 17 | Dualstaff / none / Gambeson |
| Warrior | 19 | Longsword / none / Chainmail |
| Wizard | 21 | Greatstaff / none / Leather |

## Risks / Trade-offs

- **Historical records lacked inventory/gold:** the version-6 upgrade cannot know whether the player tracked supplies off-app. Add the one-time SRD starting grant only; never infer later transactions, and allow immediate correction.
- **Guide statistics differ from SRD:** showing guide numbers would conflict with attack projection. Use the English SRD definition and explain the provenance in the audit.
- **Spellcast may not yet be selected:** keep magic weapons inspectable but make the requirement explicit and assess/guard final eligibility from the selected Foundation; do not substitute a spellcast source. Preserve previously stored now-invalid choices for correction.
- **Inventory presentation could diverge from creation fields:** compose potion/class item from existing IDs instead of storing duplicate inventory entries, and test class changes and reloads.
- **Rules-bearing items may look actionable even when they are not:** label rule text as reference, reserve buttons for existing supported actions, and never imply that list presence alone confirms a potion use or a new item effect.

## Migration Plan

Add a versioned record upgrade and strict validator; initialize grants for new records and upgrade version-6 records exactly once. Keep the existing saved-record import/export path and test round trips before enabling the new UI. If rollback is needed after writing version-7 records, restore the previous application version only together with a compatible record reader or export a backup first; older readers cannot safely consume an unknown schema version.

## Open Questions

None blocking. This proposal deliberately leaves GM-approved ad hoc inventory, gold transaction mechanics, potion consumption, and additional item-effect automation for a separate scope.

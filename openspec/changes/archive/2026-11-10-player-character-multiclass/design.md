## Context

`PlayerCharacterRecord` version 5 stores two current Advancement slots per attained Level and already has a partial Multiclass shape, but an Advancement does not identify which printed Tier option it marks. Assessment therefore groups marks by the Tier of the ledger Level where the player made the choice. That approximation cannot represent the SRD rule that an unmarked option from a lower Tier remains available later: a Level 8–10 character can still spend the Tier 3 Proficiency opportunity and separately spend the Tier 4 opportunity.

The current Builder authors Proficiency as a two-point option but deliberately disables Multiclass. Projection follows only the primary Foundation branch when validating Subclass upgrades and can project more of a secondary Class than the SRD grants. The shared dice interface already defines the desired Spellcast behavior: choose a Foundation source for each roll, recommend a unique highest modifier, and reserve automatic highest-value resolution for reviewed non-roll expressions.

## Goals / Non-Goals

**Goals:**

- Preserve the source Tier of every Advancement mark and allow legal unused lower-Tier options to be taken at a later Level.
- Make Tier 3 and Tier 4 Proficiency distinct two-point opportunities.
- Author Multiclass incrementally as secondary Class, one Domain, and one Foundation while keeping partial and invalid state correctable.
- Derive two independent Subclass branches and apply the finite source-Tier upgrade opportunities to either legal branch.
- Project only the secondary Class Feature, selected Domain access, secondary Foundation features, and Spellcast source.
- Keep Builder, Character Sheet, assessment, ownership, and portable JSON on one canonical record.

**Non-Goals:**

- Adding third-party Classes, Domains, cards, or text shown in external examples.
- Granting a secondary Hope Feature, starting Evasion, starting Hit Points, Class Items, suggested Traits, or starting Equipment.
- Persisting a global Spellcast preference or automatically choosing the highest source for a Spellcast Roll.
- Reproducing Demiplane's visual design or progress-counter implementation.
- Introducing a hard-coded `multiclassMeansNoMastery` flag; the normal Mastery limit must derive from consumed source-Tier options.

## Decisions

### Persist Advancement source Tier

Every non-null Advancement selection will persist `sourceTier`. The ledger Level remains when the choice was made; `sourceTier` identifies which Tier's printed mark was consumed. A choice is confirmable only when its source Tier is defined for that Advancement, is no higher than the ledger Level's Tier, and still has a mark available.

This explicit provenance is preferred over cumulative counters because Subclass/Multiclass exclusion applies to a specific Tier option. It is also preferred over silently assigning the oldest available Tier because a player correcting an advanced build must be able to control which opportunity remains unused.

### Declare marks by source Tier

Character-creation reference data will replace the ambiguous single `limitPerTier` interpretation with source-Tier availability. One-point options declare their canonical marks for Tiers 2, 3, and 4; Subclass, Proficiency, and Multiclass begin in Tier 3. Proficiency declares one mark in Tier 3 and one in Tier 4, each with slot cost two. Multiclass declares its Tier 3 and Tier 4 options but remains once per character.

Selectors will show the source Tier when more than one eligible mark of the same kind is available. Assessment will count consumption by `(kind, sourceTier)`, not by the Tier of the ledger Level.

### Evolve the record to schema version 6

Version 6 makes `sourceTier` required on every persisted Advancement. Version 5 records will migrate each existing selection to the Tier of its ledger Level. This preserves the interpretation under which the record was previously accepted and does not invent use of an older option. After migration, the player can freely replace the source Tier through the Builder.

The migration will retain partial Multiclass fields and card instance IDs. Invalid downstream selections remain stored and are reported by assessment.

### Treat a two-point selection as one object

Proficiency and Multiclass remain one object in either ledger slot. Their derived cost covers the other slot; no duplicated selection or persisted covered flag is introduced. A Level cannot contain another Advancement alongside either option.

### Build Multiclass through focused partial commands

The Multiclass editor will first create the two-point Advancement with its `sourceTier`, then allow the secondary Class, Domain, and Foundation subchoices to be saved independently. Each command validates the subchoice it confirms and may leave the parent pending. Changing an earlier subchoice will not silently delete a later one; incompatible retained values become invalid and remain replaceable or clearable.

Class and Foundation choices materialize canonical always-owned card instances referenced by the Advancement. Reconfirming an unchanged definition reuses the existing instance and state. Clearing or replacing removes an unreferenced materialized instance atomically.

### Derive branch-local Subclass progression

The primary Foundation and, when complete, the Multiclass Foundation establish two independent branches. A Subclass Advancement names the concrete next card and therefore its branch. It is valid only when its tier is the next missing tier for that branch.

Subclass/Multiclass crossing is evaluated by `sourceTier`:

- a Subclass Advancement consumes that source Tier's upgrade and crosses out Multiclass for the same source Tier;
- Multiclass consumes its source Tier's option, crosses out that source Tier's unused Subclass upgrade, and crosses out every other Multiclass option;
- the remaining source-Tier Subclass upgrade may target either branch when its next card is legal.

With the official Level 1–10 opportunities, this yields one Foundation plus one Specialization branch after Multiclass and no Mastery. Imported contradictory selections remain correctable but invalid.

### Project only SRD-granted secondary capabilities

A complete valid Multiclass contributes:

- the secondary Class Feature;
- access to exactly the selected secondary Domain;
- the selected Foundation and its features;
- its Foundation Spellcast source, if declared.

It does not contribute the secondary Hope Feature or the secondary Class's starting statistics and creation options. Domain Card eligibility from the selected secondary Domain remains capped at half the acquisition Level rounded up.

### Keep Spellcast selection contextual

Projection returns every valid Foundation Spellcast source with Foundation and Trait provenance. The existing shared dice selector chooses per roll; a unique highest source is only the default recommendation. Reviewed non-roll expressions such as a Spellcast-derived token capacity continue to use the highest resolved source without opening the roll selector.

### Keep UI state derived

The Level panel derives parent and child completion from stable requirement nodes. It does not persist crossed-out flags, branch ranks, completed counts, or a selected Spellcast source. Multiclass substeps, source-Tier choices, conflicts, replace/clear controls, and reciprocal Character Sheet navigation remain accessible on mobile and by keyboard.

## Risks / Trade-offs

- **[Schema migration changes every Advancement object]** → Add a deterministic version-5 migration, round-trip fixtures, and validation that rejects missing or invalid `sourceTier` only after migration.
- **[Changing an early Class can invalidate many later cards]** → Preserve all known selections and ownership, report exact dependency conflicts, and require explicit correction.
- **[Source Tier may be confused with acquisition Level]** → Label both in types and UI, and test Level 8 choices that consume Tier 3 marks.
- **[Branch logic can accidentally grant Mastery]** → Derive the next card per branch and exhaust source-Tier upgrade marks rather than applying a name-based cap.
- **[Secondary Class projection can over-grant creation benefits]** → Build an explicit Multiclass projection contract and regression-test the absence of Hope Feature and starting-stat contributions.
- **[Two-point partial Multiclass can make a Level look unexpectedly incomplete]** → Count its three subrequirements explicitly while treating the second Advancement slot as covered.

## Migration Plan

1. Extend reference data and types with source-Tier marks.
2. Add version-5 to version-6 migration and update the canonical reference character and fixtures.
3. Update assessment, projections, and commands before enabling the UI.
4. Enable source-Tier selectors and Multiclass subchoice authoring.
5. Add Character Sheet projections and full regressions.

Rollback can restore version-5 readers while retaining a compatibility parser that removes `sourceTier`; no database migration exists yet. Exported version-6 JSON must not be silently accepted by an older client without an explicit compatibility path.

## Open Questions

None. The SRD rules and player-favorable Spellcast adjudications needed for this increment are resolved.

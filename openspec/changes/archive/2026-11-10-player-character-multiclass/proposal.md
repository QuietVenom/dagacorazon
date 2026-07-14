## Why

The canonical progression model already stores partial Multiclass selections, but the Builder cannot author them and the current Advancement limit model loses which Tier's printed option was consumed. This prevents the SRD's Multiclass flow, two independent Subclass branches, and carried-forward Proficiency opportunities from being represented faithfully and corrected freely by the player.

## What Changes

- Implement Multiclass as an editable two-point Advancement composed of one secondary Class, exactly one of that Class's Domains, and one of its Foundation Cards.
- Project the secondary Class Feature, chosen Domain access, Foundation features, and additional Spellcast source without granting the secondary Hope Feature or replacing the primary Class.
- Track which Tier's Advancement option each selection consumes so unused options from a lower Tier remain available later.
- Correct optional Proficiency progression: one two-point opportunity from Tier 3 and one from Tier 4, each adding `+1` Proficiency and remaining usable in a later eligible Level while unmarked.
- Enforce Multiclass as once per character, cross out the unused Subclass-upgrade option from the same source Tier, and make every other Multiclass option unavailable.
- Treat the primary and Multiclass Subclasses as independent Foundation → Specialization → Mastery branches while applying the shared finite upgrade opportunities. A remaining upgrade can target either legal branch; ordinary Multiclass progression through Level 10 cannot produce Mastery.
- Keep incomplete and downstream-invalid Multiclass or Advancement selections persisted and editable while deriving subrequirements, conflicts, and counts.
- Preserve per-roll Spellcast source choice in the shared dice interface; use the highest available Spellcast trait only for reviewed non-roll numeric derivations.

## Capabilities

### New Capabilities

- `player-character-multiclass`: Author, assess, project, edit, and present the complete Multiclass selection and its interaction with both Subclass branches and Spellcast sources.

### Modified Capabilities

- `character-creation-reference-data`: Represent Advancement options by source Tier, including carried-forward marks and the Tier 3 and Tier 4 Proficiency opportunities.
- `player-character-canonical-state`: Persist Advancement source-Tier provenance and Multiclass subchoices without persisting derived crossings, ranks, counts, or Spellcast selections.
- `player-character-level-progression`: Offer legal unmarked Advancements from the current or lower Tier, apply their source-Tier limits and exclusions, and correct Proficiency carry-forward behavior.

## Impact

- Evolves the versioned `PlayerCharacterRecord` progression selection shape and its import validation/migration.
- Updates character-creation reference data, assessment, projection, Builder commands, progression UI, and Character Sheet projections.
- Replaces the deferred Multiclass Builder option with an accessible, partially completable flow.
- Requires regression coverage for source-Tier marks, two-point Advancement budgets, both Multiclass orders across Tiers, Subclass branch upgrades, secondary Class projection, Domain eligibility, Spellcast provenance, persistence, and mobile/desktop interaction.
- Adds no third-party Classes or rules content; Demiplane examples are UX evidence only.

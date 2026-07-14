## Why

The guided Level Up flow accepts invalid Trait and Experience progression, omits School of Knowledge card grants and Multiclass domain choices, and can produce 13 Hit Points. Passing UI tests and archiving the earlier change did not establish SRD compliance across all nine core classes; rules, selectors, commands, assessment, and projection need one consistent acquisition context.

## What Changes

- Separate source-Tier Advancement checkbox consumption from Trait marks, which reset at Levels 5 and 8 regardless of the source Tier spent.
- Restrict Experience improvements and Domain acquisitions to sources available at the edited Level; use shared eligibility in selectors and commands.
- Add independent, correctable Domain Card choices for School of Knowledge Prepared, Accomplished, and Brilliant, without charging Advancement points or replacing the normal Level card.
- Include eligible Multiclass-domain cards in normal, additional, and feature-granted acquisitions, with the half-Level ceiling and source acquisition chronology.
- Enforce the SRD maximum of 12 Hit Points and Stress in resolved capacity and resource operations, and prevent ineffective capacity Advancements at the cap.
- Preserve player intent through correction, reload, Class changes, and lowering/restoring Levels; introduce a versioned canonical grant-reference shape without inventing past choices.
- Add a sourced verification matrix for all nine classes, with boundary, Subclass, Multiclass, and migration regressions alongside focused UI checks.

## Capabilities

### New Capabilities

None. Extend the existing progression and canonical-state contracts.

### Modified Capabilities

- `player-character-level-progression`: Correct Trait windows and acquisition eligibility; expose feature-granted cards and consistent Multiclass choices; verify Level Up rules across the core classes.
- `player-character-canonical-state`: Store source-linked grant choices, derive requirements and bounded capacities, and preserve existing records through migration and corrections.

## Impact

Touches the creation catalog, card definitions for the three Wizard grants, progression commands, assessment, projection, record types/validation/upgrades, dormant progression handling, shared stat/resource resolution, and Builder creation/Level Up card selectors. UI labels and errors require English, Spanish, and Brazilian Portuguese. Existing card placement/Loadout/Vault rules remain authoritative. No new service, dependency, combat automation, or unrelated UI redesign is proposed.

## Why

The Level Up section does not tell the player what a Level grants or in which order to take it, and its counters are misleading. A Level 2 character shows "1/5" before the player has done anything, because the automatic Proficiency increase is counted as a completed requirement. A Beastbound Ranger never sees the two things the SRD says the Companion gains on level up (a training option every Level, and a new Experience whenever the Ranger gains one); training can only be taken from the Character Sheet and the extra Companion Experience cannot be taken at all. The per-Tier Advancement limits are enforced but never shown, so the player discovers them only through a rejected choice.

## What Changes

- Present each Level as the SRD's four ordered steps (Tier Achievements, Advancements, Damage Thresholds, Domain Cards) with a short explanation of each and an on-demand Rules & guidance module containing the SRD leveling text.
- **BREAKING (counters):** Automatic gains (Proficiency at Levels 2, 5, and 8; +1 damage thresholds every Level; cleared Trait marks at Levels 5 and 8) are shown as "Automatic" rows and no longer count toward a Level's completed/total. A fresh Level 2 reads 0/4, or 0/6 for a Beastbound Ranger.
- Show every Advancement option available at the Level with its SRD description and its used/limit marks for the Tier whose slot it consumes (for example "Increase Traits 0/3"), and explain why an exhausted or excluded option cannot be taken.
- Add the Companion's level-up steps to Level Up for a Beastbound Ranger: one training option per Level, the extra options from Expert Training and Advanced Training, and a new Companion Experience at Levels 2, 5, and 8. They count toward the Level and stay editable from the Character Sheet.
- Show official Experience examples beside the Tier Experience and Companion Experience inputs as inspiration.
- Make the Level list and the steps usable on a phone: one Level open at a time, a counter per step, and no horizontal scrolling.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `player-character-level-progression`: Level Up presents SRD steps, guidance, automatic gains, and visible Advancement limits; automatic gains leave the counters.
- `player-character-canonical-state`: Assessment no longer reports automatic gains as requirement leaves and adds Companion level-up requirements for a Beastbound Ranger.
- `ranger-companion-character-state`: The Companion gains an Experience at each Tier Achievement and its training is assigned per Level through the Builder.

## Impact

Assessment requirement tree and its counters, Ranger Companion record (Experiences beyond the starting two; hidden-Level handling), Level Up Builder section and copy in en/es/pt-BR, the Companion panel on the Sheet where it states the training budget, and their tests. The Advancement slot data in `resources/character-creation/definitions.json` already matches the SRD sheet limits and does not change. No rule in the SRD is altered.

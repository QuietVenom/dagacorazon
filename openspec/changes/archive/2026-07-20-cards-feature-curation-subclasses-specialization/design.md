## Context

The repository has a definition-driven card catalog with a generator-verified audit table for Class features, a pure card runtime with declared states and lifecycle events, the Ranger Companion auxiliary aggregate whose Training budget is already resolved from Level and active cards, versioned persistence, and a mobile-first cards panel governed by the Player Mark Ownership rule (every declared state on an active card is player-correctable; only Vault cards render read-only).

The 48 advanced Subclass features (24 Specialization, 24 Mastery) are untouched generator defaults: all `manual`, no rationale, no mechanics. The confirmed tier model (validated against the official Divine Wielder card) is that both tiers amplify the Foundation kit: their executable core is a deterministic numeric increment to state the sheet already owns, while dice manipulation and narrative amplifications stay with the player.

## Goals / Non-Goals

**Goals:**

- Complete explicit, generator-verified boundary audits of all 24 Specialization and all 24 Mastery features.
- Automate the deterministic amplifications through aware resolvers: usage limits (Devout, Virtuoso, Reliable Backup), Companion Training budget (Expert Training +1, Advanced Training +2), stat bonuses (Unrelenting +2 thresholds, Undaunted +3 thresholds, Ascendant +4 Severe, Fleeting Shadow +1 Evasion, Conjure Shield Hope-conditioned Proficiency to Evasion), Rally Die size (Epic Poetry d10), and the once-per-rest Perfect Recall reduction.
- Make owner-confirmed costs and player-owned modes executable while external consequences remain guidance, including the Mastery modes Prioritized (Nemesis), Charged (Arcane Charge), Cloaked via Vanishing Act, and Transcendence's selected benefits.
- Make stored-result states player-correctable in the UI so manual dice rules can be applied by hand.
- Keep the sheet free of adversary, ally, and positional state.

**Non-Goals:**

- No generic cross-card `featureModifier` primitive; the amplification count across both tiers stays small enough for aware resolvers.
- No Ancestry, Community, or Domain curation.
- No character creation, level-up acquisition, or automatic card acquisition (Accomplished and Brilliant stay manual).
- No dice-roller changes for variable die sizes (Rise to the Challenge stays guidance).
- No Tag Team or party-level downtime modeling (Camaraderie and Martial Preparation's ally grants stay manual).
- No record version bump; new states persist through the existing declared-state mechanism.

## Decisions

### 1. Amplifications through aware resolvers, not a new primitive

Each amplification lives where its base value is already resolved: the Companion Training budget resolver adds 1 for Expert Training and 2 more for Advanced Training when those cards are active; usage-limit evaluation consults active cards for Devout (Sparing Touch 2 per Long Rest), Virtuoso (each Gifted Performer song 2 per Long Rest), and Reliable Backup (Contacts Everywhere 3 per session); Rally Die resolution consults Epic Poetry for the d10 step; stat bonuses use existing `statModifier` mechanics (Conjure Shield conditioned on `characterResource` Hope ≥ 2); Perfect Recall applies through the existing recall flow as a confirmed once-per-rest reduction. Roughly a dozen concrete cases across both tiers still do not justify a schema primitive; each is tested at its resolver and listed in the audit tables.

### 2. The dice-manipulation line stays player-side

Devout's extra Prayer Die, Weapon Specialist's secondary die and rerolls, Rise to the Challenge's d20 Hope Die, Sacred Resonance's matching-dice doubling, Elemental Dominion's Earth checks, and Honed Expertise's outcome all resolve on real dice the player controls. The sheet renders official text, requests rolls where an action exists (Honed Expertise's d6), and never applies a result without confirmation. `storedResults` states carry the same player-correction affordance as usage counters, per the Player Mark Ownership rule in `AGENTS.md`.

### 3. Owned modes never store external identity

Nemesis's Prioritized, Arcane Charge's Charged, Vanishing Act's Cloaked, and Ranger's Focus all follow one pattern: the sheet stores only the owner's mode with its lifecycle window (until rest, until a roll with Fear, one at a time); the creature or context it refers to lives with the player and GM. Confirmed linked transforms (Nemesis's Hope/Fear swap, Arcane Charge's +10 damage) reuse the completed-roll transformation machinery with provenance. Transcendence persists its two selected benefit IDs and projects sourced modifiers until the next rest, mirroring the Beastform selection pattern without a new aggregate.

### 4. Confirmed costs reuse existing trigger and resource machinery

The Specialization set (Warden's Protection, Partners-in-Arms, Natural Evasion, Elemental Aura, Dark Cloud, Eloquent, Contacts Everywhere) and the Mastery set (Loyal Protector, Defender, Apex Predator, Thrive in Chaos, Loyal Friend) are ordinary actions with existing primitives: resource costs, usage states, roll requests, and external guidance instructions. Loyal Friend is Companion-integrated: once per Long Rest, after explicit confirmation, it mutates only the chosen owner or Companion resource, atomically. No new trigger-context inputs are required (the documented `triggerFor` fixed-value debt is not activated).

### 5. Partial classifications avoid fabricating state

Act of Reprisal, Elusive Predator, Battle-Bonded, Maestro, Adrenaline, Ethereal Visage, Camaraderie, Martial Preparation's party grants, Reliable Backup's contact benefits, and area/aura effects remain guidance text attached to executable own costs where those exist. No target, ally, condition, or position is stored.

## Risks / Trade-offs

- [Aware resolvers couple systems to specific card IDs] -> Acceptable at this scale; each amplification is tested at its resolver and listed in the audit tables. Revisit as a primitive only if a later tier multiplies the pattern.
- [Editable stored results could be abused to fabricate dice] -> Same trust model as every other player-owned mark; bounds are validated (face range, capacity).
- [Amplified limits must not double-refresh or strand negative availability] -> Limits are evaluated at consumption and refresh time from active cards; regression tests cover each amplifier present, absent, and deactivated mid-rest.
- [Perfect Recall interacts with the loadout Recall flow] -> Implemented as an optional confirmed reduction in the existing recall command with a once-per-rest usage state, never auto-applied.
- [Two-tier scope grows the change] -> Both tiers share the same resolvers, audit mechanism, UI surfaces, and QA pass; splitting them would duplicate that work. Tasks stay grouped per tier so progress remains legible.

## Migration Plan

1. Curate Specialization definitions and audit table; extend resolvers and tests.
2. Curate Mastery definitions and audit table on the same resolvers; add the owned-mode and Transcendence machinery.
3. Wire UI surfaces once for both tiers, then run the combined regression and visual QA pass.
4. Update `resources/cards/README.md` marking both TODOs done.

## Open Questions

None. The dice-manipulation and progression boundaries were explicitly confirmed against the official Divine Wielder reference; Tag Team and party downtime stay out of scope until a table-level model exists.

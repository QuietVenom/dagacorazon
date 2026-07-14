## Why

The 24 Specialization and 24 Mastery features on the 36 advanced Subclass Cards are still generator-default `manual` with no individual review, so players get no automation even for fully deterministic owned state such as Sparing Touch's extra use, permanent threshold bonuses, or the Companion's extra Training options. These are the next two recommended mechanical iterations in `resources/cards/README.md`, and the confirmed tier model — Specialization and Mastery amplify the Foundation kit — gives one bounded rule for both, so curating them together avoids re-touching the same resolvers twice.

## What Changes

- Audit all 48 advanced Subclass features (24 Specialization, 24 Mastery) against the canonical SRD and the Character Sheet automation boundary, recording `structured`, `partial`, or intentional `manual` coverage in explicit generator-verified tables, mirroring the archived Class audit.
- Automate only deterministic numeric amplifications of player-owned state, implemented as aware resolvers without a generic cross-card modifier primitive:
  - Specialization: Devout raises Sparing Touch to 2 uses per Long Rest, Expert Training raises the Companion Training budget by 1, Unrelenting adds +2 to damage thresholds, Conjure Shield adds Proficiency to Evasion while Hope is 2 or greater, and Perfect Recall offers a once-per-rest Recall Cost reduction of 1.
  - Mastery: Undaunted adds +3 to damage thresholds, Ascendant adds +4 to the Severe threshold, Fleeting Shadow adds +1 Evasion, Virtuoso raises Gifted Performer songs to 2 uses each per Long Rest, Reliable Backup raises Contacts Everywhere to 3 uses per session, Epic Poetry raises the Rally Die to d10, and Advanced Training raises the Companion Training budget by 2 more.
- Make owner-confirmed costs and player-owned modes executable with external consequences kept as guidance: the Specialization set (Warden's Protection, Partners-in-Arms, Natural Evasion, Elemental Aura, Dark Cloud, Eloquent, Contacts Everywhere) plus the Mastery set — Nemesis (2 Hope, Prioritized as an owned mode without adversary identity), Vanishing Act (Stress to Cloaked), Loyal Protector, Defender, Apex Predator, Thrive in Chaos, Arcane Charge (owned Charged mode with confirmed entry, linked +10 damage transform, rest cleanup), Transcendence (once per Long Rest with two selected sourced benefits until next rest), Loyal Friend (once per Long Rest confirmed redirection marking only owner or Companion state), and Honed Expertise (confirmed d6 roll request before a free Experience use).
- Keep dice manipulation player-side as visible guidance: Devout's extra Prayer Die, Weapon Specialist's secondary die and Slayer Dice rerolls, Rise to the Challenge's d20 Hope Die, Sacred Resonance's matching-dice doubling, and Elemental Dominion's Earth die checks are not executed by the sheet.
- Make stored results (Prayer Dice) player-correctable in the UI, consistent with the existing usage-counter correction controls and the Player Mark Ownership rule in `AGENTS.md`.
- Record intentional `manual` classifications with rationales: Accomplished and Brilliant (card acquisition is deferred progression work), Regenerative Reach, Fueled by Fear, Have No Fear, and Power of the Gods (they amplify features that are themselves intentional manual or pure situational damage), Camaraderie (Tag Team is table-level state), Martial Preparation's party grants (ally state), Maestro's ally benefit, Adrenaline's condition context, Ethereal Visage's GM Fear interaction, Act of Reprisal's adversary memory, and the situational Evasion of Elusive Predator and Battle-Bonded.
- Update `resources/cards/README.md` after verification: mark both `cards-feature-curation-subclasses-specialization` and `cards-feature-curation-subclasses-mastery` done and identify Ancestry curation as the next mechanical iteration.

## Capabilities

### New Capabilities

- `specialization-subclass-card-features`: Define the curated automation boundary and canonical behavior for the 24 Specialization features of the 18 Subclass Cards, including the aware-resolver amplification pattern.
- `mastery-subclass-card-features`: Define the curated automation boundary and canonical behavior for the 24 Mastery features, including owned modes without external identity (Prioritized, Charged, Transcendence benefits) and the Companion budget and redirection extensions.

### Modified Capabilities

- `ranger-companion-character-state`: The Training budget resolution gains the Expert Training (+1) and Advanced Training (+2) amplifications, and Loyal Friend adds a confirmed once-per-Long-Rest redirection that mutates only owner and Companion state.
- `character-card-feature-runtime`: Usage-limit and stat resolution must support sourced amplifications from active Specialization and Mastery cards (per-Long-Rest and per-session limits, thresholds, conditional Evasion, Rally Die size) without a generic modifier primitive.
- `character-card-sheet-ui`: Stored-result states become player-correctable controls, and advanced-tier actions, owned modes, and amplified values surface through the existing generic controls with provenance.
- `character-card-persistence`: Persist the new declared advanced-tier states (usage counters, modes, and Transcendence benefit selections) by canonical IDs; no record version change is expected.

## Impact

Affected: card catalog generation and the audit tables in `scripts/generate-card-catalog.mjs`, Specialization and Mastery definitions in `resources/cards/definitions/subclasses.json`, pure runtime resolution in `lib/card-runtime.ts` and `lib/ranger-companion.ts`, the cards panel UI in `components/character-cards-panel.tsx`, and their tests. No adversary or ally model, no character creation or level-up acquisition, no Ancestry/Community/Domain curation, no new record version, and no dice-roller die-size changes are included.

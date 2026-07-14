## 1. Specialization Audit and Definitions

- [x] 1.1 Build the generator-verified audit table for all 24 Specialization features, recording `structured`, `partial`, or intentional `manual` with rationales and rejecting executable adversary state.
- [x] 1.2 Curate the deterministic amplification definitions: Unrelenting (+2 thresholds), Conjure Shield (Proficiency to Evasion while Hope ≥ 2), and the Devout, Expert Training, and Perfect Recall declarations consumed by their aware resolvers.
- [x] 1.3 Curate the confirmed-cost actions with existing primitives: Warden's Protection, Partners-in-Arms, Natural Evasion, Elemental Aura, Dark Cloud, Eloquent, and Contacts Everywhere, keeping external consequences as guidance.
- [x] 1.4 Record the intentional manual and guidance-only Specialization features (Accomplished, Regenerative Reach, Fueled by Fear, Maestro, Adrenaline, Ethereal Visage, Act of Reprisal, Elusive Predator, Battle-Bonded, and the dice-manipulation texts) with their boundary rationales.

## 2. Mastery Audit and Definitions

- [x] 2.1 Build the generator-verified audit table for all 24 Mastery features with the same classification, rationale, and no-adversary rules.
- [x] 2.2 Curate the Mastery amplification definitions: Undaunted (+3 thresholds), Ascendant (+4 Severe), Fleeting Shadow (+1 Evasion), and the Virtuoso, Reliable Backup, Epic Poetry, and Advanced Training declarations consumed by their aware resolvers.
- [x] 2.3 Curate the owned-mode features without external identity: Nemesis (Prioritized), Arcane Charge (Charged with confirmed entry, linked +10 transform, rest cleanup), Vanishing Act (Stress to Cloaked), and Transcendence (once per Long Rest, two persisted canonical benefit selections).
- [x] 2.4 Curate the confirmed-cost Mastery actions: Loyal Protector, Defender, Apex Predator, Thrive in Chaos, Honed Expertise (d6 roll request plus confirmed free use), and Loyal Friend's once-per-Long-Rest redirection.
- [x] 2.5 Record the intentional manual Mastery features (Sacred Resonance, Elemental Dominion's dice checks, Brilliant, Have No Fear, Power of the Gods, Camaraderie, Martial Preparation's party grants) with their boundary rationales.

## 3. Runtime Amplifications and Corrections

- [x] 3.1 Resolve usage limits from active cards with provenance so Devout (Sparing Touch 2 per Long Rest), Virtuoso (each song 2 per Long Rest), and Reliable Backup (Contacts Everywhere 3 per session) apply while active and deactivation never yields negative availability.
- [x] 3.2 Extend the Companion Training budget resolver with Expert Training (+1) and Advanced Training (+2) and recoverable validation when either card is removed.
- [x] 3.3 Resolve the Rally Die size from active cards so Epic Poetry projects a d10 with provenance.
- [x] 3.4 Implement the confirmed once-per-rest Perfect Recall reduction inside the existing recall flow without automatic application.
- [x] 3.5 Implement the owned Mastery modes and their linked transforms: Prioritized with the confirmed Hope/Fear swap, Charged with the confirmed +10 damage transform and rest cleanup, Vanishing Act's Cloaked entry, and Transcendence's selected sourced benefits until the next rest.
- [x] 3.6 Implement Loyal Friend's confirmed redirection mutating only the chosen owner Hit Point or Companion Stress, atomically, with its once-per-Long-Rest use.
- [x] 3.7 Add bounded player correction operations for stored-result states, validating each value against the declared die's face range.
- [x] 3.8 Add runtime regression tests for amplified limits, budget extension, Rally Die size, recall reduction, owned modes, linked transforms, redirection, confirmed costs, session/rest windows, and the absence of ally/adversary state.

## 4. Character Sheet Integration

- [x] 4.1 Reuse the existing generic controls to surface Specialization and Mastery actions, amplified values with provenance, owned modes, Transcendence benefit selection, and guidance text, reading the local Next.js docs before editing UI code.
- [x] 4.2 Make stored-result states player-correctable in the cards panel, consistent with the usage-counter correction controls; every declared state on an active card is now correctable (mechanic-managed states, Beastform action uses, Companion Stress and availability included).
- [x] 4.3 Add component tests for amplified limits, owned modes, Transcendence selection, stored-result editing, disabled/error states, and mobile overflow.

## 5. Regression, Visual QA, and Documentation

- [x] 5.1 Regenerate official resources and run `pnpm cards:check`, fixing catalog regressions.
- [x] 5.2 Run the complete `pnpm test` suite plus `pnpm lint`, the TypeScript check, and `pnpm build`.
- [x] 5.3 Verify representative Specialization and Mastery flows at 390 px and 1440 px, including amplified Sparing Touch and Contacts Everywhere, Expert plus Advanced Training budget, Nemesis and Arcane Charge modes, Transcendence selection, Prayer Dice correction, reload persistence, and keyboard use.
- [x] 5.4 Run strict OpenSpec validation for the change and all main specs.
- [x] 5.5 Update `resources/cards/README.md`: mark `cards-feature-curation-subclasses-specialization` and `cards-feature-curation-subclasses-mastery` done, refresh coverage counts, and identify Ancestry curation as the next mechanical iteration.

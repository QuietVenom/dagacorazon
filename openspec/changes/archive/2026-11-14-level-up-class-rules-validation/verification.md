# Implementation verification

## Status

All 21 tasks are complete. Task 1.1 was closed by the `class-sheet-source-audit` change, which compared the catalog's checkbox limits with the published class sheets and found them equal for all nine classes.

## What was implemented

- **Trait windows (2.2):** Trait marks follow the acquisition-Level window; source-Tier option marks are unchanged.
- **Shared acquisition resolver (2.1):** `lib/player-character-acquisition.ts` resolves acquired Experiences, Multiclass Domains by Level, Domain eligibility, and where each grant source was acquired. Selectors call it directly; commands reach it through assessment, which every confirming command already requires to be complete.
- **Experience chronology (2.3):** an Experience Advancement can target only Experiences acquired at or before its Level. A later reference is `invalid` with reason `experience-not-yet-acquired`, has no projected effect, and stays correctable. The old per-Tier "Experience already marked" restriction was removed, as the spec requires.
- **Domain eligibility (2.4):** the normal Level card, the additional-card Advancement, and grants share one policy; Multiclass access is never retroactive.
- **Domain grants (3.x):** `domainCardGrants` is declared on Prepared, Accomplished, and Brilliant in the card catalog. Record version 13 adds `domainGrants` and `dormantProgression.domainGrants`. Each grant is its own requirement in the scope where its source was acquired.
- **Capacity (4.x):** Hit Points and Stress resolve to at most 12. A capacity Advancement that would not raise the resolved value is rejected with `capacity-limit`; legacy excess is reported in ledger order and kept. Marks are reconciled when a capacity Advancement is removed or replaced.
- **Builder (5.x):** source-labelled grant choices in creation (Domain Cards) and at the acquiring Level, with status, Select, Deselect, and placement; messages in English, Spanish, and Brazilian Portuguese.

## Deviation from the design

A stored grant carries `sourceDefinitionId` in addition to the source card instance, feature, and index. The instance ID changes when a Foundation is re-selected, so the definition is what lets a parked choice return to the same source. Validation requires the two to agree while the source is owned.

## Automated evidence

- `pnpm test`: catalog check passed (279 card definitions, 24 Beastforms); 93 test files, 934 tests passed.
- New or extended for this change:
  - `lib/player-character-level-rules.test.ts`: chronology, Multiclass eligibility, the three grants, grant lifecycle, migration, malformed grants, capacity.
  - `lib/player-character-class-matrix.test.ts`: nine classes, both Subclasses, Levels 1/2/4/5/7/8/10, plus the class-specific rows.
  - `components/player-character-domain-grants.test.tsx`: grant UI, full-Loadout exchange, localization, selector/command parity.
  - `lib/player-character-guided-level-up.test.ts`: Trait windows.
- `pnpm lint`, `npx tsc --noEmit`, and `pnpm build` passed.
- `openspec validate level-up-class-rules-validation --strict` passed.

## Browser evidence

Run against the local dev server with a School of Knowledge Wizard:

- 390 px: Prepared appears under Domain Cards with "Pending"; the section badge reads 3 pending. Chosen with the keyboard (Tab to the button, Enter), it shows "Chosen", the badge drops to 2, the two normal creation slots are untouched, and the choice survives a reload. No horizontal overflow; every control is at least 44 px tall.
- 390 px: taking the Specialization at Level 5 adds "Cards granted by features · 0/1" and the Level reads 1/5; choosing a card makes it 2/5 without filling the normal Level card or the second Advancement.
- Lowering to Level 4 hides the Specialization, its grant, and its card; returning to Level 5 restores all three.
- 1440 px in Spanish: the grant renders localized with no overflow.
- Correcting the Prepared card, deselecting it, and a confirmed Class change (grants and hidden grants cleared, Level 1) all behaved as specified.

Not exercised in the browser: Brazilian Portuguese (covered by a component test), a Multiclass character, the full-Loadout exchange (covered by tests), and the Hit Point cap.

## Not verified

- The Ranger Multiclass Companion entitlement, which is documented as unresolved and left unchanged.
- Warrior Slayer capacity was not re-verified beyond existing tests.

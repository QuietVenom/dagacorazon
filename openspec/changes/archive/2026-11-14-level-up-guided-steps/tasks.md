## 1. Rules and content audit

- [x] 1.1 Confirm against `core-mechanics/leveling-multiclassing.md` that the steps, Tier Achievement Levels, and Advancement descriptions used in copy match the SRD; record any mismatch with `resources/character-creation/definitions.json`.
- [x] 1.2 Confirm against `core-materials/classes/ranger.md` the Companion training options, their maximums, Expert/Advanced Training, and the Companion Experience rule and example list.
- [x] 1.3 Write en/es/pt-BR copy using the localization glossary: section intro, step explanations, automatic-gain labels, Advancement names and descriptions, unavailable reasons, Companion step text, and the Level Up guide.

## 2. Assessment

- [x] 2.1 Remove the automatic Proficiency leaf from the requirement tree and update summaries and tests that expect it.
- [x] 2.2 Add Companion training, bonus training, and Companion Experience leaves for records with an owned Beastbound Foundation, derived positionally.
- [x] 2.3 Expose per-option used/limit marks and an unavailable reason for a given Level and source Tier from the existing mark computation.

## 3. Companion record

- [x] 3.1 Bound Companion Experiences by two plus attained Tier Achievements; add commands to add, rename, and clear an additional Experience at +2, refusing removal while Intelligent targets it.
- [x] 3.2 Add `dormantProgression.companionExperiences`, bump the record version with a lossless migration, and hide/restore extra Experiences and their Intelligent selections on Level changes.
- [x] 3.3 Keep the Character Sheet Companion panel working with the new Experiences and unchanged training budget label.

## 4. Level Up UI

- [x] 4.1 Replace the Level chips with a vertical one-open-at-a-time Level list showing Level, Tier, and counter; keep the Level in the URL.
- [x] 4.2 Render the ordered steps with per-step counters and the Automatic gains rows from catalog data.
- [x] 4.3 Render the Advancement option list with descriptions, used/limit, grouping by source Tier, and unavailable reasons, wired to the existing commands.
- [x] 4.4 Add the Companion training and Companion Experience steps for Beastbound, with examples and remaining uses.
- [x] 4.5 Add the intro and the Level Up Rules & guidance module; show Experience examples beside the Tier Experience input.

## 5. Verification

- [x] 5.1 Unit-test counters for Levels 2, 3, 5, and 8 with and without Beastbound, positional Companion completion, bonus training placement, and Experience allowance.
- [x] 5.2 Unit-test Companion Experience commands, Intelligent protection, migration, and hide/restore across Level changes.
- [x] 5.3 Component-test the steps, Advancement limits and reasons, Companion steps, guide behavior, and Sheet/Builder consistency.
- [x] 5.4 Verify in the browser a Beastbound Ranger from Level 1 to 10 and a non-Ranger at 390/1024/1440 px in en/es/pt-BR.
- [x] 5.5 Run tests, lint, typecheck, production build, and `openspec validate level-up-guided-steps --strict`.

## 6. Interaction corrections from user review

- [x] 6.1 Allow the selected Level to collapse and reopen.
- [x] 6.2 Place compact Advancement choices beside their contextual editor; make simple choices immediate and all choices deselectable.
- [x] 6.3 Rename the Experience step, preserve Transformation references when saving, and expose new Experiences to improvement choices.
- [x] 6.4 Use two-column compact Companion cards with Intelligent/Vicious controls only in the selected card.
- [x] 6.5 Verify regressions, browser interactions, responsive layout, and required checks.

## 7. Inline selection feedback

- [x] 7.1 Highlight selected Companion training cards and replace Select with inline Deselect; remove the detached list and preserve repeatable choices inside each card.
- [x] 7.2 Align the Advancement detail panel with the first option card.
- [x] 7.3 Verify inline deselection at a full budget, repeated choices, and browser alignment.

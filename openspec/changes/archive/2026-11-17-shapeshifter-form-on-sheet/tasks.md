## 1. Runtime: original form and assumed form

- [x] 1.1 In `lib/card-runtime/collection.ts`, make `resolveEffectiveCardFeatures` treat `shapeshifterFeature: null` like an ordinary (single or Mixed) Ancestry and keep the one-feature result only for a set source
- [x] 1.2 Make `reconcileCharacterCardInstanceState` keep the birth features' state entries alongside the assumed feature's while a form is assumed, and drop assumed-form entries when it ends
- [x] 1.3 Confirm actions, lifecycle transitions, and stat projection read only effective features so suspended entries stay inert; fix any consumer that iterates `states` directly
- [x] 1.4 Update `lib/player-character-record-validation.ts` to accept state keys for birth features plus the assumed feature, keeping the existing source validation
- [x] 1.5 Unit tests: original form resolves both features (single and Mixed); assumed form resolves one; suspended marks survive assume → rest → return; shared key when the assumed feature belongs to the birth Ancestry

## 2. Commands and assessment

- [x] 2.1 Add `returnToOriginalForm(record)` to `lib/player-character-builder/commands.ts` and keep `selectShapeshifterFeature` as the assume/change command, both preserving suspended state
- [x] 2.2 Verify Ancestry replacement and `selectTransformation` leave the character in original form, and `clearTransformation` drops assumed-form state
- [x] 2.3 Remove the `creation.shapeshifterFeature` node from `lib/player-character-assessment.ts` and any Builder navigation counting that depends on it
- [x] 2.4 Tests: a Shapeshifter with no form assesses complete; legacy record with `null` loads in original form; legacy record with a saved source loads in that assumed form and recreates birth state at initial values

## 3. Projection and identity

- [x] 3.1 In `lib/player-character-projection.ts`, keep the birth Ancestry as the Heritage name and expose the assumed Ancestry and feature separately for the Sheet
- [x] 3.2 Keep the birth Ancestry card projected with its own features (flagged suspended) while a form is assumed, instead of replacing its content with the form
- [x] 3.3 Check the Builder header summary and Character Lobby card show the birth Ancestry

## 4. Builder: remove the form requirement

- [x] 4.1 Delete the Shapeshifter form/feature panel and its preview state from `components/player-character-builder/heritage-traits-sections.tsx`
- [x] 4.2 Remove `shapeshifterFeature` and `shapeshifterHelp` from `components/player-character-builder/copy.ts`; if useful, add one sentence to the Transformation help saying the form is changed from the Character Sheet (en/es/pt, glossary terms)
- [x] 4.3 Update Builder tests that expect the selector or a pending Shapeshifter decision

## 5. Character Sheet: Change Shape module

- [x] 5.1 Create the floating module component under `components/character-cards/` on `FloatingDialog`: Ancestry list, full feature text, single feature choice, confirm, return to original form, cancel, rule reminder; stacked layout on narrow viewports
- [x] 5.2 Replace the inline select in `components/character-cards/card-article.tsx` with the form status line and the Change Shape trigger; return focus to the trigger on close
- [x] 5.3 Wire `changeShapeshifterFeature` and a new `returnToOriginalForm` command through `types.ts`, `panel.tsx`, `character-cards-panel.tsx`, and `player-character-container.tsx`
- [x] 5.4 Reword the suspended-feature note on the birth Ancestry card and add the new copy keys in en/es/pt; remove unused keys
- [x] 5.5 Component tests: open in original form, inspect without saving, confirm, Escape cancels, return to original form, suspended note shown

## 6. Verification

- [x] 6.1 Run `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test`, and `pnpm build`
- [x] 6.2 Browser check at 1440 px and 390 px: Builder Heritage with Shapeshifter, Sheet in original form, assume a form, return, keyboard and Escape paths
- [ ] 6.3 Export a Shapeshifter character to JSON and load it back in both forms
- [x] 6.4 Run `openspec validate shapeshifter-form-on-sheet --strict`

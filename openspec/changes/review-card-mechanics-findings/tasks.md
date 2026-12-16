## 1. Owner review, one case at a time

Each case is reviewed by the owner in `revision-9-casos.md` before any code. The verdict is written there and copied to `findings.md`. A case with "No aplicar" or "No es un problema" is closed here with its reason, and its requirement is removed from the spec deltas.

- [ ] 1.1 Case 1, Share The Burden: owner verdict recorded
- [ ] 1.2 Case 2, Clarity of Nature: owner verdict recorded
- [ ] 1.3 Case 3, Howling Rampage: owner verdict recorded
- [ ] 1.4 Case 4, Regeneration's control name: owner verdict recorded
- [ ] 1.5 Case 5, Wings of Light's control name: owner verdict recorded
- [ ] 1.6 Case 6, Wild Surge's two equal names: owner verdict recorded
- [ ] 1.7 Case 7, Stunning Sunlight's Damage Roll names: owner verdict recorded
- [ ] 1.8 Case 8, Vault Domain filter in English: owner verdict recorded
- [ ] 1.9 Case 9, raw Markdown in the Sheet's rules text: owner verdict recorded
- [ ] 1.10 Update the spec deltas and this list to the verdicts; where a spec in force states the old behaviour, modify that requirement instead of adding one beside it

## 2. Apply the approved cases

One task per approved case; each starts with a test that fails today.

- [ ] 2.1 Find where action and state IDs are stored or keyed before any rename
- [ ] 2.2 Case 1: Stress input bounded by free Stress slots; test with full Hope
- [ ] 2.3 Case 2: self-clear bounded by Instinct through a declared expression
- [ ] 2.4 Case 3: physical Damage Roll, one d20 per tier; extend `lib/card-declared-rules.test.ts`
- [ ] 2.5 Cases 4 to 7: control names in en, es, and pt-br
- [ ] 2.6 Case 8: Domain filter label in the interface language
- [ ] 2.7 Case 9: rules text rendered with the shared Markdown component; adjust tests that compare raw text
- [ ] 2.8 Regenerate the definitions; restamp the translation sources

## 3. The 28 owner decisions

- [ ] 3.1 Owner answers `decisiones-29.md`; each answer copied to `findings.md`
- [ ] 3.2 Add a task and a spec delta for each answer that changes something; implement them
- [ ] 3.3 For every answer, also "stays": bring the spec in force, `AGENTS.md`, and the manifest's reasons to the answer with MODIFIED or REMOVED deltas, so no two documents state the behaviour differently
- [ ] 3.4 Search the specs in force for each card and rule touched by the nine cases and the decisions; fix any statement that still disagrees
- [ ] 3.5 Delete `decisiones-29.md` and `revision-9-casos.md`

## 3b. Intake from the remaining translation stages

- [ ] 3b.1 Verify each remark appended to the intake table of `findings.md` by stages 11 and 12; turn it into a case, a decision, or a closed row

## 4. Close

- [ ] 4.1 Translation skill: a scout's mechanics remark is marked unverified, and the scout reads the spec in force before flagging; record the lesson
- [ ] 4.2 Types, lint, tests, build; `openspec validate --strict`
- [ ] 4.3 Owner reviews the applied cases in the app, desktop and phone

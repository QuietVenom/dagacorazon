## 1. Canonical record

- [x] 1.1 Add top-level `dormantProgression` (`levels`, `cards`, `experiences`, `companionTraining`) to the record types, empty-record factory, reference record, and test builders; bump the record version.
- [x] 1.2 Add the lossless upgrade step that initializes an empty dormant store, and chain it in `upgradePlayerCharacterRecord`.
- [x] 1.3 Validate the dormant store: entry shape reuse, strictly ascending Levels above the current Level and at most 10, contiguous from the current Level, record-wide unique IDs (dormant references are reconciled on restore); malformed stores follow the recovery path.
- [x] 1.4 Confirm assessment, projection, card runtime, and lifecycle read only active values; add a regression test comparing a record with and without dormant content.

## 2. Bidirectional Level command

- [x] 2.1 Make `setCharacterLevel` hide Levels above the target with the cards and Experiences owned only by them, keeping shared values active and card instance state intact.
- [x] 2.2 Restore contiguous dormant Levels on raise before adding empty entries; clear dangling references, keep rule-invalid selections for assessment, and place Loadout overflow in the Vault.
- [x] 2.3 Clamp marked Hit Points, Stress, Armor Slots, and Hope to the maximums resolved after lowering.
- [x] 2.4 Remove `previewCharacterLevelReduction`, `confirmCharacterLevelReduction`, and `LevelReductionPreview`, and update their tests and callers.

## 3. Confirmed Class reset

- [x] 3.1 Add `previewPrimaryClassChange` reporting whether a reset is required and which groups hold data.
- [x] 3.2 Add `confirmPrimaryClassChange` applying the reset atomically per the design table, including clearing the dormant store and resetting marks; keep companion retention behavior.
- [x] 3.2a Treat Background, Connections, and prompt responses as Class-bound: they trigger the confirmation and are cleared on confirm; the dialog lists them.
- [x] 3.3 Make `selectPrimaryClass` apply only loss-free changes and refuse a lossy change without confirmation.

## 4. Builder UI

- [x] 4.1 Extract the floating dialog shell (overlay, focus trap, Escape, focus return) from `RulesGuide` and reuse it in `RulesGuide` without changing its behavior.
- [x] 4.2 Replace the inline Level-reduction block with an immediate Level change, a persistent hidden-Levels note, and hidden/restored status announcements.
- [x] 4.3 Add the Class-change confirmation `alertdialog` listing cleared and kept groups, with Cancel focused first and the Class select reverting on cancel.
- [x] 4.4 Add en/es/pt-BR copy for the note, announcements, and dialog using the localization glossary.

## 5. Verification

- [x] 5.1 Unit-test hide/restore round trips, partial restore, shared Experiences, dangling references, Loadout overflow, mark clamping, migration, and dormant validation.
- [x] 5.2 Unit-test Class preview/confirm: first selection, loss-free change, cancel, confirm, kept values, Multiclass and hidden Levels cleared.
- [x] 5.3 Component-test the Level control and Class dialog, including keyboard, focus return, and unchanged record on cancel.
- [x] 5.4 Verify in the browser at 390/1024/1440 px in en/es/pt-BR: Level 10 → 3 → 10 round trip to the Sheet, and a confirmed and a canceled Class change.
- [x] 5.5 Run tests, lint, typecheck, production build, and `openspec validate character-flexible-level-and-class-reset --strict`.

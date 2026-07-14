## Context

`record.level` and `progression.levels` are coupled by a structural invariant: exactly one ledger entry per Level from 2 through the current Level. About forty call sites in validation, assessment, projection, and progression commands iterate that ledger and treat every entry, plus every card in `record.cards` and every entry in `record.experiences`, as active. Lowering the Level goes through `previewCharacterLevelReduction` / `confirmCharacterLevelReduction`, which truncate the ledger and delete cards and Experiences referenced only by removed Levels. `setCharacterLevel` throws when asked to lower. The Getting Started section shows the confirmation as an inline block after the whole form; since the guided Description was added it sits below the fold, so lowering looks broken.

`selectPrimaryClass` replaces the Class card and clears only the Foundation. The spec deliberately kept Domain and progression selections "available for correction", which in practice leaves a character whose Traits preset, weapons, Class Item, Domain Cards, and every Level were chosen for another Class.

## Goals / Non-Goals

**Goals:**

- Move between Levels in either direction with no confirmation and no data loss.
- Keep hidden Levels fully inert: no effect on statistics, assessment, Sheet, card runtime, or rest/lifecycle.
- Make a Class change an explicit, confirmed reset with a clear statement of what is cleared and what is kept.
- Leave the active-ledger invariant and its consumers untouched.

**Non-Goals:**

- A history or undo stack for edits, including undoing a confirmed Class reset.
- Preserving the previous Class's build so that switching back restores it.
- Changing how a Subclass (Foundation) change within the same Class behaves; later Specialization/Mastery cards of the old Subclass stay invalid-and-correctable as today.
- A manual "discard hidden Levels" control. Hidden Levels are cleared only by a confirmed Class reset.
- Any change to SRD progression rules, Tier achievements, or Advancement costs.

## Decisions

1. **Dormant store beside the active ledger, not a filtered ledger.** Add a top-level `dormantProgression = { levels, cards, experiences, companionTraining }` (top-level rather than inside `progression`, so the many `progression: { levels }` constructions stay untouched). `companionTraining` holds Ranger Companion training that exceeds the lower Level's budget and is re-applied on restore. Lowering moves ledger entries above the target Level into `dormant.levels`, together with the card instances and Experiences referenced *only* by those entries. Raising moves them back. The alternative, keeping one full ledger and filtering by `record.level` at every consumer, would touch every one of the ~40 iterations and make any missed filter a silent rules bug (a hidden Level granting Hit Points or a Domain Card). Moving data keeps "everything in `levels`, `cards`, `experiences` is active" true by construction.

2. **One bidirectional command.** `setCharacterLevel(record, level)` handles both directions and never throws for a valid Level. `previewCharacterLevelReduction`, `confirmCharacterLevelReduction`, and `LevelReductionPreview` are removed. Card instances keep their IDs and mutable state (tokens, uses, loadout/vault zone) across the round trip.

3. **Shared values stay active.** An Experience created at Level 1 or 2 and boosted by a Level 6 Advancement is referenced by an active entry, so it stays in `record.experiences`; only the Level 6 entry moves. Ownership is decided by the existing reference walkers (`allCardReferences`, `allExperienceReferences`) run against the active ledger.

4. **Reconcile on restore, never on hide.** While Levels are hidden the player can edit lower Levels freely. When restoring:
   - A dormant reference to an Experience or card that no longer exists is set to `null`, leaving that slot pending.
   - A restored selection that no longer satisfies the rules (for example a Domain Card outside the current Class Domains) is restored as-is and reported `invalid` by the existing assessment, consistent with "rules-invalid builds remain correctable".
   - Restored Domain Cards that would exceed the five-card Loadout are placed in the Vault; cards already active are never displaced.
   Restore is contiguous: raising from 4 to 7 restores dormant 5–7 and leaves 8–10 dormant.

5. **Marks respect the new capacity.** After lowering, marked Hit Points, Stress, Armor Slots, and Hope are clamped to the newly resolved maximums, following the existing resource rule. They are not re-marked when the Level is raised again; marks are the player's to correct.

6. **Structural validation of the dormant store.** Dormant entries use the same shape checks as active entries. Dormant Levels are strictly ascending, all greater than `record.level`, and at most 10. Dormant card and Experience IDs are unique across the whole record. Dormant entries are contiguous from `level + 1`. References inside dormant entries are not checked while hidden, because lower-Level edits may remove their targets; they are reconciled on restore. Dormant content is not assessed and not projected.

7. **Class change is preview + confirm, only when there is something to lose.** `previewPrimaryClassChange(record, classDefinitionId)` returns whether a reset is required and which groups hold data. A reset is required when a different Class is already selected and any Class-bound value exists. `confirmPrimaryClassChange` applies the reset atomically; `selectPrimaryClass` keeps serving the no-loss case and refuses a lossy change without confirmation, so no caller can bypass the dialog.

   Reset on confirm:
   | Cleared | Kept |
   | --- | --- |
   | Level → 1; active ledger and dormant store | Name, pronouns, portrait, description and guided phrases |
   | Subclass Foundation and every Subclass/Multiclass card | Ancestry, Community, Transformation |
   | Initial Traits | The two initial Experiences |
   | Starting weapons, armor, Class Item, spell carrier, and their equipment instances | Starting supplies and gold |
   | Initial and acquired Domain Cards, Loadout and Vault | Starting potion choice, starting supplies, gold, other inventory |
   | Tier and Advancement Experiences | Manual modifiers |
   | Freeform Background, Connections, and every prompt response | |
   | Marked Hit Points, Stress, Armor Slots → 0; Hope → 2 | Companion details, under the existing Beastbound-retention rule |

   Background and Connections are cleared because each Class defines its own questions (the per-Class catalog in `resources/character-creation/content/*.json` is the source of truth); writing any of them therefore makes a Class change require confirmation. Traits are cleared because the request names them and the Class preset is the usual source, even though the SRD does not bind Traits to a Class.

8. **One floating dialog primitive.** Extract the overlay, focus trap, Escape handling, and focus return from `RulesGuide` into a small Builder dialog shell. `RulesGuide` and the Class confirmation both use it. The confirmation is an `alertdialog`, lists cleared and kept groups, focuses Cancel first, and leaves the Class select showing the current Class until confirmed.

9. **Transparent Level feedback.** The Level control shows a persistent hint when dormant Levels exist ("Levels 6–10 are saved and hidden") and the Builder status line announces "hidden" or "restored" after a change. No dialog.

## Risks / Trade-offs

- **A dormant reference breaks after edits at lower Levels** → Reconcile on restore (Decision 4) and cover with tests for cleared Experiences, changed Class Domains, and full Loadouts.
- **Dormant cards carry stale runtime state** (uses, tokens from before hiding) → Accepted; state is player-correctable on the Sheet and rest lifecycle refreshes it after restore.
- **Clamped marks are not restored on raise** → Accepted and stated in the hint-free flow; restoring marks would require remembering them per Level.
- **A confirmed Class reset cannot be undone** → The dialog names every cleared group; undo is a non-goal.
- **Record size grows with hidden Levels** → Bounded by nine Levels of selections; negligible for local storage.
- **Removing the reduction commands breaks existing tests and callers** → Replace them in the same change; the only UI caller is Getting Started.

## Migration Plan

New record version adding `progression.dormant` with empty `levels`, `cards`, and `experiences`. Existing records migrate losslessly with no other change. Records whose Levels were already truncated by the old confirmation cannot recover them. Rollback can drop the dormant store; the active ledger remains valid on its own.

## Open Questions

- Should the two initial Experiences and the starting potion also reset on a Class change? The design keeps them as not Class-bound.
- Should a confirmed Class reset keep Traits when they were assigned manually rather than by the Class suggestion? The design clears them in all cases.

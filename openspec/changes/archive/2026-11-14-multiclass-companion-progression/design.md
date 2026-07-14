## Context

`rangerCompanionTrainingBudget(level)` and `rangerCompanionExperienceLimit(level)` depend only on the character Level, and `companionTrainingRequirements` / `companionExperienceIndex` emit a step for every attained Level. `hasBeastboundCompanion` already recognises a Companion gained through a Ranger Multiclass, so that Companion inherits the full Level 1 history.

Field check against the official Demiplane builder (Seraph, Multiclass into Beastbound at Level 5, raised to Level 10): no Companion step at Level 5, one Companion step at each of Levels 6–10, one "Companion – Create Experience" step at Level 8. Its Companion nevertheless lists five Experiences, two of them unnamed, because the slot count is retroactive while the steps are not.

SRD order of a level-up is Tier Achievements, then Advancements. At the Multiclass Level the character's new Experience is gained before the Companion exists.

## Goals / Non-Goals

**Goals:**
- One rule, applied identically to budget, Experience allowance, Level Up steps, assessment and validation.
- No stored duplicate of a derivable value.
- No stored choice is deleted.

**Non-Goals:**
- Changing a primary-Class Beastbound Ranger.
- A GM override for a Companion that should arrive already trained (belongs to the Sheet's future homebrew additions).

## Decisions

**Count level-ups after the joining Level.** `joinedAtLevel` is 1 for a primary Ranger and the Multiclass entry's Level otherwise. Budget is `level − joinedAtLevel` plus Expert/Advanced Training; the Experience allowance is 2 plus the Tier Achievement Levels in `(joinedAtLevel, level]`. For the primary Ranger this is today's formula, so one rule covers both cases.
- *Alternative — retroactive (current):* grants progress for Levels without a Companion.
- *Alternative — include the joining Level:* defensible for training, but the Tier Achievement Experience at that Level precedes the Advancement, and it diverges from Demiplane.

**Derive, never store.** `companionJoinLevel(record)` reads the primary Class or the Multiclass ledger entry. The Companion functions take the character Level or `{ level, joinedAtLevel }`; a plain number means Level 1.

**A record without an active Companion source is not constrained by a joining Level.** A cleared Multiclass leaves a stored Companion that is not projected; it validates with the Level 1 formula so the correction is never blocked.

**Overflow goes to the existing hidden store.** Every progression command result fits the Companion to its allowance and prepends what no longer fits to `dormantProgression.companionTraining` / `companionExperiences`. Lowering below the joining Level hides all training and additional Experiences. Raising restores from that store as today.

**Version 14 upgrade applies the same fit.** A version 13 record is bumped and passed through the same fit, so migration validation succeeds and nothing is lost.

## Risks / Trade-offs

- A table that wants a Multiclass Companion to arrive trained cannot express it → recorded as an adjudication; future homebrew additions cover it.
- Fitting in every command also hides training when Expert/Advanced Training is removed, instead of rejecting the removal → consistent with hidden Levels; the stored choice returns when room exists on a later Level change.

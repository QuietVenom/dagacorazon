## Context

SRD v1.0 `core-mechanics/leveling-multiclassing.md` defines leveling as four steps. Tier Achievements at Levels 2, 5, and 8 grant a new Experience at +2 and +1 Proficiency, and at 5 and 8 also clear marked Traits. Every Level grants two Advancement slots chosen from the current Tier or below, +1 to all damage thresholds, and one Domain Card. `core-materials/classes/ranger.md` adds, for a Beastbound Ranger: "When your character levels up, choose one available option for your companion" and "Whenever you gain a new Experience, your companion also gains one. All new Experiences start at +2." Expert Training (Specialization) and Advanced Training (Mastery) grant one and two additional options.

Current state:

- `assessPlayerCharacter` emits, per Level, a Tier Experience leaf, an `automatic-proficiency` leaf that is always complete, two Advancement leaves, and a Domain Card leaf. Level 2 therefore totals 5 with 1 complete.
- Per-Tier Advancement marks (`marksBySourceTier`: Traits 3, Hit Points 2, Stress 2, Experiences 1, Domain Card 1, Evasion 1; from Tier 3 also Subclass 1, Proficiency 1, Multiclass 1) are data-driven and enforced, but the UI shows no used/limit figure.
- Companion training is a flat ordered list bounded by an aggregate budget (`level - 1` plus Expert/Advanced Training) and is edited only on the Character Sheet. Companion Experiences are validated as "at least two"; nothing ever adds a third.
- Lowering the Level already saves training beyond the budget in the dormant store.

The supplied reference screens are a UX reference only. One difference matters: their Companion Experience examples omit entries the SRD lists (Horrifying, Loyal Until the End, Vigilant); the SRD list governs.

## Goals / Non-Goals

**Goals:**

- A player can read, for any attained Level, exactly what it grants, what is automatic, and what is still theirs to choose.
- Counters reflect only choices the player makes.
- A Beastbound Ranger completes the Companion's level-up inside Level Up.
- Advancement limits are visible before choosing.

**Non-Goals:**

- Changing any leveling rule, slot count, or Advancement validation.
- A spec or implementation per Tier. Tiers differ only in data (available options, mark limits, Tier Achievement Levels); the steps are identical, so one data-driven flow covers all four.
- The SRD's optional exchange of a previously acquired Domain Card as a separate action; free correction of any Level's card already allows it and the guidance says so.
- Automating Companion training effects beyond what the Sheet already projects.
- Reproducing the reference layout.

## Decisions

1. **Automatic gains are information, not requirements.** Remove the `automatic-proficiency` leaf from assessment. The Level view derives its "Automatic" rows from the catalog (`tierAchievementLevels`, tier boundaries): Proficiency +1 at 2/5/8, damage thresholds +1 at every Level, Trait marks cleared at 5/8. Projection already derives these effects; nothing else reads the leaf. Alternative considered: keep the leaf and flag it `automatic` to exclude it from summaries; rejected because every summary consumer would need the filter.

2. **Companion requirements are positional, with no new provenance.** For a record with an owned Beastbound Foundation, assessment adds per Level:
   - `level:N.companion-training`: complete when the training list holds at least as many selections as the budget accumulated through Level N.
   - `level:N.companion-bonus-training.{i}`: at the ledger Level where the Beastbound Specialization (one) or Mastery (two) card was acquired.
   - `level:N.companion-experience` at Levels 2, 5, and 8: complete when the Companion has a named Experience in the position that Tier Achievement adds (third, fourth, fifth).
   Training and Experiences stay ordered lists; the Level a selection "belongs" to is its position. This matches how hidden Levels already trim the tail of the training list and needs no per-selection Level field. Alternative considered: store a Level on each selection; rejected as duplicated state that can disagree with the budget.

3. **Companion Experiences grow with Tier Achievements.** The Companion's allowed Experience count is two plus the Tier Achievements attained at the current Level. Level Up adds or renames the Experience for that Level; clearing it removes it unless an Intelligent training selects it, in which case the command refuses with a clear reason. New Experiences start at +2. Lowering the Level hides Companion Experiences beyond the lower Level's allowance together with any Intelligent selection that targets them; raising restores them. This extends the dormant store with a `companionExperiences` list and requires a record version bump with a lossless migration.

4. **One step model for every Level.** The Level view renders the same ordered steps from a single description: Tier Achievement (only at 2/5/8), Advancements, Automatic gains, Domain Card, then Companion steps when applicable. Each step shows its own counter derived from the assessment leaves under that step; the Level's counter is their sum. A fresh Level 2 reads 0/4 (Experience, two Advancements, Domain Card), 0/3 at Levels without a Tier Achievement, and 0/6 or 0/4 for a Beastbound Ranger.

5. **Advancement options are a visible list, not only a select.** Each option available at the Level shows its localized name, the SRD one-line description, and `used/limit` for the source Tier it would consume, using the existing `advancementMarks` and prior-mark computation. Options from an earlier Tier with remaining marks are listed under that Tier. An unavailable option stays visible and states the reason (limit reached, two-slot option needs both slots, Subclass/Multiclass exclusion, Multiclass only from Level 5). Choosing still goes through the existing commands, which remain the authority.

6. **Guidance from the SRD.** A short intro above the Level list states that the party levels up together at a GM-chosen milestone, usually about every three sessions, and names the four Tiers. The existing `RulesGuide` carries the full four steps and Multiclass rules in en/es/pt-BR, written from the SRD rather than the reference text. Tier Experience shows the existing Experience example groups; Companion Experience shows the SRD's example list.

7. **Phone-first Level navigation.** Replace the horizontally scrolling Level chips with a vertical list in which one Level is open at a time, each row showing Level, Tier, and its counter. Steps stack as cards; controls are at least 44 CSS pixels. The selected Level stays in the URL as today.

8. **The Sheet remains a second editor.** Companion training and Experiences edited on the Sheet use the same record and validation, so Level Up counters update from either place. The Sheet's "Training n/budget" label is unchanged.

## Risks / Trade-offs

- **Positional completion can look wrong after a correction** (removing an early training makes the last Level pending rather than the Level where it was taken) → Accepted; the SRD attaches no Level to a training, and the counter still tells the player how many remain.
- **Existing records with more than two Companion Experiences** → None can exist through the UI today; validation bounds the count by the Level's allowance and an over-count follows the recovery path.
- **Removing the automatic leaf changes every stored expectation of totals** → Tests and the Builder navigation badges are updated in the same change; nothing persists counters.
- **A long Advancement list on a phone** → One compact row per option, descriptions wrap, unavailable options collapse to a single reason line.
- **Bonus training Level is derived from where the Subclass card was acquired** → If that card is moved to another Level the bonus requirement moves with it, which is the intended behavior.

## Migration Plan

Bump the record version to add `dormantProgression.companionExperiences` as an empty list; no other field changes. Companion records keep their two Experiences. Rollback can ignore the new list.

## Open Questions

- Should a Companion Experience that an Intelligent training targets be removable by also removing that training in one step? The design refuses and asks the player to remove the training first.

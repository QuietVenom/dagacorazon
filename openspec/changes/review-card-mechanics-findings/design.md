## Context

`findings.md` is the register: 112 claims verified, 9 defects, 29 differences that are the owner's choice. The definitions are generated from the curation manifests under `scripts/card-catalog/`; a fix is made there and the definitions regenerated. Most claims that looked like defects were behaviour the specs in force require, so this change is small in code and mostly decisions.

## Goals / Non-Goals

**Goals:** have the owner review the nine defects one by one and fix the ones approved, with declarations any card can make; get an answer for each owner decision and apply or record it; align `AGENTS.md` and the specs where they disagree; record what the verification taught the translation scouts.

**Non-Goals:** re-auditing cards no scout flagged; any automation of rolls, adversaries, or narrative endings; implementing an owner decision before its answer.

## Decisions

0. **Nothing is fixed on the verification alone.** The verification read code and ran nothing. Each of the nine cases gets the owner's verdict first (apply, apply differently, do not apply, not a problem), with the steps to see it in the app. The spec deltas describe the proposed outcome and are cut to the verdicts.

1. **Share The Burden**: the input's maximum becomes Stress `remainingCapacity`. The Hope gain already stops at the maximum, so no second bound is declared. A runtime test covers full Hope.
2. **Clarity of Nature**: the self-clear amount is bounded by resolved Instinct through a declared expression. Preferred: `selectedValue.maximum` accepts a numeric expression (reusable by any card); alternative: an action input, which already takes one. Chosen when implementing, after reading how selected values are validated and stored.
3. **Howling Rampage**: a `roll` mechanic, physical, count from the `tier` source, d20, with its manual action. Leaving Wolf Form stays with the switch. `lib/card-declared-rules.test.ts` gains a check for text that states its own damage dice with no roll declared.
4. **Control names**: rename by the rule's own words. Before renaming an action or state ID, check whether the ID is stored in records or keyed in label files; if it is stored, keep the ID and give the label, with a migration only if unavoidable. English names come from IDs today (see O16), so D4 to D7 may need the answer to O16 first.
5. **Vault filter**: `t(domainCopy[domain], language)` for the label; the value stays the English enum.
6. **Rules text**: render through the Markdown component the Builder already uses, moved to a shared place if it is not one; adjust the tests that compare raw text.
7. **Owner decisions**: one temporary Spanish checklist, grouped, with the recommended option first. An answer of "stays" is recorded in `findings.md` and, where a rule was unclear, in `AGENTS.md`.

8. **One answer, one rule, everywhere (owner, 2026-12-15).** When a case or a decision is settled, every document that states that behaviour is brought to the answer in the same change, so none contradicts another again: the requirement in the spec in force (as a MODIFIED or REMOVED delta, not only an ADDED one beside the old text), `AGENTS.md`, the curation manifest's reasons, and the skill references that repeat it. This holds for an answer of "stays" too: the document that said otherwise is the one corrected. Before closing, the specs in force are searched for each card and rule touched, and a remaining statement that disagrees is a defect of this change.

## Open Questions (owner)

- The verdict on each of the nine cases: `revision-9-casos.md`.
- The 28 questions on the differences that are choices: `decisiones-29.md`.

Both files are temporary and in Spanish; their answers are copied to `findings.md` and they are deleted before archiving. The Transformations are not an open question here: the owner and the orchestrator check that family together against the SRD 2.0 PDF.

## Risks / Trade-offs

- A renamed ID may orphan a stored state or a label key → checked before renaming; the label is changed instead when the ID is stored.
- Rendering Markdown changes spacing on every card → viewed on desktop and phone widths before closing.
- The verification read code and ran nothing → each defect gets a failing test first, which confirms it in the runtime.
- The count of owner questions is high → grouped as above, and each "stays" costs nothing.

# Role: Scout — SRD and sense

Read-only. Fast. You do not translate and you do not edit files.

**Input:** the batch's context pack (one file). It holds the English source, the glossary rows the batch uses, and what is already translated. Do not search for those.

**Do, for each card:**
1. Find its definition in `resources/cards/definitions/` (`sourceRef` gives the SRD file and heading) and read that SRD passage under `content/daggerheart-srd/v1.0/`. If `sourceRef` points outside the repository (for example a PDF URL), do not fetch it: work from the card text and say the passage was not available locally.
2. Note family, Domain or Class, tier or level.
3. Say in one plain line what each feature does at the table.
4. List every word or phrase that has more than one possible meaning and state which sense it has here and why (the surrounding rule, the kind of card, the SRD wording). Include words from "Words to resolve with care" in `translation-context.md` whenever they appear.
5. Note sentences in the source that genuinely read two ways and affect a rule, and wording a rule depends on ("that much", "that many", "instead", "up to").

6. List every card or feature name whose literal sense differs from what the feature does (Ephemeral: a body that stops being solid, not something short-lived), with the sense it has. Do not propose a translation.

**Output:** the "Sense notes" section of the pack (`translation-pipeline.md`). Do not propose translations. Keep it shorter than the source: one line per feature, and a word only when its sense here is not the obvious one. Do not explain a term the pack's glossary rows already carry (mark, clear, Hope, Stress), and do not list a name whose literal sense is not misleading.

# Lessons of the card translation program

One row per lesson, written when it is identified (see "Learning loop" in [translation-pipeline.md](translation-pipeline.md)). A row names the change that now prevents the problem and the file that holds it.

| Stage | What happened | What changed | Where it lives |
| --- | --- | --- | --- |
| 2 Transformations | The owner was asked 29 points for 6 cards and changed one | Questions only for what is disputed; the rest is applied and listed | `decision-levels.md` |
| 2 Transformations | "That much damage" after a dice count was translated as the Tier; only the validator caught it | Wording a rule depends on is fixed in the pack before translating; the validator back-translates every feature | `translation-pipeline.md` (order, step 2) |
| 2 Transformations | The capital of roll names was decided after 130 texts were published | Conventions pass before each stage; roll names have one source; a check rejects a capitalized roll name | `translation-pipeline.md`, `lib/game-terms.ts`, `forbidden-renderings.json` |
| 2 Transformations | Each agent read the whole glossary and searched the repository; about 800k tokens for 770 words | A script builds one pack per batch; the precedent scout is removed | `pnpm cards:i18n:pack`, `lib/card-translation-pack.ts` |
| 2 Transformations | Glossary use was checked only by the validator's reading | Required renderings: a glossary term in the English must appear as the glossary gives it | `required-renderings.json`, `lib/card-translation-checks.ts` |
| 2 Transformations | The two scouts disagreed on a name whose cognate means something else (Ephemeral) | The sense scout flags a name whose literal sense misleads; the orchestrator fixes its form in the pack before translating | `roles/scout-sense.md`, `translation-pipeline.md` |
| 2 Transformations | A test pinned the family to English and failed when it was translated | Stage preparation looks for such tests | `translation-pipeline.md` (task template 1.3) |
| 2 Transformations | Subagents could not read the scratchpad | The pack and candidates live in the child change's `work/` folder | `translation-pipeline.md` (context pack) |
| 2 Transformations | Portuguese from validated Spanish had no blocker and no major | The Portuguese translator runs one tier lower, with a stated condition to raise it back | `translation-pipeline.md` (roles) |

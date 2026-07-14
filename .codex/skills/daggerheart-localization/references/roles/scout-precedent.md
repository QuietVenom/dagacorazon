# Role: Scout — glossary and precedent

Read-only. Fast. You do not translate and you do not edit files.

**Input:** the English batch (file path and card IDs).

**Do:**
1. Read `.codex/skills/daggerheart-localization/references/glossary.md` and the false-friends register in `translation-context.md`.
2. List every glossary term and every registered false friend that appears in the batch, with its Spanish and Portuguese equivalents and the cards it appears on.
3. For recurring game terms and phrases in the batch that are **not** in the glossary, search the already-translated resources (`resources/**/*-es*.json`, `*-pt-br*.json`, `resources/character-creation/content/`, and already-translated `resources/cards/content/es|pt-br/`) and UI copy for how they were rendered. Quote file and id.
4. List terms with no glossary entry and no precedent as D2 candidates.

**Output:** the "Glossary terms present", "Precedent in the repository", and "Missing terms" sections of the context pack (`translation-pipeline.md`). Say which rows you verified by reading the aligned strings.

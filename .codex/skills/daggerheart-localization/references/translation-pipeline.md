# Translation Pipeline

How one batch of Daggerheart card text is translated. The rules are in [translation-context.md](translation-context.md); the decision levels in [decision-levels.md](decision-levels.md); the role briefs in [roles/](roles/); what each stage taught in [lessons.md](lessons.md).

## Roles

| Role | Brief | Model tier | Access |
| --- | --- | --- | --- |
| Pack script | `pnpm cards:i18n:pack` | none | writes one file |
| Scout: sense | [roles/scout-sense.md](roles/scout-sense.md) | fast | read-only |
| Spanish translator | [roles/translator-es.md](roles/translator-es.md) | most capable | read-only |
| Portuguese translator | [roles/translator-pt-br.md](roles/translator-pt-br.md) | most capable (the balanced tier returned two majors in each of two batches, Stages 2 and 3) | read-only |
| Validator (per language) | [roles/validator.md](roles/validator.md) | most capable | read-only |
| Orchestrator | this file | main session | the only writer |

Subagents return their output as their answer. They never edit the repository. The Portuguese translator works from Spanish that is already validated, so it runs one tier lower; if a stage's Portuguese validation reports a blocker or more than one major, raise it back and record the lesson.

## Batch

A batch is one family file or at most ~1,500 English source words, whichever is smaller; the pack states the batch's word count. Domain Cards: one Domain per batch, the three of a stage run in parallel, each Portuguese validator given the sibling candidates for head-word clashes. A form in the fixed block is copied from a published card, never retyped; a clash note quotes the English of both names. The brief names the classes that hold the Domain and the other Domain each of them holds, so a clash is judged against names the character can really have. A Domain over the word limit is split into batches that validate each other as siblings (Codex ran as two). The Portuguese translator checks every Spanish name that left the literal for the same clash in Portuguese before following it. A combined control label keeps the roll name the glossary gives. A figurative English name keeps its literal rendering: a name is never replaced by a description of the effect. Subclasses: up to three Classes per batch while it stays under the word limit (Stage 7 ran three batches of eighteen cards), with one fixed block common to the stage. Domains: split a Domain into batches under the limit. Class guides: one batch per Class. A machine-checked term is never shortened inside a coordination: each roll is named whole (`una tirada de ataque o una tirada de conjuro`) and `carta de Dominio` stays whole beside a Domain name. Bare-verb English names of one batch take one mood, the imperative. A head word shared with another card the character holds does not rename a card by itself: the candidate keeps the literal and the clash goes to the owner as a question (owner, Stage 10).

## Before a stage: source check

A guide is composed before it is translated: every line whose English is a card's line (or a creation question) takes that text's published translation, and only the lines with no source form the batch. `guideConsistencyErrors` holds the two together afterwards.

Before translating a family, the orchestrator confirms where its English text comes from. A family generated from `content/daggerheart-srd/v1.0/` is the SRD's text by construction. A family written by hand (the Transformations, from the SRD 2.0 PDF, which is not in the repository) is compared with its official source first: feature text, description, and guide. Text that is not the source's is corrected in English before anyone translates it, or reported to the owner as ours.

## Before a stage: conventions pass

Before the first batch of a stage, the orchestrator reads the stage's English text once for forms that will repeat across it (capitalization, plurals, a phrase pattern, names quoted inside other features) and that the glossary does not fix yet. It fixes one form for Spanish and one for Portuguese, records it in the glossary, and adds a check for it when a pattern can express it. A convention decided after text is published costs a correction across every file; decide it first.

When the names of a family share a pattern (the nine `-borne` Communities), the orchestrator asks the owner about the pattern before the first batch, with its alternatives side by side (a phrase, a compound, a single word) and a recommendation. It is the one question that comes first: every description depends on it.

Before the translator starts, the orchestrator lists in "Fixed for this batch" the names already taken by cards a character can hold with these, checks the scout's card names against the pack, and, when two batches run at once, reapplies a form fixed later to the candidates already written. After applying a validator's fix it rereads the whole sentence, and a form it fixes for a batch is first checked against the published cards of the same kind. A feature name starts from the literal, short rendering of the English; it is replaced only for a real clash, never only because an adjective has a gender when it describes the creature or the form. It also searches the published resources for each creature or example the batch names, so the same creature keeps one name, and it carries a word rejected for one language into the other language's fixed forms as rejected, with its cognate.

## Order inside a batch

1. **Pack**: `CARDS_I18N_BATCH=<family>[:<card id>,…] CARDS_I18N_PACK=<child change>/work/pack-<n>.md pnpm cards:i18n:pack`. The script writes the glossary rows the batch uses and the phrasing conventions, the sentences already translated in other cards, the names already published in other resources, and the English source with its control labels. `CARDS_I18N_GUIDES=without` leaves the guides out and `only` packs them alone (the Class guides are their own stage).
2. **Sense scout** → the pack's "Sense notes". Names the orchestrator fixes are written in sentence case, as they will be stored. The orchestrator then fills "Fixed for this batch": one form per recurring phrase with no glossary row, per name the scout flagged as misleading in its literal sense, and per wording a rule depends on ("that much", "that many" after a dice count).
   A scout's "Unverified remarks" (a declaration that seems to differ from the SRD, something that seems untranslated) are not part of the batch. The scout reads `AGENTS.md` and the specs in force before writing one. The orchestrator copies each to the open review change's register as unverified, with its source, and removes the section from the pack; it is never told to the owner as a finding, and a translation stage never changes a mechanic. It becomes a case or a question only after a verifier told to refute it has checked the definition, the SRD, the runtime, `AGENTS.md`, and the specs.
3. **Spanish translator** → translation, D2 proposals, doubts, names.
4. **Spanish validator** (fresh context, no translator notes) → findings.
5. Orchestrator applies clear fixes; for a real disagreement, **one arbitration round**: the item goes back to translator and validator with each other's argument. Still unresolved → D3.
6. **Portuguese translator**, with the validated Spanish as reference.
7. **Portuguese validator**, against English and the validated Spanish → findings; same fix and arbitration steps.
8. **Deterministic checks**: write the content files, run `pnpm cards:i18n:stamp`, then `pnpm test`. The catalog rejects a malformed document when it loads. `lib/card-translation-checks.test.ts` checks coverage, stale sources, parity of numbers, dice, and placeholders, the forbidden renderings (`forbidden-renderings.json`), and the required renderings (`required-renderings.json`: a glossary term in the English must appear as the glossary gives it). A parity difference that is correct is recorded in `resources/cards/content/translation-status.json` with its reason; never edit a check to pass.
9. Orchestrator records D2 decisions, writes the batch's **decisions document**, and runs the **learning loop** below.
10. Next batch starts. Answers are applied when they arrive.

Agents read the pack, the rules (`translation-context.md`), and their brief. They open the full glossary only for a term the pack does not carry, and say so: a term the pack missed is a lesson.

## Learning loop

The process changes at the moment a lesson is identified, in the same batch, not at the end of the stage. A lesson is anything the pipeline got wrong, caught late, or was asked twice.

| What happened | What changes, now |
| --- | --- |
| A term was decided or corrected | Glossary row for both languages; a row in `required-renderings.json` when its English form is unambiguous |
| A wrong rendering or a false friend appeared | Row in the false-friends register; a pattern in `forbidden-renderings.json` |
| A convention was decided (capitalization, a plural, a phrase pattern) | Glossary row, a check pattern, and a correction of every text already published |
| The validator caught what a machine could have caught | A new deterministic check, or a wider pattern in an existing one |
| An agent searched for what the pack should carry | The pack script carries it |
| A brief was misread, or a step was missing or wasted | The brief or this file is edited |
| The owner answered the same kind of question twice | The answer becomes a rule in the glossary and the question is not asked again |

Each lesson is one row in [lessons.md](lessons.md): stage, what happened, what changed, and the file that now holds it. A lesson with no change behind it is not recorded as done. Before a stage closes, the orchestrator rereads the stage's findings and owner answers for lessons not yet applied; a stage with none says so in its closing message.

## Context pack

One file per batch, in the child change's `work/` folder, deleted when the stage closes. Sections: "Glossary rows this batch uses", "Sentences already translated (use them verbatim)", "Names already published in other resources", "English source", "Fixed for this batch" (orchestrator), "Sense notes" (scout: per card, what each feature does in one plain line, and each word to resolve with the sense it has here), and, only until the orchestrator moves them out, "Unverified remarks" (scout).

## Translator output

1. The translated document: same JSON shape as the English one, `language` set, IDs untouched, text fields only. Each feature that has controls also carries `labels`: one text per label key of the English source in the pack. A label is a control's name on a button, switch, or box: short, in the glossary's terms, and consistent with the feature's translated name.
2. `D2 proposals`: English term | proposed rendering | where | why.
3. `Doubts`: card + feature | English text | chosen reading | alternative | why uncertain.
4. `Names`: English | proposed | alternatives | whether the cognate or the literal form carries another sense.

## Validator findings

```markdown
| # | Card | Feature | English (quoted) | Translation (quoted) | Problem | Severity | Suggested fix |
```

The evidence comes first: the validator quotes the English and the translation, states the problem, and only then grades it. A finding it cannot quote is not reported. Severity: **blocker** (wrong meaning, changed rule, missing or added rule), **major** (wrong or inconsistent game term, wrong register, false friend), **minor** (style, rhythm, typo). The validator also returns a back-translation of each feature's mechanics (cost, frequency, numbers, range, trigger, target) next to the source's, and for each name either "agree" or a dispute with its reason and its alternative.

A batch closes with zero blockers and zero majors in both languages.

## Orchestrator checklist

- [ ] Conventions pass done for the stage
- [ ] Pack built by the script; "Fixed for this batch" filled before the translator starts
- [ ] Spanish validated before Portuguese starts
- [ ] Every blocker and major fixed and revalidated
- [ ] D2 decisions recorded for both languages
- [ ] Deterministic checks pass
- [ ] Content files written by the orchestrator only; no mechanics in them
- [ ] Decisions document written: questions only for what is disputed, everything else listed as applied
- [ ] Lessons of the batch applied and recorded

## Task template for a stage's child change

```markdown
## 1. Prepare
- [ ] 1.1 Confirm the previous content stage is archived and its decisions are in the glossary
- [ ] 1.2 Conventions pass: forms that repeat across the stage, fixed and recorded
- [ ] 1.3 Look for tests that pin this family to English (`grep contentLanguage`)
- [ ] 1.4 Split the stage into batches (list them)

## 2. Batch <n>: <scope>   (repeat per batch)
- [ ] 2.1 Pack: script, sense scout, forms fixed for the batch
- [ ] 2.2 Spanish: translate, validate, fix
- [ ] 2.3 Portuguese: translate from English with validated Spanish as reference, validate, fix
- [ ] 2.4 Deterministic checks
- [ ] 2.5 Record D2 decisions; write content files
- [ ] 2.6 Write `dudas-lote-<n>.md`
- [ ] 2.7 Learning loop: apply and record this batch's lessons

## 3. Close the stage
- [ ] 3.1 Apply the owner's answers (Spanish, then Portuguese); record them; delete the decisions documents and `work/`
- [ ] 3.2 Add the family to `complete` for both languages in `resources/cards/content/translation-status.json` (`guidesComplete` for the guides stage)
- [ ] 3.3 Run lint, types, tests, build
- [ ] 3.4 View the translated cards in the app in `es` and `pt`
- [ ] 3.5 Learning loop: reread findings and answers for lessons not yet applied; record them
- [ ] 3.6 Validate the change and tick the stage in the parent change
```

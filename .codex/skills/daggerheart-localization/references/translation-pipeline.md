# Translation Pipeline

How one batch of Daggerheart card text is translated. The rules are in [translation-context.md](translation-context.md); the decision levels in [decision-levels.md](decision-levels.md); the role briefs in [roles/](roles/).

## Roles

| Role | Brief | Model tier | Access |
| --- | --- | --- | --- |
| Scout: precedent | [roles/scout-precedent.md](roles/scout-precedent.md) | fast | read-only |
| Scout: sense | [roles/scout-sense.md](roles/scout-sense.md) | fast | read-only |
| Spanish translator | [roles/translator-es.md](roles/translator-es.md) | most capable | read-only |
| Portuguese translator | [roles/translator-pt-br.md](roles/translator-pt-br.md) | most capable | read-only |
| Validator (per language) | [roles/validator.md](roles/validator.md) | most capable | read-only |
| Orchestrator | this file | main session | the only writer |

Subagents return their output as their answer. They never edit the repository.

## Batch

A batch is one family file or at most ~1,500 English source words, whichever is smaller. Subclasses: one batch per Class. Domains: one batch per Domain. Class guides: one batch per Class.

## Order inside a batch

1. **Scouts**, in parallel → context pack. If the pack shows a recurring phrase with inconsistent precedent or no glossary entry, the orchestrator fixes one form for Spanish and one for Portuguese in the pack before any translator starts (D2, provisional), so translator and validator do not each pick a different variant.
2. **Spanish translator** → translation, D2 proposals, doubts.
3. **Spanish validator** (fresh context, no translator notes) → findings.
4. Orchestrator applies clear fixes; for a real disagreement, **one arbitration round**: the item goes back to translator and validator with each other's argument. Still unresolved → D3.
5. **Portuguese translator**, with the validated Spanish as reference.
6. **Portuguese validator**, against English and the validated Spanish → findings; same fix and arbitration steps.
7. **Deterministic checks**: write the content files, run `pnpm cards:i18n:stamp`, then `pnpm test`. The catalog rejects a malformed document when it loads (unknown IDs, a missing feature, empty text, a field that is not text). `lib/card-translation-checks.test.ts` checks coverage, stale sources, parity of numbers, dice, and placeholders, and the forbidden renderings register. A parity difference that is correct (a number written as a word) is recorded in `resources/cards/content/translation-status.json` with its reason; never edit the check to pass.
8. Orchestrator records D2 decisions in the glossary or the register, writes the content files, and writes the batch's **decisions document**.
9. Next batch starts. Answers are applied when they arrive.

## Context pack (scout output, translator and validator input)

```markdown
# Context pack — <batch>

## Glossary terms present
| English | Spanish | Portuguese | Cards |

## Precedent in the repository
| English | Spanish in use | Portuguese in use | Where (file + id) |

## Cards
### <card id> — <English name>
- Family / Domain / Class / Tier:
- SRD source: <file> › <heading>
- What it does (one line per feature, plain words):
- Words to resolve: <word> → <sense here> (why)

## Missing terms (candidates for D2)
## Open questions for the translator
```

## Translator output

1. The translated document: same JSON shape as the English one, `language` set, IDs untouched, text fields only. Each feature that has controls also carries `labels`: one text per key of the English labels, which the orchestrator puts in the context pack from `CARDS_I18N_LABELS=<file> pnpm cards:i18n:labels`. A label is a control's name on a button, switch, or box: short, in the glossary's terms, and consistent with the feature's translated name.
2. `D2 proposals`: English term | proposed rendering | where | why.
3. `Doubts`: card + feature | English text | chosen reading | alternative | why uncertain.
4. `Names`: English | proposed | alternatives (for the decisions document).

## Validator findings

```markdown
| # | Severity | Card | Feature | English | Translation | Problem | Suggested fix |
```

Severity: **blocker** (wrong meaning, changed rule, missing or added rule), **major** (wrong or inconsistent game term, wrong register, false friend), **minor** (style, rhythm, typo). The validator also returns a back-translation of each feature's mechanics (cost, frequency, numbers, range, trigger, target) next to the source's.

A batch closes with zero blockers and zero majors in both languages.

## Orchestrator checklist

- [ ] Context pack covers every card of the batch and fixes one form for every recurring phrase
- [ ] Spanish validated before Portuguese starts
- [ ] Every blocker and major fixed and revalidated
- [ ] D2 decisions recorded for both languages
- [ ] Deterministic checks pass
- [ ] Content files written by the orchestrator only; no mechanics in them
- [ ] Decisions document written, grouped, with a recommendation per group

## Task template for a stage's child change

```markdown
## 1. Prepare
- [ ] 1.1 Confirm the previous content stage is archived and its decisions are in the glossary
- [ ] 1.2 Split the stage into batches (list them)

## 2. Batch <n>: <scope>   (repeat per batch)
- [ ] 2.1 Scouts: context pack
- [ ] 2.2 Spanish: translate, validate, fix
- [ ] 2.3 Portuguese: translate from English with validated Spanish as reference, validate, fix
- [ ] 2.4 Deterministic checks
- [ ] 2.5 Record D2 decisions; write content files
- [ ] 2.6 Write `dudas-lote-<n>.md`

## 3. Close the stage
- [ ] 3.1 Apply the owner's answers (Spanish, then Portuguese); record them; delete the decisions documents
- [ ] 3.2 Add the family to `complete` for both languages in `resources/cards/content/translation-status.json` (`guidesComplete` for the guides stage)
- [ ] 3.3 Run lint, types, tests, build
- [ ] 3.4 View the translated cards in the app in `es` and `pt`
- [ ] 3.5 Validate the change and tick the stage in the parent change
```

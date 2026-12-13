## Context

Card data is split in `resources/cards/definitions/*.json` (mechanics) and `resources/cards/content/en/*.json` (names, descriptions, rules text, class guides). Only English content exists, and `lib/card-catalog.ts` serves it for every language. Pending per language: ~33,000 words across seven families, plus ~500 control labels and ~40 hardcoded strings.

How the rest of the localized content is loaded today, which this program replicates:

- `lib/character-creation-catalog.ts`: static imports of `content/en.json`, `es.json`, `pt-br.json`; a `contents[language]` map; each lookup falls back to English (`contents[language].classItems[id] ?? englishClassItems[id]`).
- `lib/equipment-catalog.ts` and `lib/resources.ts`: static imports of every `*-{en,es,pt-br}*.json` file, registered with a `language` field.

There is no earlier OpenSpec change for translation; the existing translations predate the archive. The process precedent is the Domain curation series: one foundation change that fixed the contract (`cards-domain-curation-foundation`) followed by independent increments per group of domains. This program has the same shape, with the rules and the agent network as the contract.

The lesson from the earlier translations: errors came from translating words without their setting ("magazine" → "revista" instead of "cargador"). Context is the main quality lever, so it is the centre of this design.

## Goals / Non-Goals

**Goals:**
- Every translation is made and validated with the fantasy tabletop RPG setting in view.
- Clear levels of decision so agents know what they may settle and what goes to the owner, without stopping the work.
- Mechanics defined once and shared by every language version.
- A network of agents with distinct jobs and separate contexts.
- Work lands in small stages, each reviewable and shippable.
- Loading behaves like the content already localized.

**Non-Goals:**
- Translating cards in this change.
- Translating the SRD Markdown under `content/daggerheart-srd/v1.0/`, internal IDs, enum values, or developer notes such as `manualReason`.
- Lazy loading, language packs, or bundle optimisation.
- Re-translating Adversaries, Environments, Equipment, or Colossus. A wrong term found there is recorded and fixed in a separate change.

## Decisions

### 1. Translation rules: fantasy TTRPG context first

The rules are written to `.codex/skills/daggerheart-localization/references/translation-context.md` and linked from `SKILL.md`. They are the first input of every translator and validator.

1. **Frame.** The text belongs to Daggerheart, a fantasy tabletop roleplaying game. The reader is a player at the table reading a card. Read every word in that setting before any other: weapons and gear, magic, creatures, adventuring, and game mechanics.
2. **Resolve the sense before translating.** For any word with more than one meaning, decide what it refers to from the card (family, Domain, Class, what the feature does) and from the SRD passage it comes from. Translate the thing, not the word. "Magazine" on a weapon is "cargador", never "revista". The same care applies to words such as charge, bolt, round, mark, clear, check, save, level, spotlight, scene, rest, and vault, each of which has a game sense that differs from the everyday one.
3. **Game terms are fixed.** A capitalised or recurring mechanical term uses the glossary equivalent exactly. If it is not in the glossary it is a D2 decision, never an improvised synonym.
4. **Mechanical fidelity.** Numbers, dice expressions, ranges, durations, costs, triggers, targets, frequency ("once per rest"), and modality (can, may, must) come out identical in meaning. Nothing is added, softened, clarified, or omitted. Ambiguity in the SRD stays ambiguous unless a D3 decision says otherwise.
5. **Register.** Second person, addressed to the player: neutral Latin American Spanish with "tú" and no "vosotros"; Brazilian Portuguese with "você". Editorial fantasy tone, short sentences as on a printed card.
6. **Names.** Card, feature, Class, Subclass, Domain, Ancestry, Community, and Beastform names are translated for meaning and tone in the setting, not word for word. A name the validator agrees with is applied and recorded; a disputed name is D3 (adjusted in the pilot retrospective).
7. **Precedent.** A term already translated in the repository's resources or UI is reused. Changing an established term is D3.
8. **Units and formatting.** Follow the glossary convention already in use (for example "15 metros de cuerda (50 pies)"). Keep Markdown structure, line breaks, and placeholders.
9. **Doubt is reported, not hidden.** If the sense cannot be settled from the context pack, the translator gives its best rendering and flags it with the alternatives. A silent guess is a defect.
10. **False-friends register.** Every sense trap found (starting with "magazine") is added to a table in the same file with the wrong and right rendering per language, so it is caught the next time.

### 2. Decision levels

| Level | What | Who decides | Record |
|---|---|---|---|
| D0 | Term is in the glossary or in the false-friends register | Nobody: it is applied | Enforced by the conformance check |
| D1 | Ordinary wording, word order, sentence splitting within the rules | Translator | None |
| D2 | A recurring or capitalised term missing from the glossary; a sense that needed the SRD to settle; a new false friend | Translator proposes, validator agrees, orchestrator records | Glossary or false-friends register, in the same stage, for both languages |
| D3 | Disputed names; changing an established translation; an SRD ambiguity that affects rules; a translator–validator disagreement that survives one arbitration round | Project owner | A decision list presented once per batch; resolved before the stage closes |

D3 items never block the rest of a batch or the next batch: work proceeds with the recommended rendering marked provisional.

**Decisions document.** When a batch has been processed, the orchestrator writes one temporary file, `dudas-lote-<n>.md`, in the child change folder, in Spanish. It groups similar doubts so they are answered together:

| Group | Example |
|---|---|
| Names | The 6 Transformation names and their 12 feature names, as one table with the recommended rendering |
| Missing terms | A recurring game term that needs a glossary entry |
| Sense | A word whose meaning needed the SRD and is still uncertain |
| SRD ambiguity | A source sentence that reads two ways and affects a rule |
| Established translations | A term already used in other resources that looks wrong |

Each group states a recommendation and can be accepted whole ("acepto el grupo") or answered item by item. Each item shows the English source, the card it comes from, and the alternatives. Answers are applied to the provisional text, recorded in the glossary or the false-friends register, and the file is deleted; a stage is not archived while one exists. Reviewing the pending documents with the owner is a required step before every close: of a stage, of stage M, and of the program. Doubts that come up outside a batch (setup, tooling, retrospective) use the same document and the same review. Only Spanish appears in the document: the Portuguese rendering of each decision is derived from the Spanish answer.

### 3. Agent network

```
                 Orchestrator (main session)
        slices batches · arbitrates · escalates D3 · writes files
                              │
        ┌─────────────────────┼──────────────────────┐
        ▼                     ▼                      ▼
   Pack + sense scout    Translators            Validators
   script, then a fast   1st Spanish            1st Spanish
   read-only scout       2nd Portuguese,        2nd Portuguese,
   ─ glossary rows       with validated         against English and
   ─ phrase memory       Spanish as reference   validated Spanish
   ─ sense notes         → translation +        NOT the translator's
        │                decisions + doubts     notes → findings
        └──── context pack ───┘                      │
                              └──── deterministic checks (scripts) ────┘
```

Order inside a batch: pack script and sense scout → Spanish translation → Spanish validation and fixes → Portuguese translation → Portuguese validation and fixes → checks → decisions document. Spanish is where meaning is settled; Portuguese inherits it.

- **Pack script and sense scout** (adjusted in the pilot retrospective). `pnpm cards:i18n:pack` writes one context pack per batch: the glossary rows the batch uses, the sentences already translated in other cards, the names already published in other resources, and the English source. One fast, read-only scout adds the SRD passage each card comes from, a one-line note of what each feature does, and every polysemous word with the sense it has here. Agents read the pack instead of the whole glossary.
- **Spanish translator** (most capable model). Receives the rules and the context pack, which holds the English batch and the glossary rows it uses. Returns the translated document, its D2 proposals, and its flagged doubts.
- **Portuguese translator** (balanced model since the retrospective; raised back if its validation reports a blocker or more than one major). Runs after the Spanish text of the batch is validated. Receives the same inputs plus the validated Spanish as reference for sense, naming, and tone. It translates from the English source, not from the Spanish, so Spanish phrasing does not leak into Portuguese; where the Spanish settled an ambiguous sense or a name, Portuguese follows that decision.
- **Validator** (most capable model; fresh context; one per language). Receives the English source, the translation, the rules, and the context pack, but not the translator's reasoning. The Portuguese validator also receives the validated Spanish and reports any place where Portuguese and Spanish disagree in meaning. It checks sense in context, mechanical fidelity, glossary use, register, and tone, and it back-translates each feature's mechanics to compare them with the source. Findings are graded: *blocker* (wrong meaning or changed rule), *major* (wrong term, wrong register), *minor* (style).
- **Deterministic checks** (scripts from Stage 0): ID parity, numbers and dice parity, placeholders, glossary conformance, false-friends register, coverage.
- **Orchestrator** (main session). Applies fixes for clear findings, runs one arbitration round on disagreements by sending the specific item back to translator and validator with each other's argument, records D2 decisions, and collects D3 for the owner. It writes the files; subagents do not edit the repository.

Role briefs are written once to the skill (`references/roles/`) and exposed as subagent definitions that point to them, so the same brief serves any tool. Models are named by tier in the briefs and revisited after the pilot.

The owner cannot review Portuguese, so Portuguese is anchored to the Spanish the owner can review: earlier translations in this repository reached good Portuguese that way. When an owner answer changes a Spanish rendering, the Portuguese counterpart is updated by the Portuguese translator and revalidated, without a second question to the owner. Blockers and majors must be zero in both languages to close a batch.

### 4. Stages and child changes

The manifest is [stages.md](stages.md). This change delivers stage M (rules, levels, briefs, manifest). After M, its spec is synced to the main specs so children can rely on it, and the change stays open as the tracker.

Each child change:
- is named as in the manifest and states its stage number and this change as its parent;
- carries only the delta spec listed for its stage;
- uses the task template in the `card-translation-program` spec (pack → Spanish translate and validate → Portuguese translate and validate → checks → decisions document → apply answers → completion flag → browser spot check);
- is created only when the previous content stage is archived.

Stage 2 (Transformations, ~700 words) was the pilot. Its retrospective (2026-12-13) changed the pipeline: questions to the owner only for what is disputed, a script-built context pack with a phrase memory, a required-renderings check, evidence before severity in validation, a conventions pass before each stage, a lower tier for the Portuguese translator, and a learning loop that applies each lesson when it is identified (`references/lessons.md`). Later stages keep adjusting the pipeline the same way.

### 5. Loading replicates the existing pattern

Stage 0 adds `resources/cards/content/es/` and `pt-br/` mirroring `en/`, imports them statically in `lib/card-catalog.ts` and `lib/beastform-catalog.ts`, and looks content up by language with English fallback per card, the same way `lib/character-creation-catalog.ts` does per entry. Weight is not a decision: it follows what Equipment, Adversaries, and character-creation content already do.

### 6. Review and licence

The owner's involvement is the decisions document of each batch, in Spanish, and the pilot retrospective. There is no owner review of Portuguese and no "unreviewed" marker. Translated card text is published like the SRD resources already translated in `resources/`, with the same attribution; no separate licence task.

### 7. One source of mechanics, linked language versions

```
resources/cards/definitions/<family>.json      mechanics, once, for all languages
        ▲ card ID + feature ID
        ├── content/en/<family>.json           text only
        ├── content/es/<family>.json           text only
        └── content/pt-br/<family>.json        text only
```

This split already exists: the English content documents hold only names, descriptions, guides, rules text, class items, and Beastform examples and advantage labels; states, actions, costs, dice, and limits live in `definitions/`. The runtime reads mechanics from the definition and never from text, so a card behaves identically in every language. The program keeps it that way:

- A translated document may contain only the text fields its English counterpart has. Validation (Stage 0) rejects any other field.
- IDs and enum values inside content (feature IDs, Beastform advantage IDs) must equal the English document's; they are the link, not text.
- The control labels added in Stage 1 are text keyed by action or state ID; the action or state itself stays in the definition.
- A mechanics fix is made once in `definitions/`. If it changes the English rules text, the stale-source check flags the translations that need updating.

## Stage M decisions (owner, 2026-11-17)

Reviewed from `dudas-etapa-m.md`, now deleted. The answers are recorded in the glossary section "Canonical Rules Phrasing": `clear` is `limpiar`; `gain` is `ganar`; resources are counted as nouns (`3 Esperanzas`); range names are fixed labels, with `Rango` as the field label and `alcance` inside sentences (`dentro del alcance Lejos`); Hit Points is `Punto de Vida`, abbreviated `PV`; the remaining proposed forms were accepted as written. Portuguese equivalents were derived from these answers. Already-published mistranslations are corrected in a separate change after the pilot (see `stages.md`).

## Dry run (stage M)

The full chain was run once on three cards (Galapa, Bolt Beacon, Smite) without writing content: two scouts, Spanish translator, Spanish validator, Portuguese translator, Portuguese validator.

- Formats held: context pack, translator output, findings table, and mechanics back-translation all came back as specified.
- Both languages passed with no blocker and no major finding; the mechanics matched the source in every feature.
- Sense traps in the batch (`shell`, `bolt`, `charge`, `cleared`) were resolved correctly from the context pack.
- The Portuguese translator caught an over-general rule in the register (`roll` → `teste` is wrong for damage rolls); the register was corrected.
- Main lesson: where precedent is inconsistent, translator and validator each chose a different variant ("within Far range", "clear", counting Hope). The pipeline now has the orchestrator fix one form in the context pack before translating, and the open forms are in `dudas-etapa-m.md`.
- Soft line wraps inherited from the SRD Markdown are not structure; the rules now say to drop them, and the Stage 0 parity check must ignore them.

## Risks / Trade-offs

- [Agents agree with each other and still miss the sense] → The validator works without the translator's reasoning, back-translates mechanics, and the false-friends register grows with every catch; the pilot is read in full by the owner in Spanish.
- [Term drift across stages] → One content stage at a time, D2 recorded before the next batch, conformance check on every batch.
- [Cost of several agents per batch] → A script builds the context pack so agents read one file; batches are small; model tiers were tuned after the pilot and are revisited by the learning loop.
- [English source changes after translation] → Stale-source hashes from Stage 0 flag the affected features.
- [A long-lived open change] → Its own spec is synced after stage M; the rest of its life is ticking stage checkboxes.
- [Too many D3 questions] → They are grouped by kind in one decisions document per batch, each group with a recommendation that can be accepted whole.
- [Portuguese inherits a Spanish mistake] → The Portuguese translator works from the English source and its validator compares against both; a mismatch between the two languages is reported, which also catches Spanish errors.

## Migration Plan

No data migration. Stage M changes only documentation and agent definitions. From Stage 0 on, each child ships independently; rolling one back removes its files or reverts its code without affecting stored characters, which hold IDs only.

## Resolved Questions

- *Names before or after translating?* After. Names are translated provisionally with the batch and decided in its decisions document; an approved name is then replaced everywhere it was used. Later stages start from approved names, which is why Classes come before Subclasses and Domains.
- *A second Portuguese validator?* No. Portuguese is anchored to the validated Spanish instead.
- *English name on translated cards?* Yes, always (option A): the English name appears under the translated name as secondary text, because printed cards and mixed-language tables use the English names. Stage 1 implements it.

## Open Questions

- None for the program. Product doubts of a stage go to that stage's decisions document.

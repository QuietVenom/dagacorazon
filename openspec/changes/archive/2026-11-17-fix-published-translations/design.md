## Context

Inventory taken on 2026-11-17 (counts are occurrences):

| Area | Spanish | Portuguese |
|---|---|---|
| UI: "PG" / "Puntos de golpe" | 27 / 5 in 8 files | already "PV" / "Pontos de vida" |
| Resources: "HP" left in English | 108 | 106 |
| Resources: "PG" / "puntos de golpe" / "puntos de vida" | 8 / 3 / 2 | "PV" 11, "pontos de vida" 4 |
| `spotlight` as a broken verb ("para foco…") | ~25 | ~42 |
| Entries stored without accents | 10 | 7 |
| "un Esperanza" / "seu Proficiência" | 12 | 6 |
| "Proficiencia" (glossary: Competencia) | 6 | n/a |

The single-word false friends (Staff, Club, Miasma Bolt, Volley, kite, "el rollo", Vault Guardian, and the rest) occur one to six times each; the skill's false-friends register lists each with its correct rendering. All were verified in the files.

The owner's decisions from the card program apply: Hit Points is `Puntos de vida` / `PV`; `MJ` and `PJ`; `Competencia`; `Tier` stays `Tier`; `spotlight` as a verb is `poner el foco en` / `colocar em foco`. The translation rules, decision levels, and role briefs live in `.codex/skills/daggerheart-localization/references/`.

## Goals / Non-Goals

**Goals:**
- One Hit Points term per language everywhere a Spanish or Portuguese user reads it.
- No registered false friend left in published resources.
- Accents and agreement restored where they were lost.
- A check that keeps these from coming back.

**Non-Goals:**
- Restyling prose that is correct and already canonical. The audit fixes meaning, mechanics, terms, and canonical phrases; it does not polish flavour text.
- Changing English text, IDs, enum values, structure, or numbers.
- Migrating text already saved in user brews or canvas stat blocks.

## Decisions

### 1. Three kinds of fix, three methods

| Kind | Examples | Method |
|---|---|---|
| Term swap with no grammar change | "PG" → "PV", "HP" → "PV", "Proficiencia" → "Competencia", "Club:" → "Garrote:" | Scripted replacement from an explicit occurrence list, each hit reviewed in context before applying |
| Sentence needs rewriting | "para foco el Ogro", "el rollo se realiza…", "tira dano severo", tactics lists with "cometa" / "pipa" | Translator agent re-renders the sentence from the English source with the rules and glossary; validator checks it |
| Whole entry lost its accents | The 10 Spanish and 7 Portuguese ASCII-folded entries | Translator agent restores the entry from its English source and the folded text, keeping wording where it was correct; validator checks it |

The occurrence list comes first: a scout produces, per file and entry ID, every hit of every defect class. Nothing is replaced by a blind global search, because "HP" and "PG" can appear inside names or English fragments, and "rango"/"nivel" are usually correct.

### 2. "HP" in resources becomes "PV"
The glossary said to keep existing conventions for `HP` "unless the repository is explicitly being normalized". This change is that normalization, following the owner's decision. Spanish and Portuguese both use `PV`. The Horde shorthand `Horda (X/CV)` is updated only after the owner confirms what it should read (see Open Questions).

### 3. Same agents and decision levels as the card program
Scouts, Spanish translator and validator, then Portuguese from the English source with the validated Spanish as reference; the orchestrator is the only writer. D3 doubts go to a decisions document in this change's folder, grouped by kind, and are reviewed with the owner before the change closes. Batches: UI copy; Adversaries; Environments and Colossus; Equipment.

### 4. Regression guard
A test reads a small data file of forbidden renderings per language (the "Wrong" column of the false-friends register, untranslated `HP`, `PG`, `Puntos de golpe`, and the known accent-stripped words such as `Estres`, `Reaccion`, `fisico`, `Esperanca`, `voce`) and scans Spanish and Portuguese resources and UI copy. Each rule can carry an allow-list for legitimate hits. When the card program's Stage 0 adds its conformance script, this data file becomes one of its inputs rather than a second mechanism.

### 5. Structure parity is checked, not assumed
Before and after, a script compares each localized file with its English counterpart: same entry IDs and order, same numeric and dice values, same field set. Only string values may differ from the previous version of the same file.

### 6. Full audit instead of pattern search (added 2026-11-17)
The first pass started from regular expressions and missed about half of the real defects; the validators found them by reading. So the second pass has no candidate list: every entry is read.

- Unit of work: one resource file per language, split into batches of about 20 entries (Adversaries: 127 entries → 7 batches; Environments: 1; Equipment: one per category file; Colossus and character-creation content: 1 each).
- For each batch the validator receives the English and the localized entries side by side and returns, per feature, the mechanics it reads from the translation (cost, frequency, numbers and dice, range, duration, trigger, target, optional or mandatory) next to the English, plus findings graded blocker / major / minor.
- A translator then produces the patch for blockers and majors and for the canonical phrasing of Decision 7 in the same strings, so each string is rewritten once. Spanish first; Portuguese from the English with the validated Spanish as reference.
- A published rules error is always a blocker and is listed by name in the batch report, as the Tirano Cenizo countdown was.

### 7. Canonical phrasing pass (added 2026-11-17)
The glossary section "Canonical Rules Phrasing" is the target. The pass covers resources in both languages and Spanish and Portuguese UI copy that states rules (`lib/adversary-features.ts`, `lib/colossus-features.ts`, `lib/feature-library.ts`, `lib/information.ts`, level-up and guide copy).

- Mechanical phrases only: verbs and formulas listed in the glossary section. Sentences are otherwise left as written.
- Form of address is unified: Spanish `tú` imperative (`marca`, `gasta`), Portuguese `você` (`marque`, `gaste`). Mixed `usted` forms ("Marque", "Gaste", "Coloque") in Spanish are changed.
- `phy` and `mag` exist in two different places. In Equipment they are the value of the `damageType` field, identical in the three languages: that is a stored code, read by the normalizer and by equipment logic, and it is **not** touched. In Adversaries they are the last word of the visible weapon line (`Garrote: Muy cerca | 1d10+2 phy`): that is display text, and `normalizeAttackType` already accepts `phy`, `mag`, `físico`, and `mágico` (case- and accent-insensitive), so the Spanish and Portuguese lines are written out (`físico`, `mágico`). Today they are mixed (Spanish: 80 `físico`, 21 `phy`). The combined form `phy/mag` is changed only if the normalizer is confirmed to accept its localized spelling; otherwise it stays.
- Deterministic where possible: a script proposes replacements for fixed formulas (`obtienes un Miedo` → `ganas un Miedo`), and every proposal is confirmed by the translator in context, because the same word can be correct elsewhere ("elimina" as destroy, "recupera" as heal).
- The regression guard gains rules for the superseded formulas, with allow-lists.

### 8. Same defect, same fix (added 2026-11-17)
When the owner has approved a kind of fix (for example "movimiento tiempo de inactividad" → "movimiento de descanso"), the same fix applies to every identical defect ("Durante tiempo de inactividad" → "Durante el descanso") without another question. Each such extension is named in the batch report so the owner can object. A new name or a new term is never covered by this rule.

### 9. Loose ends (added 2026-11-17)

Measured on the corrected files:

| Loose end | Spanish | Portuguese | Decision |
|---|---|---|---|
| "tarjeta" for card in UI copy | 30 uses in `guides.ts` (11), Builder `copy.ts` (10), `domain-loadout/manager.tsx` (8), Sheet `copy.ts` (1); "carta" 131 elsewhere | already "carta" | Replace with "carta". Same gender, so no agreement changes |
| "On a success" | 4 forms, 68 uses | "Em caso de sucesso" 60, "Em um sucesso" 2 | One impersonal formula per language (owner picks the Spanish one); "On a failure" follows the same shape |
| Capitalisation of feature titles and item names | sentence case 612, Title Case 48, mixed 15 | sentence case 271, Title Case 390, mixed 8 | Sentence case in both languages: first word capitalised, then only proper nouns and glossary game terms. Stored uppercase entry names are unaffected |
| English game words in UI copy | "feature(s)" 24, "trigger" 1, Class names 20, Domain names 19 | to be listed by the scout | "feature" → "rasgo" (already the UI word); "trigger" → "disparador"; Class and Domain names per the owner's decision |
| Near-duplicate names | RECLUTA / RECLUTA GIGANTE | CONSCRITO / RECRUTA GIGANTE (already distinct) | Rename the Conscript in Spanish (owner picks) |

- **Success formula.** The English is impersonal, and the personal Spanish forms force a subject that is often wrong ("Si tienes éxito" addresses the GM in a feature where the adversary attacks). The impersonal formula removes the question. Sentences where the English itself names the subject ("If the Ogre succeeds against…") keep it.
- **Capitalisation.** Sentence case is the orthographic norm in Spanish and Portuguese and is already what most Spanish strings do. Game terms from the glossary keep their capital inside a title ("Golpe de Esperanza"). The rule is added to the translation rules so the card program follows it. Applying it is scripted from a list and confirmed per string, because a capital can be a proper noun.
- **Class and Domain names are a naming decision shared with the card program.** They are decided once here, written to the glossary, and applied to UI copy in this change. Card titles keep their English content until the card program's Classes and Domain stages, where the same names are used and the English name stays visible as secondary text (option A), so the interim mismatch is between a translated guide and a not-yet-translated card.
- **Decisions first.** These five need owner answers before any edit (success formula, casing rule, Class names, Domain names, Conscript name), so the section starts with one decisions document and nothing is applied provisionally: every item is a visible, file-wide choice.

## Risks / Trade-offs

- [A scripted swap hits a legitimate string] → Occurrence list reviewed hit by hit; allow-list in the guard.
- [Restoring a folded entry changes wording the owner liked] → Translator is told to keep wording and only restore accents and fix listed defects; the diff per entry is small and reviewable.
- [Tests assert old strings] → Two known assertions on "PG"; update them with the copy.
- [Users notice names changed, such as "Personal" → "Bastón"] → Intended; saved copies keep their text.
- [The audit turns into a full re-translation] → Only meaning, mechanics, terms, and the listed canonical phrases are changed; flavour text that is correct is left alone, and each batch reports how many strings it touched.
- [Canonical rewording introduces new errors] → Each reworded string goes through the same validator and the numbers and dice parity check.
- [Volume: about 500 entries per language] → Batches of about 20 entries, Spanish then Portuguese, with a decisions document per batch only when a name or term needs the owner.

## Migration Plan

No data migration. Text-only changes shipped together. Rollback is a revert of the resource and copy files.

## Open Questions

- Horde shorthand: English `Horde (X/HP)` is `Horda (X/CV)` in the glossary. Should it become `Horda (X/PV)`? Proposed: yes.
- "Vault Guardian" in Spanish: keep "Guardián de la Bóveda" or change to "Cámara acorazada"? Portuguese "Abóbada" is wrong either way.

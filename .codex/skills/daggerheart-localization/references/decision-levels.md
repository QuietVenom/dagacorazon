# Translation Decision Levels

Every choice made while translating belongs to one of four levels. The level says who decides and what must be recorded.

| Level | What | Who decides | Record |
| --- | --- | --- | --- |
| **D0** | The term is in the glossary or in the false-friends register | Nobody: it is applied | Enforced by the conformance check |
| **D1** | Ordinary wording, word order, sentence splitting, within the rules | Translator | None |
| **D2** | A recurring or capitalised term missing from the glossary; a sense that needed the SRD to settle; a new false friend | Translator proposes, validator agrees, orchestrator records | Glossary or false-friends register, in the same stage, for Spanish and Portuguese |
| **D3** | A disputed name; changing an established translation; an SRD ambiguity that affects rules; a disagreement that survives one arbitration round | Project owner | A question in the batch's decisions document |

## Names

A name the translator proposes and the validator agrees with is applied and recorded in the glossary without a question. A name is **disputed**, and becomes a D3 question, when the validator disputes it, when its cognate or literal form carries another sense, when it clashes with a name already published, or when it changes a name the owner already decided. An undisputed name is still listed for the owner, who may change any of them at any time.

## D3 never stops the work

- The batch continues with the recommended rendering, marked **provisional**.
- The next batch starts without waiting for answers.
- When a batch has been processed, the orchestrator writes **one** decisions document for it.
- A stage is not archived while a decisions document exists. Reviewing the pending documents with the owner, group by group, is a required step before closing any stage or the program.
- A doubt that comes up outside a batch (setup, tooling, a retrospective) goes into a decisions document too and gets the same review.
- The owner is asked about **Spanish only**. The Portuguese rendering of each answer is derived by the Portuguese translator and revalidated, without a second question.

## Decisions document

- File: `dudas-lote-<n>.md` in the child change folder (`openspec/changes/<child-change>/`). Temporary.
- Language: Spanish.
- It has two parts. **Preguntas**: only D3 items, each a real choice with a recommendation. **Aplicado sin preguntar**: every name and term applied without a question, as a compact list the owner may object to. A batch with no question still writes the list.
- A document blocks the stage only while a question is unanswered; the owner's go-ahead to close the stage accepts the applied list.
- Similar doubts are grouped so a whole group can be answered at once. Groups, in this order, omitting empty ones: **Nombres**, **Términos que faltan en el glosario**, **Sentido incierto**, **Ambigüedad del SRD**, **Traducciones establecidas**.
- Every group states a recommendation. Every item shows the English source, the card it comes from, the recommended rendering, and the alternatives.
- After the owner answers: apply the answers to the provisional text (Spanish, then Portuguese), record them in the glossary or the false-friends register, and delete the file.

### Template

```markdown
# Dudas del lote <n> — <etapa> (<familia / archivo>)

Responde por grupo ("acepto el grupo") o por punto. Lo marcado como
provisional ya está aplicado con la recomendación; nada se detiene mientras
respondes.

## 1. Nombres

Recomendación: aceptar la columna "Propuesta".

| # | Inglés | Carta | Propuesta | Alternativas | Nota |
|---|--------|-------|-----------|--------------|------|
| 1.1 | … | … | … | … | … |

Respuesta: ☐ Acepto el grupo ☐ Cambios: …

## 2. Términos que faltan en el glosario

Recomendación: …

| # | Inglés | Dónde aparece | Propuesta | Alternativas | Por qué |
|---|--------|---------------|-----------|--------------|---------|

Respuesta: ☐ Acepto el grupo ☐ Cambios: …

## 3. Sentido incierto

| # | Texto en inglés | Carta | Lectura elegida | Otra lectura posible | Qué cambia |
|---|-----------------|-------|-----------------|----------------------|------------|

Respuesta: …

## 4. Ambigüedad del SRD

| # | Texto en inglés | Carta | Lecturas | Traducción que conserva la ambigüedad |
|---|-----------------|-------|----------|----------------------------------------|

Respuesta: …

## 5. Traducciones establecidas

| # | Término | Dónde ya se usa | Traducción actual | Problema | Propuesta |
|---|---------|-----------------|-------------------|----------|-----------|

Respuesta: …
```

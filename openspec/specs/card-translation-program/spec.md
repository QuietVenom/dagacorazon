# card-translation-program Specification

## Purpose

Define how Daggerheart card text is translated into Spanish and Brazilian
Portuguese: the fantasy tabletop RPG context rules, the decision levels, the
agent roles, the single source of mechanics shared by every language version,
and the staged delivery through child changes.

## Requirements

### Requirement: Card text is translated in fantasy tabletop RPG context
Every card translation SHALL be produced and validated treating the text as part of a fantasy tabletop roleplaying game read by a player at the table. Before translating, a word with more than one meaning SHALL be resolved to the thing it refers to using the card it appears on and the SRD passage it comes from. The translation rules, including register per language, naming, precedent, and a register of false friends, SHALL be kept in the `daggerheart-localization` skill and SHALL be given to every translator and validator. A sense that cannot be settled SHALL be flagged with its alternatives rather than guessed silently.

#### Scenario: Word with an everyday and a game sense
- **WHEN** a weapon's text mentions its "magazine"
- **THEN** the Spanish text uses "cargador" and not "revista", and the trap is listed in the false-friends register

#### Scenario: Sense cannot be settled
- **WHEN** the context pack does not make clear which sense a word has
- **THEN** the translator gives its best rendering, flags the item with the alternatives, and the item is reviewed before the batch closes

#### Scenario: Established precedent
- **WHEN** a term already has a translation in the repository's localized resources or UI
- **THEN** the translation reuses it unless the owner decides to change it

### Requirement: Translations preserve mechanics exactly
A translated rules text SHALL keep the same numbers, dice expressions, ranges, durations, costs, triggers, targets, frequency limits, and modality as the English source, and SHALL NOT add, soften, clarify, or omit a rule. Recurring mechanical terms SHALL use the glossary equivalent exactly. An ambiguity in the source SHALL remain in the translation unless the owner decides otherwise.

#### Scenario: Cost and frequency
- **WHEN** the source says a feature can be used once per rest by spending 2 Hope
- **THEN** the translation states the same frequency and the same cost with the glossary terms

#### Scenario: Modality
- **WHEN** the source says the player "can" do something
- **THEN** the translation does not turn it into an obligation

### Requirement: Translation decisions follow four levels
Translation decisions SHALL be classified as D0 (term in the glossary or false-friends register: applied, not decided), D1 (ordinary wording: translator), D2 (missing recurring term, sense settled from the SRD, or new false friend: proposed by the translator, agreed by the validator, and recorded in the skill for both languages within the same stage), or D3 (names, changes to an established translation, SRD ambiguities that affect rules, and disagreements that survive one arbitration round: project owner). D3 items SHALL NOT stop the batch or the following batches: work SHALL continue with the recommended rendering marked provisional. When a batch has been processed, its D3 items SHALL be presented to the owner in one temporary decisions document written in Spanish, grouped by kind (names, missing terms, sense, SRD ambiguity, established translations), each group with a recommendation that can be accepted as a whole, and each item with its English source, its card, and the alternatives. Answers SHALL be applied to the provisional text and recorded in the skill, the document SHALL then be removed, and a stage SHALL NOT close while one remains unanswered. The owner SHALL be asked about Spanish only; the Portuguese rendering of a decision SHALL be derived from the Spanish answer.

#### Scenario: Missing term
- **WHEN** a recurring mechanical term is not in the glossary
- **THEN** it is proposed, validated, added to the glossary for Spanish and Portuguese, and used from the next batch on

#### Scenario: Card names grouped
- **WHEN** a batch contains card and feature names
- **THEN** they appear together as one group of the batch's decisions document with a recommended rendering each, and stay provisional until answered

#### Scenario: Work continues while decisions are pending
- **WHEN** a batch's decisions document has not been answered
- **THEN** the next batch of the stage is processed and the stage is not archived

#### Scenario: Accept a whole group
- **WHEN** the owner accepts a group's recommendation
- **THEN** every item of the group is applied in Spanish, its Portuguese counterpart is updated without a further question, and the decisions are recorded

#### Scenario: Unresolved disagreement
- **WHEN** translator and validator still disagree after one arbitration round
- **THEN** the item is escalated to the owner with both positions

### Requirement: Translation work is split across separate agent roles
Each batch SHALL pass through distinct roles with separate contexts: scouts that search read-only and return a context pack (glossary terms present, repository precedent, the SRD passage, what each feature does, and the sense of each ambiguous word); a Spanish translator that works from the rules, glossary, context pack, and source; a Portuguese translator that runs after the Spanish text of the batch is validated and translates from the English source using the validated Spanish as reference for sense, naming, and tone; one validator per language that receives the source, the translation, the rules, and the context pack but not the translator's reasoning, the Portuguese one also receiving the validated Spanish; deterministic checks; and an orchestrator that arbitrates, records decisions, escalates, and is the only role that writes to the repository. The validator SHALL check sense in context, mechanical fidelity, glossary use, and register, SHALL back-translate each feature's mechanics to compare them with the source, and SHALL grade findings as blocker, major, or minor. Spanish and Portuguese SHALL pass the same automatic gates; owner review SHALL be required for Spanish only.

#### Scenario: Context pack before translating
- **WHEN** a batch starts
- **THEN** scouts return the context pack and the translators receive it together with the rules and glossary

#### Scenario: Independent validation
- **WHEN** a validator reviews a translated batch
- **THEN** it has not been given the translator's notes and reports findings graded by severity

#### Scenario: Portuguese follows the validated Spanish
- **WHEN** the Spanish text of a batch settled an ambiguous sense or a name
- **THEN** the Portuguese translation follows that decision, and its validator reports any place where the two languages differ in meaning

#### Scenario: Changed rule caught
- **WHEN** a translation alters a cost, number, or trigger
- **THEN** the validator's back-translation or the deterministic parity check reports it as a blocker

### Requirement: Mechanics have one source shared by every language version
Card mechanics SHALL be defined once, in the card definitions, and SHALL apply to every language. A language version of a card SHALL contain text only, SHALL be linked to its definition by card ID and feature ID, and SHALL NOT declare, duplicate, or override states, actions, costs, dice, limits, or any other mechanic. IDs and enum values that appear in a language version SHALL equal those of the English version. A card SHALL behave identically whichever language is shown.

#### Scenario: Same card in three languages
- **WHEN** a card is shown in English, Spanish, and Portuguese
- **THEN** its states, actions, costs, and limits come from the same definition and only the text differs

#### Scenario: Mechanic inside a translated document
- **WHEN** a translated document contains a field that is not a text field of its English counterpart
- **THEN** validation rejects the document

#### Scenario: Mechanics fix
- **WHEN** a card's mechanic is corrected
- **THEN** the correction is made once in the definition and takes effect in every language without editing the language versions

### Requirement: Card localization is delivered in stages through child changes
The program SHALL keep a stage manifest that divides the pending card localization into numbered stages with their scope, size, and dependencies. Each stage SHALL be delivered by its own child OpenSpec change, named as in the manifest, that identifies its stage and parent, carries only the delta spec listed for that stage, and is created only after the previous content stage is archived. Content stages SHALL run one at a time. The first content stage SHALL be a pilot whose retrospective may adjust the rules, batch size, and roles before the next stage starts. The parent change SHALL record each stage's completion and SHALL close only after every stage is archived.

#### Scenario: Start the next stage
- **WHEN** a content stage is archived
- **THEN** the next stage in the manifest is created as a new child change and the parent records the finished one

#### Scenario: Pilot retrospective
- **WHEN** the pilot stage is finished
- **THEN** its findings are reviewed and any change to rules, batch size, or roles is written to the program before the next stage is created

#### Scenario: Stage out of order
- **WHEN** a content stage is proposed while the previous content stage is still open
- **THEN** it is not created until the previous one is archived

### Requirement: A stage closes only after passing its gates
A content stage SHALL be complete only when, for both languages, every card in its scope is translated, the deterministic checks pass (ID parity, number and dice parity, placeholders, glossary conformance, false-friends register), validators report no blocker or major findings, every D2 decision is recorded, every decisions document is answered and removed, the family is marked complete in the coverage test, and the translated cards have been viewed in the app in both languages.

Reviewing doubts is part of the work, not an optional follow-up: before closing any stage, including the program's own setup stage and the program itself, the pending decisions documents SHALL be reviewed with the owner, group by group, the answers SHALL be applied and recorded, and the documents SHALL be removed. A doubt that arises outside a batch, such as during setup, tooling, or a retrospective, SHALL be written to a decisions document in the same way and SHALL go through the same review before the close.

#### Scenario: Open owner decision
- **WHEN** a stage still has a decisions document
- **THEN** the stage is not archived

#### Scenario: Review before closing
- **WHEN** a stage's work is finished and decisions documents are pending
- **THEN** they are reviewed with the owner, their answers are applied and recorded, and only then is the stage closed

#### Scenario: Doubt outside a batch
- **WHEN** a doubt arises during setup or a retrospective rather than while translating a batch
- **THEN** it is written to a decisions document and reviewed with the owner before that stage closes

#### Scenario: Major finding in one language
- **WHEN** Portuguese has a major finding and Spanish has none
- **THEN** the stage stays open until the Portuguese finding is fixed and revalidated

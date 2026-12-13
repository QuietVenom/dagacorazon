# localized-resource-quality Specification

## Purpose
Define the quality every published resource must meet in Spanish and Brazilian Portuguese: one canonical term per game concept, no registered false friend, text audited against its English source, corrections that change text only, and a regression check that guards each corrected defect.
## Requirements
### Requirement: Hit Points use one localized term
Spanish and Brazilian Portuguese UI copy and published resources SHALL name Hit Points with the glossary term and abbreviation of their language: `Puntos de vida` and `PV` in Spanish, `Pontos de vida` and `PV` in Portuguese. They SHALL NOT show `PG`, `Puntos de golpe`, or an untranslated `HP`. English text, stored values, and internal identifiers SHALL remain unchanged.

#### Scenario: Spanish interface
- **WHEN** a Spanish user reads the Character Sheet, the Builder, the level-up options, or the creator guidance
- **THEN** Hit Points appear as "Puntos de vida" or "PV" and never as "PG" or "Puntos de golpe"

#### Scenario: Localized stat block
- **WHEN** a Spanish or Portuguese user opens an official Adversary whose text mentions Hit Points
- **THEN** the text says "PV" and not "HP"

#### Scenario: English unchanged
- **WHEN** the same content is shown in English
- **THEN** it still says "HP" or "Hit Points"

### Requirement: Published resources contain no registered false friends
Spanish and Brazilian Portuguese resources SHALL NOT contain a rendering that the localization skill's false-friends register lists as wrong, and SHALL use the register's rendering for that sense. A sentence that was ungrammatical because of such a rendering SHALL be rewritten from the English source following the translation rules, without changing its mechanics.

#### Scenario: Weapon name
- **WHEN** an Adversary's weapon is "Staff" or "Club" in English
- **THEN** Spanish shows "Bastón" or "Garrote" and Portuguese shows "Cajado" or "Porrete"

#### Scenario: Spotlight as a verb
- **WHEN** the English says to spend a Fear to spotlight an adversary
- **THEN** Spanish uses "poner el foco en" and Portuguese "colocar em foco" in a grammatical sentence with the same cost and effect

#### Scenario: Tier is not Level
- **WHEN** the English refers to a Tier
- **THEN** the localized text says "Tier" and not "nivel" or "nível"

### Requirement: Localized text keeps diacritics, agreement, and glossary terms
Spanish and Brazilian Portuguese resource entries SHALL be stored with their diacritics, SHALL use correct grammatical gender for game terms, and SHALL use the glossary equivalent for terms the glossary defines, including Proficiency and Spellcast Rolls. A game term SHALL NOT be left in English unless the glossary keeps it in English.

#### Scenario: Entry stored without accents
- **WHEN** an entry was saved as "Estres", "Reaccion", or "dano fisico"
- **THEN** it reads "Estrés", "Reacción", and "daño físico" after the correction, with its wording otherwise preserved

#### Scenario: Gender of a resource
- **WHEN** a Spanish text spends one Hope
- **THEN** it says "una Esperanza"

#### Scenario: Term left in English
- **WHEN** a Portuguese entry contains "Spellcast" or "Hobbling" as an untranslated game term
- **THEN** it uses the Portuguese rendering

### Requirement: Every localized entry is audited against its English source
Every entry of every Spanish and Brazilian Portuguese resource SHALL be read against its English source by a validator that was not given the translator's reasoning, feature by feature, and SHALL NOT be selected for review only by pattern search. For each feature the validator SHALL state the mechanics it reads from the translation and compare them with the English. A difference in cost, numbers, dice, range, duration, trigger, target, frequency, or optional versus mandatory SHALL be treated as a blocker, SHALL be corrected, and SHALL be named in the batch report. A batch SHALL close only with no blocker and no major finding in either language.

#### Scenario: Published rules error
- **WHEN** a translated feature says a countdown "works" where the English says it ticks down when a PC rolls with Fear
- **THEN** the audit reports it as a blocker, the text is corrected to state the trigger, and the batch report names the entry

#### Scenario: Defect no pattern would match
- **WHEN** a Portuguese feature says minions "negotiate" damage instead of dealing it
- **THEN** the audit finds it by reading the entry against the English and corrects it

#### Scenario: Entry without defects
- **WHEN** an entry matches its English source in meaning and mechanics
- **THEN** it is reported as audited with no finding and its text is not restyled

### Requirement: Localized rules text uses the canonical phrasing
Spanish and Brazilian Portuguese resources and UI copy that state rules SHALL use the glossary's canonical rules phrasing for marking and clearing, gaining and spending resources, counting resources, dealing and taking damage, ranges inside a sentence, countdowns, Severe, the abbreviations for GM and PC, and the form of address of each language. Damage types in weapon lines SHALL be written in the language of the file. Rewording SHALL be limited to those phrases and SHALL NOT change the mechanics of the sentence.

#### Scenario: Superseded verb
- **WHEN** a Spanish feature says "obtienes un Miedo" or "elimina un Estrés"
- **THEN** it reads "ganas un Miedo" or "limpia un Estrés" after the pass

#### Scenario: Range in a sentence
- **WHEN** a Spanish feature says "dentro del alcance de Lejos" or "dentro del rango Cerca de"
- **THEN** it reads "dentro del alcance Lejos" or "dentro del alcance Cerca"

#### Scenario: Form of address
- **WHEN** a Spanish feature mixes "Marque" and "marca"
- **THEN** it uses the `tú` form throughout

#### Scenario: Same word, different sense
- **WHEN** "elimina" means destroying an object rather than clearing a mark
- **THEN** it is left unchanged

### Requirement: Localized text is uniform in wording and form
Spanish and Brazilian Portuguese resources and UI copy SHALL use one word for a game card, one impersonal formula for "On a success" and one for "On a failure" per language, and one capitalisation rule for feature titles and item names: the first word capitalised, then only proper nouns and glossary game terms. A sentence whose English names the acting subject SHALL keep that subject. Localized UI copy SHALL NOT contain English game words such as "feature" or "trigger", and SHALL use the glossary names for Classes and Domains. Two different entries of the same kind SHALL NOT have names that differ only by a modifier when their English names are different words.

#### Scenario: Card wording
- **WHEN** a Spanish user reads the Builder's Domain Card step
- **THEN** every reference to a card says "carta" and none says "tarjeta"

#### Scenario: Success formula
- **WHEN** the English of a feature says "On a success"
- **THEN** the Spanish and the Portuguese each use their single impersonal formula, without assigning a subject

#### Scenario: Named subject kept
- **WHEN** the English says "If the Ogre succeeds against more than one target"
- **THEN** the translation keeps the Ogre as the subject

#### Scenario: Title capitalisation
- **WHEN** a feature title or item name is shown in Spanish or Portuguese
- **THEN** only its first word, proper nouns, and glossary game terms are capitalised

#### Scenario: English game word in UI copy
- **WHEN** a Spanish string of the app says "feature" or names a Class or Domain in English
- **THEN** it uses "rasgo" and the glossary name instead

#### Scenario: Distinct names
- **WHEN** the English names are "Conscript" and "Giant Recruit"
- **THEN** their Spanish names are not the same word with and without "gigante"

### Requirement: An approved fix extends to identical defects
A fix of a kind the owner has approved SHALL be applied to every identical defect found afterwards without a new question, and each such extension SHALL be listed in the batch report. A new name or a new term SHALL NOT be introduced under this rule.

#### Scenario: Identical defect in another entry
- **WHEN** "movimiento tiempo de inactividad" was approved as "movimiento de descanso" and another entry says "Durante tiempo de inactividad"
- **THEN** it becomes "Durante el descanso" and the batch report lists the extension

#### Scenario: New name
- **WHEN** an entry needs a name that the owner has not decided
- **THEN** it goes to the decisions document instead of being applied under this rule

### Requirement: Corrections change text only
Correcting a localized resource SHALL NOT change entry identifiers, entry order, field sets, numeric values, dice expressions, or enum values, and SHALL NOT modify the English resource. A parity check against the English file SHALL pass before and after the correction.

#### Scenario: Parity after correction
- **WHEN** a localized file has been corrected
- **THEN** it has the same entries, fields, numbers, and dice as its English counterpart and differs from its previous version only in text values

### Requirement: A regression check guards corrected defects
The test suite SHALL fail when Spanish or Portuguese resources or UI copy contain a rendering registered as wrong, an untranslated or superseded Hit Points term, or a known accent-stripped word. Each rule SHALL support an explicit allow-list for legitimate occurrences.

#### Scenario: Defect reintroduced
- **WHEN** a resource edit reintroduces "Perno de miasma" or "PG"
- **THEN** the regression test fails and names the file and the rendering

#### Scenario: Legitimate occurrence
- **WHEN** a forbidden string appears in an allow-listed context
- **THEN** the regression test passes


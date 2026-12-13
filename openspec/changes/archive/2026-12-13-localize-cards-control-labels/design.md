## Context

The parent design says control labels are "text keyed by action or state ID; the action or state itself stays in the definition." Before this change a label came from two places: the identifier turned into words in the component, and a `label` written in English on a state, input, or alternative in the definition. Counted in the catalog: 376 actions, 153 states, 57 options, 24 inputs, 22 alternatives, 23 distinct external effects.

## Goals / Non-Goals

**Goals:** one place that names a control; a translated card with translated controls; an untranslated card whole in English; English output unchanged.

**Non-Goals:** translating any card (Stages 2 to 11); the text of the Sheet's own interface, which already has three languages; ranges and damage types printed inside a Beastform's attack line, which are part of the Beastform content (Stage 5).

## Decisions

**English labels are built, not written.** `englishFeatureLabels` derives them from the definition when the catalog loads and attaches them to the English content of each feature. Writing them into `content/en/*.json` would duplicate the definitions and let the two drift. The alternative, moving the labels out of the definitions into the English content, would touch every curation file for no gain.

**Label keys.** `action.<id>`, `state.<id>`, `option.<stateId>.<value>`, `input.<actionId>.<inputId>`, `alternative.<actionId>.<alternativeId>`, `effect.<effect>`, per feature. A language version must supply exactly the keys the English feature has: a missing, empty, or unknown key is a load error, like any other text.

**One labeler per card.** `cardLabeler(definitionId, language)` answers every label of a card and reports the language the card is served in. Shared terms use that same language, so an English card inside a Spanish interface reads "Spellcast Roll", not "Tirada de Conjuro". Components do not turn identifiers into words.

**Shared vocabulary in code, from the glossary.** Roll types, damage types, traits, Difficulty, Evasion, and the party an external result is for. Traits reuse the labels the Builder already shows. "Feature Roll" had no glossary entry: `Tirada de rasgo` / `Rolagem de característica` is added as a D2 decision for the owner to confirm.

**The English name travels with the card.** `getCard` adds `englishName` only when the card is served in another language, so a view shows it by rendering one component and an English card needs no condition. A native `<option>` cannot hold secondary text: it reads "Traducido (English)".

**Composed cards.** A Mixed Ancestry and an assumed Shapeshifter form hold features of other cards. The labeler takes the character's card and reads each feature from the card that owns it (`resolveStatefulCardFeatures`). The language of the shared terms is the recorded card's.

**Beastforms.** The module's shared terms follow the language each form is served in, through `beastformVocabulary`.

## Risks / Trade-offs

- A label of a control added later and not translated → the catalog refuses to load that language version, naming the card, feature, and key. Deliberate: it is caught in tests, not by a player.
- Translators cannot read the built English labels in a JSON file → `pnpm cards:i18n:labels` writes them for the context pack.
- Attack profile labels on a card (`CardFeatureAttackProfile.label`) are still the definition's English text. They are names of the feature's attack, shown in the Action module; they move with the Action module's own localization, noted in the tasks.

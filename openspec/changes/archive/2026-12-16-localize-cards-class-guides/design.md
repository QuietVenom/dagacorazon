## Context

A class guide is generated from the SRD class page. Measured with a script: of 8,829 English words in the nine guides, about 7,650 are lines that already exist as card text (class and subclass features, Beastform entries) or as creation questions, each translated and validated in an earlier stage. The rest is headings, the label before a feature's name, the Beastform introduction, and the Ranger Companion rules.

## Goals / Non-Goals

**Goals:** a guide that says exactly what the cards say; only new text translated; the Companion rules shown in the interface language.

**Non-Goals:** translating the Companion's level-up option labels the Sheet shows from `lib/ranger-companion.ts` (interface copy, reported to the owner); any change to a card's text or mechanics.

## Decisions

1. **Compose, then translate the rest.** A script maps each guide line to the card line with the same English and takes the card's translation; a Beastform's stat line and advantages are built from the Beastform content and the glossary's trait and range names. Lines with no source form the batch for the translators. Alternative rejected: translating the whole guide again, which costs 8,800 words of validation and lets the guide drift from the card.
2. **The composition is checked, not regenerated.** The guides stay text in the language documents, like every other translation. A check in the translation checks compares each guide line that repeats a card's English line with that card's translation. Alternative rejected: generating translated guides at load, which would make a guide the only text not stored and stamped.
3. **A section is found by position.** `findGuideSection` finds the heading in the English guide, then returns the section under the heading at the same position in the served guide. A guide whose headings do not line up with the English one falls back to the English section. Alternative rejected: a translated heading name in code, which is a second copy of a translation.
4. **A wrapped block quote is one line** in a translated guide: the list of example Experiences is a single quoted paragraph.

## Risks / Trade-offs

- A composed line could match the wrong card when two cards share a sentence → the match on a named feature uses the name and the text together, and a Beastform entry is matched inside its own form.
- The position lookup depends on equal heading structure → the check in decision 2 also compares the heading levels of the two guides.

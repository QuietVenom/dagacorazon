# Class guide pages audit — report

**Date:** 2026-11-14
**Source:** *Daggerheart Character Sheets and Guides* (`Character-Sheets-and-Guides-Daggerheart-Aug252026.pdf`, 22 pages, SHA-256 `419c805c…a6e60f`, recorded in `resources/character-creation/class-sheet-audit.json`).
**Input used:** the retained extraction of that document under `content/daggerheart-character-sheets/.work/` (untracked). The PDF itself was not available. All four machine layers and both renders existed for the nine guide pages, so no page was left unaudited.

## Result

**No difference.** Every audited guide fact equals the creation catalog, and every fact the SRD also states equals the SRD. Nothing was changed in the catalog or the rules.

| Fact (per class) | Classes | Against the catalog | Against the SRD |
| --- | ---: | --- | --- |
| Suggested Traits (6 values) | 9 | match | not stated in the SRD |
| Suggested primary weapon (item, statistics line, feature) | 9 | match | not stated in the SRD |
| Suggested secondary weapon (present on 4 pages, absent on 5) | 9 | match | not stated in the SRD |
| Suggested armor (item, thresholds, score, feature) | 9 | match | not stated in the SRD |
| Class items (2 options) | 9 | match | match |
| Background questions (3) | 9 | match | match |
| Connection questions (3) | 9 | match | match |
| Spell-carrier prompt printed (Bard and Wizard only) | 9 | match | — |

`pnpm cards:check` now compares 315 facts (243 from the level-up audit plus 72 guide facts) and reports 0 disputed.

## Method and evidence

| Step | Who | Outcome |
| --- | --- | --- |
| Text layer, two toolchains (pdftotext, PDFKit) | Sonnet agent, blind to the catalog and SRD | 189 cells; the two toolchains agreed on all 189 |
| Optical recognition, two toolchains (tesseract, Vision) | same agent | 55 cells differed from the text layer; none decided by the agent |
| Vision read of each page | nine Haiku agents, image and schema only | agreed with the text layer except spacing in one armor line |
| Validation against the page renders | two independent Opus agents | 9 of 9 classes confirmed, 0 errors, nothing unclear; every one of the 55 differences ruled a recognition error by both |
| Lead sweep | lead | Traits, equipment, inventory, class items and the visible questions read on all nine page crops; agrees with the text layer |
| Comparison | lead tooling (`scripts/class-sheet-audit/guides_compare.py`) | 0 differences against the catalog and the SRD |

### Recognition differences, by kind

All 55 were ruled recognition errors:

- Digit 0 read as the letter O, or a sign dropped, in Trait lines (12 cells). One engine read the Guardian's Finesse as +1; both renders print −1.
- The pronoun "I" read as `|` or `l` in Connection questions.
- A missing space after "a" ("atorch", "aletter").
- Garbled or partial lines, mostly the first Background question on each page, and the Wizard's weapon line in one engine.

### Spacing-only observations (not differences)

- Warrior armor prints "Thresholds 7/ 15" with a gap after the slash; the values 7 and 15 are certain and equal the catalog.
- Seraph and Wizard primary weapon lines wrap before the burden.

## Limits of this audit

- The lead sweep used crops of the left and centre of each page; the third Background question and the Connection column were only partly visible there. Those questions rest on the two text layers, both validators' full-page reads, and their equality with the SRD.
- The mapping records questions as a count and a SHA-256 of their normalized wording, not as text, so the repository holds no transcription of the pages. `cards:check` recomputes the digest from the catalog's English questions.
- Suggested Traits and suggested equipment exist only on the guide pages; there is no SRD statement to cross-check them against.
- Spanish and Portuguese question translations were not part of this audit.

## What can be deleted now

`content/daggerheart-character-sheets/.work/` is no longer needed by any check.

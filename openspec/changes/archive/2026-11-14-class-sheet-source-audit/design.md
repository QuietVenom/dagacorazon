## Context

The PDF is `content/daggerheart-character-sheets/Character-Sheets-and-Guides-Daggerheart-Aug252026.pdf`: 22 pages produced with Adobe InDesign, with a real text layer and vector artwork (no raster images). Page map from the text layer:

| Pages | Content |
| --- | --- |
| 1–2 | Bard sheet, Bard character guide |
| 3–6 | Druid sheet, two Beastform pages, Druid guide |
| 7–8 | Guardian sheet, guide |
| 9–11 | Ranger sheet, Companion sheet, guide |
| 12–13 | Rogue sheet, guide |
| 14–15 | Seraph sheet, guide |
| 16–17 | Sorcerer sheet, guide |
| 18–19 | Warrior sheet, guide |
| 20–21 | Wizard sheet, guide |
| 22 | Generic character sheet |

It contains exactly the nine SRD core classes and no additional class. Each guide page carries the level-up section: a "Tier N: LEVELS a–b" header, the Tier Achievement sentence, the instruction to choose two options, and the option lines. The option wording is in the text layer. The checkboxes beside each option are vector shapes, so their count is not in the text and must come from geometry or from looking at the page.

Tooling: Swift with PDFKit opens the document and returns per-page text; macOS also ships Vision (text recognition) and Core Graphics (page rendering). poppler 26.11 (`pdftotext`, `pdftoppm`, `pdftocairo`, `pdfinfo`) and tesseract 5.5.4 (English data only) were installed with Homebrew for this audit, which also lets the Read tool open the PDF. Subagents can read PNG images.

The PDF is currently staged in the git index. The user will remove it after the audit and does not want it kept.

## Goals / Non-Goals

**Goals:**

- Establish, for every class and Tier, each Advancement option's checkbox count, whether it spends two slots, and any stated limit such as a card Level cap.
- Reach that through layers that fail independently, and through reviewers who do not see each other's answers or the catalog's expected values.
- Leave a durable mapping and a check that outlive the PDF.
- Surface differences from the catalog and current rules with evidence.

**Non-Goals:**

- Changing the catalog or any rule as part of the audit. Corrections need explicit approval.
- Mapping Beastform statistics, class feature text, Subclass text, or the Background and Connection questions, which are already audited against the SRD.
- Keeping the PDF, page renders, OCR output, or a transcription of the sheets in the repository.
- Resolving the Ranger Multiclass Companion ambiguity, unless the Companion sheet states the answer, in which case it is reported as a finding.

## Decisions

### 1. Four independent layers, the deterministic ones doubled

| Layer | Toolchain 1 | Toolchain 2 | Produces | Fails when |
| --- | --- | --- | --- | --- |
| A. Text layer | PDFKit | `pdftotext -bbox-layout` | Option wording, Tier headers, position of each line | A glyph has no text mapping |
| B. OCR | Vision on a PDFKit render | tesseract on a `pdftoppm` render | Wording read from pixels | Small or stylized type is misread |
| C. Vector census | `pdftocairo -svg`, shapes parsed from the SVG | none | Count and position of small closed shapes beside each option line, and of the frame joining two boxes | A box is drawn in an unexpected way |
| D. Vision reads | Subagents on page images | none | Counts and wording as a person would read them | A model miscounts or assumes |

A and B check the wording against each other, and each is itself produced twice by unrelated code: a renderer or recognizer bug in one toolchain shows up as a disagreement inside the layer. Page images given to subagents are rendered by `pdftoppm`; the PDFKit render is kept to confirm both renderers draw the same boxes.

C and D check the counts against each other. C is deterministic and blind to meaning; D understands the page but can be wrong. The census reads the SVG that poppler emits for a page, where each checkbox is a path or rect element with coordinates, and pairs shapes with option lines using the text positions from layer A.

Disagreement between the two toolchains of a layer makes every cell it touches disputed until explained; it is never averaged away. tesseract ships English data only, which is sufficient because the sheets are in English.

If layer C cannot be built reliably, it is recorded as unavailable and counts rest on D with a raised bar (Decision 4). It is not replaced by a guess.

### 2. Roles are separated by model and by what each may see

```
Round 0  Sonnet   build tooling, render pages, crop Tier regions, run A/B/C on both toolchains
Round 1  Haiku    extract blind: 3 independent passes per class guide page
Round 2  Sonnet   reconcile A/B/C/D into one candidate mapping + disagreement list
Round 3  Haiku    re-extract only disputed cells from tighter, higher-resolution crops
Round 4  Opus     validate every cell against the images, two validators, adversarial
Round 5  Lead     full sweep, then compare with the catalog and the SRD
```

- **Haiku extractors** receive page or crop images and a fixed output schema. They are not told the catalog values, the SRD limits, or other agents' answers. Three passes per page differ in input: the full guide page, the per-Tier crops, and the per-option crops. Each returns, per Tier, the option text, the number of boxes, whether boxes are joined by a frame, and anything it could not read.
- **Sonnet** does the acting work: writes and runs the tooling, assembles layers, computes the agreement matrix, and dispatches the targeted re-extraction. It does not decide a disputed cell.
- **Opus validators** receive the candidate mapping and the images and are asked to find errors, not to confirm. Each works alone. One also checks cross-class consistency: whether the nine level-up sections are identical and, if not, exactly where they differ.
- **The lead** reads every guide page, re-checks every disputed cell and a sample of agreed cells, and only then opens the catalog to compare.

Keeping the expected values away from extractors and validators is the point: an agent that knows the answer tends to see it.

### 3. The unit of evidence is a cell

A cell is one fact: for example `(wizard, tier 3, proficiency, checkbox count)`. Every layer and reviewer contributes a value or "unreadable" for a cell, with a pointer to its evidence (page, crop file, or shape coordinates). The reconciled mapping stores, per cell, the accepted value, which layers support it, and its status.

### 4. Acceptance bar

A count cell is `verified` only when all of these hold: the vector census and at least two of three Haiku passes agree; both Opus validators confirm against the image; the lead's sweep agrees. A wording cell is `verified` when both text-layer toolchains agree after whitespace and ligature normalization, both validators confirm it against the image, and every OCR difference has been ruled a recognition error by a validator looking at the image. This was refined during the audit: the two OCR engines disagreed with the text layer on 78 option lines (dropped final periods, single misread letters, and checkbox squares read as characters), and requiring raw OCR agreement would have left correct text permanently disputed. An OCR difference that a validator finds actually printed still disputes the cell.

Anything else is `disputed`. A disputed cell goes through one targeted re-extraction round and one further validation. If it is still disputed it is reported with all evidence and left for the user; it is never resolved by majority vote and never fed to the catalog check.

If the vector census is unavailable, a count cell needs all three Haiku passes, both validators, and the lead to agree.

### 5. What is kept, and where

- `resources/character-creation/class-sheet-audit.json`: the verified mapping. It holds provenance (document title, the date in the file name, page count, SHA-256 of the file, extraction date, and the versions of macOS, poppler, and tesseract used), and per class and Tier the option identity mapped to the catalog's Advancement kinds, checkbox count, slot cost, stated limits, and the page number. It holds short labels and facts, not a transcription.
- `openspec/changes/class-sheet-source-audit/audit-report.md`: layer agreement per cell, disputed cells with their evidence, cross-class differences, and discrepancies against the catalog and rules.
- `content/daggerheart-character-sheets/.work/` (gitignored): renders, crops, text-layer and OCR output, census output, raw subagent answers. Deleted with the PDF.

The SHA-256 lets anyone holding the same official file confirm the mapping refers to it after the repository copy is gone.

### 6. Catalog check

`pnpm cards:check` gains a step that compares `definitions.json` with the mapping: per-Tier marks for each Advancement kind, slot costs, and the secondary class values. It reads only `verified` cells. A mismatch fails the check and names the cell. This replaces "the catalog agrees with itself" with "the catalog agrees with the audited sheets".

### 7. Discrepancies are findings, not edits

The comparison in Round 5 produces a list: catalog value, sheet value, evidence, and whether current behavior differs. Known candidate from exploration: the additional Domain Card option states a Level cap per Tier ("up to level 4", "up to level 7"), which the current rule does not apply separately from the acquisition Level. Each finding is presented to the user. A correction is a separate, approved task, in this change or a follow-up, so the audit result is never mixed with a behavior change.

### 8. Secondary audit

The same layers map each class's starting Evasion, starting Hit Points, and Domains from the sheet pages, and the Companion sheet's level-up options with their checkbox counts. These use the same cell model and bar, and a failure here does not block closing task 1.1.

### 9. Source file hygiene

Before any work, the PDF is removed from the git index and the directory is added to `.gitignore`, so neither the file nor the working directory can be committed by accident. After the mapping is verified, the user deletes the PDF and the working directory.

## Risks / Trade-offs

- **A tool misrenders or misreads** → Text, render, and OCR are each produced by two unrelated toolchains and compared.
- **Vision models miscount small boxes** → Tight per-option crops at high resolution, three independent passes, a deterministic vector census, and two adversarial validators.
- **Agents anchor on expected values** → Extractors and validators never receive catalog or SRD numbers; the lead compares only at the end.
- **The vector census is harder than expected** → Time-boxed; if unavailable it is declared so and the bar rises, not lowered.
- **Layers agree on the same wrong reading** → A, B, C, and D fail for different reasons; the lead's sweep and the cross-class consistency check are the backstop. Residual risk is stated in the report.
- **Subagent cost** → About 27 Haiku extraction passes, a few targeted re-extractions, one Sonnet, and two Opus validators. Stated up front; the user can reduce passes.
- **Copyright** → Only facts, counts, and short labels are stored; no page image or transcription is committed.
- **The sheets differ from the SRD** → Reported as a discrepancy between two official sources for the user to adjudicate; the English SRD stays the rules authority until decided.

## Open Questions

- Keep the secondary audit (starting values, Companion options) in this change, or limit it to the level-up section?
- If a discrepancy is confirmed, correct the catalog in this change after approval or open a follow-up change?

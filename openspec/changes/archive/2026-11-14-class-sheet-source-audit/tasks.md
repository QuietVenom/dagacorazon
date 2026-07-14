## 1. Source hygiene and setup

- [x] 1.1 Remove the PDF from the git index, add `content/daggerheart-character-sheets/` to `.gitignore`, and create the gitignored `.work/` directory.
- [x] 1.0 Install poppler and tesseract with Homebrew (poppler 26.11.0, tesseract 5.5.4 with English data).
- [x] 1.2 Record the document's title, file-name date, page count, SHA-256, and the macOS, poppler, and tesseract versions, and confirm the page map and that only the nine core classes are present.

## 2. Round 0 — tooling and deterministic layers (Sonnet)

- [x] 2.1 Extract the text layer per page with line positions twice: a Swift PDFKit tool and `pdftotext -bbox-layout` (layer A).
- [x] 2.2 Render each page at 150 and 300 dpi with `pdftoppm` and with PDFKit, confirm the two renders show the same boxes, and crop each guide page into per-Tier and per-option regions from the text-layer positions.
- [x] 2.3 Run text recognition twice on the 300 dpi renders: Vision through a Swift tool and tesseract (layer B).
- [x] 2.4 Write the vector census: convert each guide page with `pdftocairo -svg` and count small closed shapes and joining frames beside option lines (layer C); time-box it and record it as unavailable if it is not reliable.
- [x] 2.5 Define the cell schema and the extraction output schema; run layers A, B, and C for all guide pages, compare the two toolchains of A and of B, and store all output in `.work/`.

## 3. Round 1 — blind extraction (Haiku)

- [x] 3.1 Write the extractor prompt with the output schema and no catalog, SRD, or peer values; have a second agent confirm the prompt leaks none.
- [x] 3.2 Dispatch three independent Haiku passes per class guide page (full page, per-Tier crops, per-option crops) and store raw answers in `.work/` (layer D).
- [x] 3.3 Dispatch the secondary extraction: starting Evasion, Hit Points, and Domains per class sheet, and the Companion sheet's level-up options.

## 4. Round 2–3 — reconciliation and targeted re-extraction (Sonnet, Haiku)

- [x] 4.1 Assemble all layers into the candidate mapping with a per-cell agreement matrix and a disputed-cell list.
- [x] 4.2 Re-extract only disputed cells with fresh Haiku agents on tighter, higher-resolution crops; update the matrix without overriding earlier answers.

## 5. Round 4 — adversarial validation (Opus)

- [x] 5.1 Dispatch two independent Opus validators to check every cell against the images, instructed to find errors and to return a verdict and evidence per cell.
- [x] 5.2 Have one Opus validator report cross-class consistency: whether the nine level-up sections are identical and where they differ.
- [x] 5.3 Run one further validation on cells that changed or remained disputed.

## 6. Round 5 — lead sweep and comparison

- [x] 6.1 Read every guide page, re-check every disputed cell and a sample of agreed cells, and apply the acceptance bar to mark each cell verified or disputed.
- [x] 6.2 Only then compare verified cells with `definitions.json`, current progression rules, and the SRD; list every discrepancy with its evidence, including the Domain Card Level caps.
- [x] 6.3 Present discrepancies and remaining disputed cells to the user and record each decision; make no catalog or rule change without approval.

## 7. Durable outputs

- [x] 7.1 Write `resources/character-creation/class-sheet-audit.json` with provenance and verified facts only.
- [x] 7.2 Add the catalog-versus-mapping step to `pnpm cards:check`, with tests for a mismatch, a disputed cell, and a missing mapping.
- [x] 7.3 Write `audit-report.md` with the agreement matrix, disputed cells, cross-class differences, discrepancies, and stated residual risk.
- [x] 7.4 Update `level-up-class-rules-validation/rules-matrix.md` and `verification.md` with the source, pages, and results, and mark its task 1.1 complete only if every limit it depends on is verified.

## 8. Close-out

- [x] 8.1 Run `pnpm test`, lint, typecheck, and `openspec validate class-sheet-source-audit --strict`.
- [x] 8.2 Confirm nothing from the PDF or `.work/` is tracked, then ask the user to delete the PDF and the working directory and tell them poppler and tesseract can be uninstalled.
- [x] 8.3 Apply the approved additional Domain Card Level cap per source Tier in the catalog, assessment, selector, copy, catalog check, and tests.

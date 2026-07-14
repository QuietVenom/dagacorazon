## Why

`level-up-class-rules-validation` cannot close task 1.1: the per-Tier Advancement checkbox limits in `resources/character-creation/definitions.json` were never compared with the published class sheets, and the SRD prose gives no counts. Every limit test therefore checks the catalog against itself. The official "Character Sheets and Guides" PDF (dated Aug 25, 2026; 22 pages; the nine core classes) is temporarily available in `content/daggerheart-character-sheets/` and will be removed, so the facts it establishes must be extracted once, verified hard enough to trust, and kept in a form that stays citable after the PDF is gone.

A first probe already shows the sheets carry rule text the SRD prose lacks: the additional Domain Card option reads "up to level 4" in Tier 2 and "up to level 7" in Tier 3. Counting boxes alone would miss that.

## What Changes

- Extract the level-up section of all nine class sheets through independent layers: the PDF text layer, OCR of page renders, a census of vector checkbox shapes, and vision reads of page images. Text, rendering, and OCR each use two independent toolchains (macOS frameworks, and poppler with tesseract).
- Run the extraction in rounds with separated roles: Haiku subagents extract blind and independently, a Sonnet subagent builds tooling and reconciles layers, Opus subagents validate adversarially against the page images, and the lead does a final full sweep.
- Accept a fact only when independent layers agree and every validator confirms it. A disagreement is reported with its evidence and never settled by majority.
- Keep a versioned, provenance-stamped mapping of the verified facts in the repository, without the PDF, its page renders, or a transcription of the sheets.
- Add a regression check that the creation catalog matches the verified mapping.
- Report every difference between the sheets and the catalog or current rules. A catalog or rule change is a separate, explicitly approved step, not part of this audit.
- Record the evidence in `level-up-class-rules-validation/rules-matrix.md` and close its task 1.1.
- Also map, as a secondary audit, each class's starting Evasion, Hit Points, and Domains, and the Ranger Companion's level-up options with their checkbox counts.

## Capabilities

### New Capabilities

- `class-sheet-source-audit`: The verified, provenance-stamped mapping of official class-sheet facts, the acceptance bar a fact must meet, and how disagreements and discrepancies are reported.

### Modified Capabilities

- `player-character-level-progression`: The additional Domain Card option keeps the per-Tier Level cap printed on the sheets, applied after explicit approval.
- `character-creation-reference-data`: The catalog's Advancement limits and class starting values are checked against the verified class-sheet mapping.

## Impact

New extraction tooling under `scripts/` using macOS frameworks (PDFKit, Vision, Core Graphics through Swift) and the locally installed poppler 26.11 and tesseract 5.5.4; a new mapping file under `resources/character-creation/`; a check wired into `pnpm cards:check`; evidence written to the two changes' documents. A gitignored working directory holds page renders and layer outputs during the audit and is deleted with the PDF. No application code or rule changes unless a discrepancy is approved for correction. poppler and tesseract are needed only to run the audit, not to build, test, or run the application: the permanent catalog check reads the committed mapping. Running the audit spends subagent usage across three model tiers.

## 1. Prove the approach before building

- [x] 1.0 The owner's script runs from the repo: fonts beside it, the logo and the output folder by path, the same 333 fields as the owner's PDFs
- [x] 1.1 Put the full-color Daggerheart Compatible logo in the repo and regenerate the six templates
- [x] 1.2 Add the complete template to the script: sheets 03 and 04 repeated to the declared maximum with unique field names
- [x] 1.3 Spike, with no app code: fill the complete template with `pdf-lib`, remove unused pages and their fields; read it back and render it (poppler, Chromium)
- [x] 1.3b The owner opens the test PDF in Preview, Acrobat, and a phone reader and types in a field (closed by the owner, 2026-12-17; Preview showed the dark fields in black, fixed in `fill.ts`)
- [x] 1.4 Measure the longest class feature, subclass card, and Domain Card text in en, es, and pt against its box at 7 to 5 pt
- [x] 1.5 Tall feature cards (six to a sheet), eight domain cards sheets and six features sheets in the complete template, no single-sheet files
- [x] 1.6 Report the findings to the owner

## 2. The layout of a character into sheets

- [x] 2.1 `lib/pdf-sheet/`: the `SheetDocument` types and each template's slots and field names as data
- [x] 2.2 The pure function from a character and its cards to a `SheetDocument`: page order, Loadout and Vault cards, the features sheet, the clean marks, the values the Sheet shows
- [x] 2.3 The markdown-to-plain-text, font size, and character replacement functions
- [x] 2.4 Tests: every scenario of the spec; a test that each declared field exists in its PDF; a test that every card text in three languages survives the replacement; a test that no dark field of the template has dark text

## 3. The PDF and the action

- [x] 3.1 The browser module that fills and joins the templates from a `SheetDocument`, loaded on demand
- [x] 3.2 A binary download in `lib/browser-download.ts`
- [x] 3.3 The Download PDF action in the identity module, with progress, failure text, and focus, in en, es, and pt
- [x] 3.4 Component tests of the action

## 4. Finish

- [x] 4.1 Add the PDF to `AGENTS.md` (clean for the table, the numbers the Sheet shows, nothing stored) and the action to the design skill's `components.md`
- [x] 4.2 `pnpm tsc --noEmit`, `pnpm lint`, `pnpm test`, `pnpm build`; the 23 local test characters (level 10; five multiclass; Druid; Ranger) built in three languages with no text cut and none left out, two of them read page by page; one download pressed in the app
- [x] 4.2b A level 1 character read as a PDF in Spanish: main and heritage sheets, with a filled Loadout
- [x] 4.2c The Ranger Companion's own sheet: drawn by the script, laid out and filled by the app, held by tests, and one Ranger with a Companion read as a PDF in Spanish
- [x] 4.3 Review with the code review skill
- [x] 4.4 Owner review of the PDFs on paper and on a phone (closed by the owner, 2026-12-17)

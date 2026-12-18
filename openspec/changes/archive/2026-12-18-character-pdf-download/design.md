## Context

The owner drew six Letter sheets with ReportLab, each an AcroForm with named fields. Demiplane's export is the same idea on the official sheet, filled with `pdf-lib`. The sheets hold fixed room:

| Sheet | Room |
| --- | --- |
| 01 Main | 12 Hit Points, 12 Stress, 12 Armor Slots, 6 Hope, 6 Proficiency, 5 Experiences, 4 class feature boxes, 1 Hope Feature, primary and secondary weapon, armor, 2 inventory weapons, 1 inventory box, gold |
| 02 Heritage and loadout | ancestry (2 features), community (1), 3 subclass cards, 5 Domain Cards |
| 03 Domain cards | 10 Domain Cards, each with a Vault mark |
| 04 Features | 6 tall features: name, type, cost, frequency, description, a "used" mark |
| 05 Details and chronicle | pronouns, 5 description prompts, notes, 3 background questions, 3 connections |
| 06 Play guide | no fields |

Text fields are Helvetica at 7 to 14 pt with WinAnsi encoding (ReportLab drops the decimals of a field's size).

The templates are generated: `scripts/pdf-sheet/build_templates.py` (ReportLab, the owner's script) draws them into `public/pdf-sheet/` from the fonts in `scripts/pdf-sheet/fonts/` (Lato and Noto Serif, SIL Open Font License) and the full-color Daggerheart Compatible logo (`public/marca/daggerheart-compatible-color.png`; the white one beside it is for the app's dark pages). Run with `uv run --no-project --python 3.12 --with reportlab --with pillow python scripts/pdf-sheet/build_templates.py`. The domain card and the feature card are functions that take the suffix of their field names. The Sheet already resolves every number the PDF needs (`resolvePlayerCharacterStats`, the card projection, `lib/sheet-rolls.ts`).

## Goals / Non-Goals

**Goals:**
- One press gives a complete, fillable PDF of the character, with no card left out.
- The layout of a character into sheets is one pure function, tested without a PDF.

**Non-Goals:**
- Reading a PDF back into the app.
- Translated templates, a Dagacorazón footer, or new template art: the templates are used as drawn ("Kiizama Edition" stays).
- Current marks, used features, tokens, modes, or a Beastform in progress.
- Homebrew content: the features sheet is ready for it; nothing here writes it.
- Printing from the app, or a server that builds the PDF.

## Decisions

1. **Two layers.** `lib/pdf-sheet/` turns a character into a `SheetDocument`: an ordered list of pages, each a discriminated union by template (`main`, `heritage`, `domainCards`, `features`, `details`, `playGuide`) holding plain values for that template's fields. It is pure and knows nothing of PDF bytes. One browser module reads a `SheetDocument`, fetches the templates, fills, and joins them. Rules 6 and 7 of the architecture skill.
2. **The room of the template is data.** `lib/pdf-sheet/template.ts` declares the template's pages, the copies and rows of each repeated sheet (`REPEATED_SHEETS`), how many of each thing the fixed sheets hold (`SLOTS`), and the box of every multi-line field (`BOXES`). The paging function divides a list by those numbers; no number such as 10 is written in code. `template.test.ts` reads `public/pdf-sheet/complete.pdf` and fails when a page, a field the app fills, or a box's size stops matching, so a redrawn template cannot drift silently.
3. **Page order.** Main, heritage and loadout, domain cards (0 or more), features (0 or more), details and chronicle, play guide. Details and the play guide are always included (owner decision).
4. **Domain Cards.** The five slots of sheet 02 take the Loadout, in Loadout order. Sheet 03 takes every other Domain Card the character owns, Vault mark on, in the Vault's order, ten per page, as many pages as needed. A Loadout card past the fifth (a card that does not count toward the limit) goes first on sheet 03 with its Vault mark off, because it is not in the Vault. A character with no card outside the five slots gets no sheet 03. Extra cards are Domain Cards like the rest.
5. **The features sheet takes what has no room.** In this order: the Hope Feature when it does not fit its box, class features that do not fit a box or are past the four boxes of sheet 01, subclass cards beyond three (multiclass), ancestry features beyond two, community features beyond one, the features of a transformation card (no sheet has a place for them), Experiences beyond five, and the whole inventory list when it does not fit the inventory box. Saved Beastform builds are not included: they are shortcuts, not features. Each entry carries its name, its type as the card family reads, and its official text. A character with nothing left over gets no sheet 04.
6. **Clean for the table** (owner decision). Filled: name, pronouns, heritage, class and subclass, domains, level, traits, Evasion, Armor Score, thresholds, Hit Point and Stress maximums, Proficiency, Experiences, gold, equipment, cards, narrative text. Left unmarked: Hit Points, Stress, Hope, Armor Slots, the trait "marked" boxes, every "used" mark. The marks set are the ones that state a value of the character, not the state of a session: the Vault marks, each subclass card's tier, the Proficiency dots, the gold boxes, and the hands of the equipped and carried weapons. The header's class field names the class with its subclass and each Multiclass by its class alone; every subclass card is named in full on sheet 02.
7. **Numbers are the ones the Sheet shows when the PDF is made** (owner decision, replacing "the character at rest"). Traits, Evasion, thresholds, and each weapon's damage plate are resolved as the Sheet resolves them, with whatever switch, mode, form, or condition is on. `lib/pdf-sheet/active-modes.ts` lists what is on, from declarations: a card's switch that rests off and is on, a mode with an empty position that holds a choice, an equipped item's switch, an active Beastform, the character's conditions. The download control names that list under the button, so the player knows what the numbers include. Armor shows its base thresholds and base score as the template asks.
8. **Fillable, from one complete template** (owner decision). Fields stay editable. The script draws `public/pdf-sheet/complete.pdf` and nothing else: the six sheets with the domain cards sheet eight times and the features sheet six times, every copy with its own field names (`_p2` … on the copies). The app fills that one document and removes the fields and the pages of the copies it does not use; it never copies pages between documents. That is room for 85 Domain Cards and 36 feature entries. A character past it gets the PDF with what fits and a message naming what was left out; the two numbers are constants of the script, raised by regenerating.
9. **Text that fits.** Card text is markdown; one function makes it plain (no emphasis marks, no quote marks, a paragraph's soft line breaks joined, one list item per line), and one function picks a multi-line field's size between 7 and 5 pt from its box, with the line height the PDF library draws. A class feature that does not fit its box on sheet 01 at 5 pt goes whole to a features sheet, whose cards are tall enough for the longest one at 7 pt. Any other text that does not fit at 5 pt is cut at a word and ends with "…"; no official text is cut today (measured on 23 level 10 characters in three languages). A one-line field's text that is wider than its field is written smaller, down to 4 pt. Characters outside the field font's encoding are replaced by their plain form (`−` by `-`) in one mapping, an accented letter the font lacks by its base letter, and anything else the player wrote by "?".
9b. **Light text on dark fields** (owner decision). The fields drawn on a dark ground (name, pronouns, heritage, class, level, the two domains, each card's and feature's name) are filled in white or soft gold, and their marks in gold; filling never changes a field's own color. A test reads the template and fails when a field with a dark fill has dark text.
10. **The action.** A button at the foot of the identity bubble, in both layouts; the bubble's identity rows stay read-only, and its requirement is modified to say so. It shows progress while it works, names the failure when it fails, ignores a second press while it works, and keeps the focus. The library and the template load only on the press. The file is the character's name as the app writes file names, with `.pdf` (`aster-vale.pdf`), from the same function as the character's JSON file. The PDF is built in the browser's memory and handed to the browser as a download; its temporary URL is released at once, the app stores nothing, and nothing is sent to a server.
11. **Language.** Field values come from the content of the app's language, through the same projection the Sheet uses. Fixed labels are part of the template and stay in English (owner decision).

## Risks / Trade-offs

- `pdf-lib`'s last release is from 2022, and removing pages must also remove their fields → Task 1 is a spike before any other code: fill the complete template, remove unused pages, and open the result in Acrobat, Preview, Chrome, and a phone reader. If fields do not survive, the finding and the options go to the owner before building.
- The complete template is 1.16 MB and the PDF a player gets about 0.7 MB whatever its page count → fetched on the press only; fewer copies in the script make both smaller.
- Helvetica in the fields has no glyph outside WinAnsi → the replacement mapping of decision 9, and a test over every card text in the three languages that fails on a character the mapping does not cover.
- 1.4 MB of templates and the library on a phone → loaded on the press only, never with the Sheet.
- Long card text at 5 pt is hard to read on paper → the fallback to the features sheet keeps it whole; the spike measures the longest card in Spanish and Portuguese.
- The templates can be redrawn → the field test of decision 2.

## Found in the spike (2026-12-17)

Done outside the app, with `pdf-lib` 1.17.1 on the generated `complete.pdf` (18 pages, 909 fields, 1.16 MB).

- **Fill and remove works.** Filling fields, removing the fields of the unused copies with `form.removeField`, then removing their pages gives a 7-page PDF with 369 fields; read back, the values are there, the second copy of the domain cards sheet included. The file is 738 KB: `pdf-lib` keeps the removed pages' drawings in the file, so its size follows the template's, not the page count.
- **Seen:** rendered by poppler and by Chromium's viewer, the values, the accents (Íñigo Añoranza Güemes), a wrapped 592-character Spanish card, the check marks, and white text on every dark field are right. **Not seen:** typing into a field by hand in any reader (the browser tool cannot type into the viewer), Acrobat, Preview, or a phone. The owner opens `spike/prueba-hoja.pdf` for that.
- **A defect of the templates, fixed in the script:** ReportLab caps a text field at 100 characters unless told otherwise, so no card text could be entered, by the app or by hand. The script now passes no cap.
- **One character of the card content is outside the field font:** the minus sign U+2212, 15 times in three languages.
- **Card text is markdown** with quote marks and soft line breaks; written as it is, the longest feature overflows. Made plain, it does not.
- **What fits its box**, every card text in en, es, and pt, estimated with Helvetica's widths before the markdown was made plain (so these are the cautious numbers):

  | Text | Box (pt) | Fits at 7 pt | Fits at 5 to 6.5 pt | Does not fit |
  | --- | --- | --- | --- | --- |
  | Domain Card (189) | 266 × 81 | 161 to 174 | 15 to 28 | 0 |
  | Subclass card (54) | 260 × 61 | 39 to 45 | 9 to 15 | 0 |
  | Ancestry feature (36), community (9), Hope Feature (9) | 260 × 40, 260 × 67, 258 × 33 | all | 0 | 0 |
  | Class feature (15) | 258 × 36 | 4 to 6 | 3 to 4 | 5 to 7 |

  No Domain Card or subclass card needs the features sheet for length. Up to 7 of 15 class features do; each fits one tall feature card (265 × 165). The longest, the Guardian's Unstoppable in Portuguese (1,199 characters), was filled and seen whole at 7 pt.

## Found by the owner in Preview (2026-12-17)

- The text of the dark fields came out black in macOS Preview. Cause, reproduced with macOS's own PDF engine: when the PDF library draws a field it rewrites the field's default appearance (`/HeBo 10 Tf 1 1 1 rg` becomes `1 1 1 rg`, a line break, `/Helvetica-Bold 10 Tf`, naming a font the form does not declare). Poppler and Chromium show the drawing, so they looked right; Preview and iOS read the declaration, cannot read the rewritten one, and fall back to black Helvetica, which a save then writes into the file.
- Fix: `fillTemplate` puts back the declaration the template wrote, changing only the size when the text was fitted. `fill.test.ts` fails when a filled field's declaration differs from the template's.
- Checked with macOS's PDF engine (reading each field's color and font, then saving through it and rendering the saved copy): white and bold kept, Proficiency and hands marks kept. Not checked: typing by hand in Preview, Acrobat, and a phone.
- Lesson: a render by poppler or Chromium does not show what Preview does with a form. A PDF check includes macOS's engine.

## Owner Decisions

- The PDF stays fillable (2026-12-17).
- Clean for the table: no current marks (2026-12-17).
- The features sheet is used now for what does not fit, and later for homebrew (2026-12-17).
- Labels in English as drawn; content in the app's language (2026-12-17).
- The action lives in the Character Identity module (2026-12-17).
- Details and chronicle and the play guide are always included (2026-12-17).
- "Kiizama Edition" stays on the sheets (2026-12-17).
- The templates are generated in the repo by the owner's script, with open-source fonts kept beside it (2026-12-17, replacing "fixed PDFs the owner supplies").
- The six single-sheet PDFs are not kept in the repo; the script draws only the complete template (2026-12-17).
- Feature cards are taller, six to a sheet, and as many sheets as the character needs are used, so everything fits (2026-12-17).
- Fields on a dark ground are written in white or a light color (2026-12-17).
- `sheet.tsx` and `state-module.tsx`, already past the 400-line guide of rule 9, keep the wiring this change added as an exception recorded in the architecture skill, until `code-refactor-program` splits them (2026-12-17).
- The Ranger Companion has its own sheet, drawn by the same script in the same style, after the heritage sheet; a character without a Companion gets none (2026-12-17, replacing "one entry of a features sheet"). It holds the name, the kind of animal, Evasion, the Experiences, the attack with its range, damage type and damage die, the Stress maximum, and all eight trainings with their official text in the app's language and a mark for each time one was taken. Its Stress comes unmarked like the character's. The trainings' text has one home, `lib/ranger-companion-copy.ts`, which the Builder and the Sheet read too.
- The PDF is ephemeral: a copy of the moment that the player makes again as often as they want. The app keeps no PDF, no history of them, and asks nothing before making one (2026-12-17).
- The numbers are the ones the Sheet shows when the PDF is made; when a mode is on the PDF includes it and the download control says so (2026-12-17, replacing "the character at rest").

## Open Questions

- Decision 5's list and order of what goes to the features sheet is proposed, not yet reviewed: a transformation card's features, and inventory that does not fit.
- The companion sheet's layout, its place after the heritage sheet, its tag "RANGER • COMPANION" with no sheet number, and its three short rule reminders drawn in English (the command roll, the attack, Stress) are proposed, not yet reviewed.
- Decision 6's header: a Multiclass is named by its class alone in the class field, because two classes with their subclasses do not fit it. Proposed, not yet reviewed.
- Sheet 03's title reads "10 additional Domain Cards • toggle Vault marker when stored". Every card on it is in the Vault, so the mark is always on. Accepted as drawn unless the owner redraws it.

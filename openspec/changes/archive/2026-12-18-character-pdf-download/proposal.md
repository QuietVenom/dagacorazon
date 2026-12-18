## Why

A table that plays on paper has no way to take a character out of the app. The owner drew a six-sheet fillable character sheet; the Sheet should fill it from the character and hand it over as one PDF, as Demiplane does with the official sheet.

## What Changes

- A "Download PDF" action in the Character Identity module builds one fillable PDF from the character and downloads it.
- The PDF is made from the owner's six sheets, drawn by their script into one complete template in `public/pdf-sheet/`: main sheet, heritage and loadout, domain cards, features, details and chronicle, play guide.
- The domain cards sheet is repeated as many times as the character's Domain Cards need; the features sheet is used for what the other sheets cannot hold and is repeated the same way.
- The PDF is clean for the table: permanent values are filled, and Hit Points, Stress, Hope, and Armor Slots come unmarked.
- Fixed labels stay in English as drawn; the character's text comes in the language of the app.
- Nothing is stored: the record does not change and the PDF is not kept.

## Capabilities

### New Capabilities
- `character-pdf-download`: what the PDF holds, sheet by sheet, how sheets repeat, what goes to the features sheet, and what the download action does.

### Modified Capabilities
- `character-sheet-layout`: the identity bubble, read-only until now, gains the download action at its foot.

## Impact

- New: `scripts/pdf-sheet/build_templates.py` with its fonts (the generator of the templates), `public/pdf-sheet/complete.pdf` (the template, 1.16 MB, fetched only when the player downloads), `public/marca/daggerheart-compatible-color.png`, `lib/pdf-sheet/` (the pure layout of a character into sheets and fields), a browser module that fills and joins the templates, the action in `components/player-character-sheet/identity-info.tsx`.
- New dependency: a PDF form library loaded on demand (`pdf-lib` or a maintained fork; task 1 decides).
- `lib/browser-download.ts` gains a download for binary files.
- No change to the character record, to stored data, or to any game rule.

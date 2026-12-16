## Context

Measured on 2026-12-15 with the test characters, in Portuguese:

| Width | Site navigation | Sheet | Builder |
| --- | --- | --- | --- |
| 390 | fits | phone layout, fits | phone layout, fits |
| 768 | page is 885 px wide | phone layout, fine | phone layout |
| 1024 | fits | desktop layout: card tabs wrap, card area minimal | desktop layout with side bar; header broke |
| 1180 | fits | desktop layout: weapon names cut and overlapped | desktop |
| 1280 | fits | desktop layout, names complete; "Conhecimento" label clipped | desktop |
| 1440 | fits | reference | reference |

Widths in use today: 107 `sm:`, 15 `md:`, 57 `lg:`, 3 `xl:`, 27 `min-[901px]:`, 31 `max-[900px]:`, one each of `min-[560px]:` and `min-[1181px]:`; `sheet-wide` and one rule in `app/globals.css` at 901/900 px; scripts in `player-character-sheet/tabs.tsx` (900 px) and `table-canvas/table-canvas-view.tsx` (768 px).

Seen on the owner's tablet on 2026-12-15 (Android Chrome, 1920×1200 physical at 1.5, so 1280×800 CSS; the browser's bars leave about 1280×620 in landscape and 800×1100 in portrait), and reproduced in the Browser pane at those sizes:

- **Portrait, every screen.** The navigation is 885 px wide in an 800 px window. Android Chrome zooms the whole page out to fit it, so the content column stops short of the right edge while the navigation runs to it and past it: the top bar and the app do not line up.
- **Landscape, the Sheet.** 1280×620 is exactly on both of today's thresholds (901 px wide, 620 px tall), so the tablet gets the desktop layout with the fixed shell. The rows above the card area take about 497 px, and the card gets what is left:

| Window height | Card height in the desktop layout |
| --- | --- |
| 620 | 123 px (the tablet: Features, Vault, and Details are squeezed) |
| 680 | 183 px |
| 800 | 303 px |
| 900 | 417 px |

The phone layout declares a card of at least 420 px (`--spacing-card-min-phone`), but its fixed shell squeezes it too: 159 px at 900×620, with the State block and the bar of views taking the rest.

The other screens (home, character list, Workshop, Resources, Mesa, Community, sign-in) were measured for overflow only; their arrangement at tablet widths was not seen.

## Goals / Non-Goals

**Goals:**
- Two layouts and one frontier, 1366 px of width, declared once.
- No card squeezed by a short window: under 800 px of height the Sheet scrolls.
- An upright window keeps the Sheet fixed from 620 px tall (owner decision, 2026-12-15): a phone held upright rarely reaches 800 px of usable height and shows one view at a time, so no card was squeezed there. The 800 px rule answers a window wider than tall. The footer is never shown on the Sheet.
- No horizontal overflow of the page at any width from 320 px.
- A tablet gets the phone layout complete, never a desktop structure squeezed.

**Non-Goals:**
- Redesigning either layout, or adding a tablet layout.
- Any change to mechanics, controls, copy, or stored data.
- Changing `pointer-coarse:` sizing.

## Decisions

1. **The frontier is a width: 1366 px (owner decision, 2026-12-15).** It was 1280 px until the owner's tablet showed that an Android tablet in landscape is 1280 px wide; the rule is that a tablet gets the phone layout. At 1366 px that tablet gets the phone layout in both orientations, and the Sheet's desktop layout has its Action module complete with room to spare. Consequences accepted: a laptop 1280 px wide (1280×720, about 5 to 7% of desktop visits in Statcounter's 2026 tables) gets the phone layout; a 12.9-inch iPad in landscape (1366 px) gets the desktop. No width separates every tablet from every laptop, which is why the value follows the content and one owner rule, not a device list. Alternatives: 1280 px (the tablet in landscape gets the desktop); a height added to the frontier, 800 px (rejected after checking public guidance: width chooses the layout and a short window scrolls; it would send about 15% of desktop visits, the 720 to 864 px laptops, to the phone layout); a pointer query (rejected: it reads the input device, not the room the layout needs).
1a. **Height never chooses the layout; it decides whether the Sheet is fixed or scrolls (owner decision, 2026-12-15).** Both Sheet layouts are fixed shells that give the card area what the other modules leave, so a short window squeezes the cards in either: 123 px in the desktop layout at 1280×620, 159 px in the phone layout at 900×620. Today the shell is fixed from 620 px of height. That threshold rises to 800 px, where a card is about 300 px in the desktop layout and about 340 px in the phone layout. In a shorter window the page scrolls, as it already does under 620 px, and a card keeps its minimum height (`--spacing-card-min-phone`, 420 px). The phone layout's bar of views stays fixed at the bottom. Alternative, proposed by the owner: keep the shell fixed and scroll the card section inside itself; not taken because the section is about 160 to 230 px tall in such a window, so a 420 px card would be read through a slot a third of its height, with a scroll nested inside the page's. Trade-off to see with the owner in the Sheet stage: with the page scrolling, the phone layout's State block leaves the window when the player scrolls down to a card, so a vital is one scroll away instead of always in view.
2. **A named variant, not `xl:`.** The frontier is a theme breakpoint with its own name (`desk:` and its `max-` form), so a reader sees intent and a check can forbid every other width variant. Found on 2026-12-15 (Tailwind 4.3, its Responsive design page, and a compile of the classes with the installed version): a breakpoint is a `--breakpoint-<name>` theme variable, the `max-<name>:` variant is generated with it, and every breakpoint must use the same unit, rem like the defaults, or the rules are sorted in an unexpected order. That is why `min-[1400px]:` did not apply: a pixel width is emitted before `sm:` and `lg:`, so the `lg:` rule on the same element came later and won. The same holds for today's `min-[901px]:` classes wherever they share an element with a rem breakpoint. The frontier is therefore `--breakpoint-desk: 85.375rem` (1366 px), which compiles after `xl:`. `sheet-wide` becomes the frontier together with `sheet-fixed`, and `sheet-fixed` moves from 620 to 800 px for both layouts.
3. **Scripts read the same value.** `lib/layout-frontier.ts` exports the width and the two media queries; no script writes a width. `lib/layout-frontier.test.ts` keeps it equal to the theme variable.
4. **`sm:` is a refinement, not a layout.** It may add columns, padding, or text size inside the phone layout. It may not show a side bar, a second module column, or a text label that the phone layout hides. Each `md:` and `lg:` is reviewed: one that brings the desktop structure becomes `desk:`; one that only refines becomes `sm:` or is removed.
5. **A phone layout has a maximum measure. In the Sheet it is the card's: a carousel shows one card per view on a phone and, from `sm:`, cards of `clamp(300px, 46%, 420px)`, so two on a tablet in portrait and three in landscape (applied 2026-12-15, pending the owner's review).** From some width a single column stretched across the window reads badly. The cap is set screen by screen while looking at 768, 1024 and 1180 px with the owner; the Sheet's phone layout at 768 px looked right at full width, so its cap, if any, is decided at 1024 and 1180 px.
6. **The navigation is icons below the frontier.** Each link keeps its accessible name; the wordmark and the labels appear from the frontier. The language selector and the sign-in link stay.
7. **A check keeps it.** `lib/layout-frontier.test.ts` reads `app/`, `components/` and `lib/` and fails on `md:`, `lg:`, `xl:`, `2xl:`, their `max-` forms, a width written in a class, and a width written in a script's media query. The 30 files that used one when the frontier was declared are listed as pending; a stage removes its files from the list, and the test fails if a listed file no longer needs to be there.
8. **By stages, each closed by the owner's review**, as the design skill requires: navigation; Sheet; Builder; the rest. A stage leaves the app consistent: the frontier moves for a whole screen at once. So `sheet-wide` and the `max-width: 900px` rule stay at 901/900 px until the Sheet stage moves the Sheet's components with them.

## Risks / Trade-offs

- A laptop window between 1024 and 1365 px now gets the phone layout → it is complete and designed; the owner chose this.
- Laptops 720 to 864 px tall (about 15% of desktop visits) get a Sheet that scrolls instead of the fixed shell → every module keeps its size and nothing is hidden; today their cards are squeezed to about 150 px.
- The Sheet's phone layout was designed for 390 px and has only been seen at 768 px → it is viewed at 1024, 1180 and 1280 px, landscape, before the stage closes, and on the owner's tablet in both orientations.
- Moving 58 arbitrary-width classes by search and replace could change a rule that was not about the layout frontier → each file is read, and the Sheet is compared before and after at 390 and 1440 px, where nothing may change.
- The Canvas query at 768 px may decide something other than layout (a default panel state) → read before changing.

## Open Questions

- Whether the phone layout's State block stays in view when a short window scrolls (decision 1a); seen with the owner on the tablet in landscape.
- The maximum measure of each phone layout on a wide window (decision 5).
- Whether the "Conhecimento" label clipped at 1366 px in the Sheet's Traits is fixed here or in its own change.

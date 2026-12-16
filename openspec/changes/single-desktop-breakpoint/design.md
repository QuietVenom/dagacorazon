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

The other screens (home, character list, Workshop, Resources, Mesa, Community, sign-in) were measured for overflow only; their arrangement at tablet widths was not seen.

## Goals / Non-Goals

**Goals:**
- Two layouts and one frontier, 1280 px, declared once.
- No horizontal overflow of the page at any width from 320 px.
- A tablet gets the phone layout complete, never a desktop structure squeezed.

**Non-Goals:**
- Redesigning either layout, or adding a tablet layout.
- Any change to mechanics, controls, copy, or stored data.
- Changing `pointer-coarse:` sizing or the 620 px height rule of the Sheet.

## Decisions

1. **1280 px, by content.** It is the first width at which the Sheet's desktop layout shows its Action module complete, and it is the conventional value (Tailwind `xl`, Material's large class at 1200). An iPad in landscape (1024 to about 1194) gets the phone layout. Alternative: 1366 px, so that no iPad gets the desktop; rejected by the owner in favour of the conventional value.
2. **A named variant, not `xl:`.** The frontier is a theme breakpoint with its own name (`desk:` and its `max-` form), so a reader sees intent and a check can forbid every other width variant. Read the Tailwind version's documentation for declaring a breakpoint and its `max-` variant before writing it; on 2026-12-15 a `min-[1400px]:` class written in a component did not apply and the cause was not investigated. `sheet-wide` keeps its name and height condition and takes its width from the same value.
3. **Scripts read the same value.** One exported constant builds the media query for `tabs.tsx` and the Canvas; no script writes a pixel width.
4. **`sm:` is a refinement, not a layout.** It may add columns, padding, or text size inside the phone layout. It may not show a side bar, a second module column, or a text label that the phone layout hides. Each `md:` and `lg:` is reviewed: one that brings the desktop structure becomes `desk:`; one that only refines becomes `sm:` or is removed.
5. **A phone layout has a maximum measure.** From some width a single column stretched across the window reads badly. The cap is set screen by screen while looking at 768, 1024 and 1180 px with the owner; the Sheet's phone layout at 768 px looked right at full width, so its cap, if any, is decided at 1024 and 1180 px.
6. **The navigation is icons below the frontier.** Each link keeps its accessible name; the wordmark and the labels appear from the frontier. The language selector and the sign-in link stay.
7. **A check keeps it.** A test reads the component sources and fails on `md:`, `lg:`, `xl:`, `2xl:` and on `min-[…px]:`/`max-[…px]:` used with a width, naming the file. Exceptions are listed in the test with their reason.
8. **By stages, each closed by the owner's review**, as the design skill requires: navigation; Sheet; Builder; the rest. A stage leaves the app consistent: the frontier moves for a whole screen at once.

## Risks / Trade-offs

- A small laptop window between 1024 and 1279 px now gets the phone layout → it is complete and designed; the owner chose this.
- The Sheet's phone layout was designed for 390 px and has only been seen at 768 px → it is viewed at 1024 and 1180 px, landscape, before the stage closes; the height rule (620 px) still decides whether the page scrolls.
- Moving 58 arbitrary-width classes by search and replace could change a rule that was not about the layout frontier → each file is read, and the Sheet is compared before and after at 390 and 1440 px, where nothing may change.
- The Canvas query at 768 px may decide something other than layout (a default panel state) → read before changing.

## Open Questions

- The maximum measure of each phone layout on a wide window (decision 5).
- Whether the "Conhecimento" label clipped at 1280 to 1366 px in the Sheet's Traits is fixed here or in its own change.

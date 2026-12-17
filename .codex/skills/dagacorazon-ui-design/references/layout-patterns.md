# Layout patterns

Reference implementation: `components/player-character-sheet/sheet.tsx`.

## Breakpoints

Declared in `app/globals.css` as Tailwind custom variants:

| Variant | Condition | Meaning |
| --- | --- | --- |
| `sheet-fixed:` | height ≥ 620 px | The screen fills the window and the page does not scroll |
| `sheet-wide:` | width ≥ 901 px and height ≥ 620 px | The two-column desktop layout |
| (none) | width ≤ 900 px | Phone layout (`useNarrowSheet()` in JS) |
| (none) | height < 620 px | Fallback: the page scrolls and everything stays reachable |

The names say "sheet" because the Sheet was first. If another screen adopts
the fixed shell, keep the same thresholds; rename the variants to something
neutral in one step rather than adding a parallel pair.

## The fixed shell (no page scroll)

```
root:   flex flex-col bg-abyss text-bone
        sheet-fixed:h-[calc(100dvh-var(--spacing-site-nav))] sheet-fixed:overflow-hidden
```

- `100dvh`, not `100vh`, so mobile browser bars do not cause a scroll.
- The site footer is hidden on these screens while the window is tall enough
  (`html[data-sheet-shell] [data-site-footer]`), because it would force a
  scroll. A screen opts in by setting `data-sheet-shell` on `<html>`.
- A screen marks the document with `useDocumentFlag` (`lib/use-document-flag.ts`),
  never with an effect of its own. The table canvas (Mesa) sets
  `data-canvas-shell`: it reads its own pan and pinch, so the footer is hidden
  at every size and the table is pinned (`fixed`, from `--spacing-site-nav`
  to the bottom), so the page has nothing to scroll; with the footer below
  it, a gesture that started outside the canvas slid the table under the
  navigation. Do not lock the page with `overflow: hidden` on `html` and
  `body`: on a phone that left the table blank.
- A floating window keeps its gestures to itself with `useContainedScroll`
  (`lib/use-contained-scroll.ts`) on its overlay element: a drag or a wheel
  scrolls what can scroll inside it and otherwise does nothing, so the page
  behind never moves. `FloatingDialog` has it, so every floating module does;
  an overlay written apart (info popover and the Mesa's tools
  sheet) calls the same hook. Never lock the page with `overflow: hidden` on
  `body` for this. A pinch is left alone.
- Dragging an item between places uses `usePointerDrag`
  (`lib/use-pointer-drag.ts`) and nothing else: the item calls `start` from
  `onPointerDown`, each place it can land carries `dropZoneProps(zone)`, and
  the hook reports the drop. The app draws a copy of the item under the
  pointer. Never use the browser's own drag (`draggable`, `onDragStart`) for
  an element: on a phone it lifts a snapshot onto a white backing, which no
  CSS removes. A finger lifts an item by resting on it, so a swipe still
  scrolls; a tap, the keyboard, and the move button keep working without it.
  Dropping a file from the system onto a page is the one use of the browser's
  drop events.
- A phone sheet that holds sections that open (the Mesa's tools) has one
  size: from just under the navigation to the bottom, a header that stays,
  and a body that scrolls inside with `overscroll-contain`. It never grows
  with its content, and its sections start mid-screen, within reach. Buttons
  that add things go two across where the panel is wide enough (`@container`
  and `@xs:grid-cols-2`), one per row in a narrow side panel.
- Inside the root, everything is a flex or grid chain where each level that
  must shrink has `min-h-0` (and `min-w-0` for width). One missing `min-h-0`
  breaks the whole chain and the page scrolls.

Desktop structure:

```
grid min-h-0 flex-1 grid-cols-[364px_minmax(0,1fr)]
├─ aside  (fixed 364 px: State module in a GoldFrame)
└─ main   flex min-h-0 min-w-0 flex-col gap-5
   ├─ modules with natural height (flex-none)
   └─ the work area: GoldFrame, flex min-h-0 flex-1 flex-col
      ├─ tab bar (flex-none)
      └─ tab panel (min-h-0 flex-1)
```

At 1440 × 900 the fixed modules must leave the work area enough height for a
card: check the budget before adding a row to a fixed module.

## Scroll ownership

Exactly one element scrolls for any content, and it is the smallest sensible
one:

| Content | Who scrolls |
| --- | --- |
| A card's text | The card body (`overflow-y-auto`, focusable) |
| A card's many controls | The card's controls region (`max-h-[55%]`) |
| Cards | The carousel track, horizontally |
| Desktop Details columns | Each column (`sheet-wide:overflow-y-auto`) |
| Phone "More" view | The view as a whole, inside its frame; its cards stack at full height (`flex-none` on the grid) |
| A dialog | The module body |

Lesson from the phone Details defect: a grid with `min-h-0 flex-1` inside a
scrolling flex column gets squeezed and its children overlap. On phone make
the stacked container `flex-none` and let the parent scroll; keep
`min-h-0 flex-1` plus per-column scroll for desktop only.

Never nest two vertical scrollers that both can move at the same time.

## Phone layout

```
root (same fixed shell)
├─ compact State block (flex-none): name, "i", Level, edit, rest, vitals, thresholds
├─ main: one view inside a GoldFrame (min-h-0 flex-1)
└─ SheetViewBar (flex-none, safe-area padding)
```

- What the user touches every turn stays fixed at the top, usable from any
  view.
- Five views at most in the bar; the last is "More" for what does not need a
  fixed place.
- Carousels show one card at a time at the full width of the view
  (`max-[900px]:flex-[0_0_100%]`); the next card does not peek (owner
  decision). The arrows and the "n/total" in the card footer say there are
  more.
- A carousel view (Cards, Inventory, Vault) scrolls vertically as a whole
  (`max-[900px]:overflow-y-auto` on the panel) and is the only vertical
  scroller: its cards take their natural height, never less than
  `--spacing-card-min-phone` (420 px, `min-h-card-min-phone`), and do not
  scroll inside. Cards align to the top (`items-start`), so a short card is
  not stretched to the tallest one. Do not let cards shrink to what is left
  under the State block: on a 390 × 664 screen that was 36 px.
- Why 420 px: a card is about 345 px wide on a 390 px screen, so 420 keeps
  it taller than wide, close to a playing card, and fits a full feature. Why no scroll inside the card: an
  inline scroll area inside a scrolling view traps touch scrolling (Baymard,
  "Inline Scroll Areas").
- Dense variants shrink labels and pips (`VitalRow dense`), never the 44 px
  touch target.
- No horizontal overflow at 390 px outside a carousel track.
- The floating dice button is lifted above the view bar.

## Tabs and panels

- All panels stay mounted; the inactive ones are hidden, so state inside them
  (scroll position, drafts) survives a tab change.
- A panel is `role="tabpanel"` with `id` from `sheetPanelId(tab)` and labelled
  by its tab.
- A control that belongs to one tab but must sit in the tab bar is rendered
  through a portal into a slot element (`SHEET_TAB_ACTIONS_SLOT_ID`,
  `character-cards/slot-portal.tsx`).

## Carousel panel

Control row on top (selectors left, arrows right, wraps on narrow widths),
track below. Outside the fixed shell the track has a fixed `h-[460px]`; inside
it (`sheet-fixed:h-auto`) it takes the remaining height. An `aside` module can
sit to the right of the track on desktop and becomes a row above it on phone.

Filters above a carousel fold on phone. Three rows of pills left the Vault
cards about 30 px tall, so up to 900 px the filters sit behind one 44 px
toggle row ("Filtros" plus what is applied, or "Todos") and open below it;
from 901 px the toggle is hidden and the filters are always in view. It is
done with breakpoint classes on one markup (`min-[901px]:contents` on the
filter wrapper), not with two render paths. Any new filter row follows this
instead of adding height above the cards.

## Spacing rhythm

- Page gutters: 14–20 px desktop (`p-3.5`, `pl-5`), 10 px phone (`p-2.5`).
- Between top-level modules: 20 px (`gap-5`). Inside a module: 10–12 px.
- Between cards in a track: 14 px. Between card controls: 6 px.
- Rows of facts: 6 px vertical padding over a hairline.

## Applying this to other screens

- **Tool screens** (Mesa, an encounter runner): use the fixed shell, GoldFrame
  modules, tabs, and the phone view bar.
- **Document screens** (Taller resource pages, About, Comunidad lists): let
  the page scroll normally. Use the tokens, type scale, `SectionTitle`,
  `CollapsibleSection`, pills for filters, and cards or `bg-card` panels; do
  not force the fixed shell on content that is read top to bottom.
- **Flows** (Builder): keep its step structure; adopt the shared dialog,
  buttons, pills, steppers, and toasts so it matches the Sheet.
- Site chrome (navigation, footer) keeps `--spacing-site-nav` as the contract
  with fixed shells.
- **The site navigation** has the two layouts of every screen. Below the
  frontier: the logo, the four section icons, and one menu button, each a
  44 px target, which fits from 320 px. From the frontier: the wordmark, the
  section names, and every entry in the bar, with no menu button. A new entry
  is added to `NAV_ENTRIES` and appears in both; the phone bar gains no icon.
- **The installed app** is the same site in a standalone window. The header
  pads itself with `env(safe-area-inset-top)`; nothing else knows it is
  installed. `/instalar` is a document screen.

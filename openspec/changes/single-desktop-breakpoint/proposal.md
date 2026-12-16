## Why

The app has no single frontier between its phone layout and its desktop layout. The Character Sheet changes at 901 px, the Builder and other screens at 1024 px (`lg:`), fifteen places at 768 px (`md:`), and the site navigation shows its labels from 640 px. A tablet falls between them and gets pieces of each: on 2026-12-15 the Builder header broke at 1024 px, the site navigation overflowed the page from 640 to 885 px on every screen, and the Sheet's desktop layout cut weapon names at 1024 and 1180 px.

The owner's rule (2026-12-15): mobile first, and a tablet is mobile. There are two layouts, not three.

## What Changes

- One frontier for the whole app at **1280 px** (owner decision, 2026-12-15, after checking public guidance: breakpoints follow content, 1280 px is the conventional start of a full desktop layout, and Material Design's desktop-style class starts at 1200). Below it every screen uses its phone layout; from it, its desktop layout.
- The frontier is declared once, as a named variant, and read from that one place by CSS and by scripts. `md:`, `lg:`, `xl:`, `2xl:` and widths written in pixels (`min-[901px]:`, `max-[900px]:`, `min-[1181px]:`) stop being used for layout.
- `sm:` stays, as a refinement inside the phone layout (a larger phone or a tablet gets more columns or padding); it never brings a desktop structure.
- **BREAKING** for the Sheet's spec: its desktop layout starts at 1280 px instead of 901 px, and its phone layout reaches 1279 px.
- The site navigation shows icons only below the frontier and never overflows.
- A phone layout on a wide window keeps a readable measure: its content is centred under a maximum width instead of stretching.
- A check fails when a component uses another width variant for layout.
- The design skill's verification widths gain 768, 1024 and 1180 px.

No mechanic, control, text or stored value changes. Neither layout is redesigned: each keeps its shape and only the width at which it applies moves.

## Capabilities

### New Capabilities
- `responsive-layout`: the two layouts, the one frontier between them, where it is declared, and what no screen may do at any width.

### Modified Capabilities
- `character-sheet-layout`: the widths in "The page does not scroll at desktop sizes" and "The Sheet has a phone layout that avoids scrolling" move from 901/900 px to the shared frontier.

## Impact

- `app/globals.css` (the variant, `sheet-wide`, the `max-width: 900px` rule), `components/site-nav.tsx`.
- Character Sheet: `components/player-character-sheet/` (`tabs.tsx` holds the script's query), `components/character-cards/` (58 uses of the 900/901 px variants, `ranger-companion-panel.tsx` first).
- Builder: `components/player-character-builder/` (about 35 uses of `lg:`/`md:`/`xl:`), including the header corrected on 2026-12-15, which this change absorbs.
- Lobby, Loadout manager, Workshop, home page; `components/table-canvas/table-canvas-view.tsx` (a script query at 768 px).
- `.codex/skills/dagacorazon-ui-design/` (SKILL and `references/layout-patterns.md`).
- Tests that assert a layout by window width, if any.

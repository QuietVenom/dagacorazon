---
name: dagacorazon-ui-design
description: Use when designing, building, restyling, or reviewing any DagaCorazón screen or component (Taller, Mesa, Comunidad, Builder, lobby, dialogs, the Character Sheet). Defines the "night grimoire" visual language created for the Character Sheet revamp — tokens, type scale, gold frames, cards, pips, steppers, pills, floating modules, toasts, the no-page-scroll desktop shell and the phone layout — and the UX rules, accessibility floor, and verification steps that keep a refresh of the rest of the app consistent with it.
---

# DagaCorazón UI design

The Character Sheet (`/personaje/[characterId]`) is the reference implementation
of the app's visual language. A refresh of any other screen reuses its tokens,
primitives, and patterns; it does not invent a second style.

Read this file first. Then open only the reference you need:

- `references/tokens.md` — colors, fonts, type scale, radii, shadows, motion.
- `references/components.md` — every reusable primitive, where it lives, when
  to use it, and its accessibility contract.
- `references/layout-patterns.md` — the desktop shell without page scroll, the
  phone layout, scroll ownership, tabs, carousels, floating UI.

Sources of truth, in order:

1. The code: `app/globals.css` (`@theme` tokens, `sheet-fixed` / `sheet-wide`
   variants), `components/ui/` (shared primitives),
   `components/character-cards/card-template.tsx`.
2. The requirements: capability `character-sheet-layout` (in
   `openspec/specs/` once archived; before that in
   `openspec/changes/character-sheet-revamp/specs/character-sheet-layout/spec.md`).
3. The original prototype: `content/character-sheet-layout-prototype/SPEC.md`
   (desktop only; the code supersedes it where they differ, and the phone
   layout exists only in the code and the spec).

If a value here disagrees with the code, the code wins: fix this skill.

## Visual direction

"Night grimoire": a deep blue-tinted ink page, dagger-edge gold as the single
accent, heart crimson reserved for harm and errors, violet for Fear and Stress.
It should feel like an illuminated game book, not a dashboard.

- Dark only. Surfaces step up in lightness: `abyss` (page) → `ink` (framed
  module) → `card` / `card-face` (card) → `field` (inset control well).
- Gold means "interactive or important". Do not use gold for decoration that
  is next to a control and could be mistaken for one, except the frame lines,
  corner diamonds, and title rules described below.
- Three fonts with fixed jobs: Cinzel (display) for labels and names, always
  bold and usually uppercase with wide tracking; Crimson Text (body) for
  everything read as a sentence; Geist Mono for numbers that change.
- Ornament is small and geometric: 1 px gold lines that fade to transparent,
  45° diamonds (frame corners, pips), a faint watermark drawing on cards.
  No gradients as fills, no glassmorphism, no emoji, no stock icon set mixed
  in: icons are inline 24-viewBox strokes (`stroke="currentColor"`, width
  1.8–2, round caps).

## UX rules

These came out of the owner's reviews. Treat them as requirements.

1. **The page does not scroll on a normal window.** A screen that is a tool
   (Sheet, Mesa) fills the window under the site navigation; each region owns
   its scroll. See `references/layout-patterns.md`.
2. **Never cut text with an ellipsis when the text matters.** Show it complete
   in a region that scrolls inside itself (card body, module body), or move
   it behind an "i" control that opens a bubble (`IdentityInfo`). Truncation
   is acceptable only for a label that is repeated in full elsewhere (the
   phone view bar).
3. **One fact, one place.** Do not repeat a summary line under a title when a
   control already opens the full information. Derive what is shown from the
   record; never restate it by hand.
4. **Results are toasts; state is on the surface.** An action's outcome is a
   toast (`Toast`) that leaves by itself. Lasting state (marks, modes,
   uses) is visible where the player changes it. A message must describe what
   happened in the context it happened (no "rest" wording outside a rest).
5. **An unavailable action is dimmed but still pressable** and reports its
   specific reason (`CardActionButton` with `disabledReason`). Only state the
   app owns may make an action unavailable; follow the Character Card
   Automation Boundary in `AGENTS.md`. Truly `disabled` is for bounds (a
   stepper at its minimum or maximum).
6. **Every mark the user owns has a correction path** next to it (− / +,
   toggle, restore). See Player Mark Ownership in `AGENTS.md`.
7. **Read and edit are separate places.** The Sheet records play and links to
   the Builder to edit the build. Keep that split when refreshing other
   screens: one obvious route to edit, no duplicated editors.
8. **Phone is designed, not derived, and a tablet is a phone.** There are two
   layouts and one frontier, `--breakpoint-desk` (1366 px): `desk:` and
   `max-desk:` are the only width variants that change structure, and scripts
   read `lib/layout-frontier.ts`. Below it the layout changes shape (fixed
   header block, one view at a time, a view bar at the bottom); it is not the
   desktop layout squeezed. `sm:` only refines the phone layout (a carousel
   shows two or three cards on a tablet). Never write a width in pixels: it
   is sorted before Tailwind's rem breakpoints and loses to them. Height
   never chooses the layout: under 800 px (620 px in an upright window) the
   Sheet scrolls and a card keeps its height; its footer is never shown. Every desktop control must exist on phone.
9. **Floating things share one look**: `FloatingModule` for dialogs, the gold
   bordered `ink/95` bubble for popovers and toasts.

10. **A number that is rolled is a control.** A trait, an attack plate, a
   damage plate, and an Experience prepare their roll in the shared dice
   interface (`lib/sheet-rolls.ts`); they keep the look of the value they
   show and never resolve the result. A value the dice interface cannot
   represent stays a plain plate.
11. **A set of on/off marks is one block that opens a module.** The
   Conditions block (`ConditionsBlock`) names every option, dim while off
   and gold while on; pressing it opens a `FloatingModule` with one switch
   per option and Save / Cancel. On a phone the block takes its own row so
   no name is cut.
12. **Where a number comes from is one tap away, from the number itself.**
   A hover title is not enough. The breakdown is one `FloatingModule` with
   a `PillGroup` of sections (`BreakdownProvider`); each number opens it at
   its own section with its row marked: wrap the number in `BreakdownButton`,
   lay a `BreakdownOverlay` over a block that holds a heading, or pass
   `onInfo` to a `VitalRow` so its label and pips open it while `−/+` keep
   working. A tile that already does something else when pressed (a Trait
   prepares a roll) gets a small "i" control in its frame instead. The base
   is itemized (start, class, creation, each level, armor, scars) and each
   source is named by its localized name. A new derived number is added to
   `buildBreakdown`, not explained in a tooltip. The module only informs;
   the one mark it edits is the scars count, in the Hope row.
   A bonus the Sheet adds to a roll plate is also named beside the weapon's
   range (`+10 Adrenaline`), so the player sees it without opening anything.
   A slot of a fixed height gives each kind of text its own line and cuts a
   line with an ellipsis; text never wraps into a row that is clipped.
13. **A catalogue is browsed in a picker module**: search by name, pill
   filters, the list, and the chosen entry's complete text with its one
   action, the detail first on a phone. `ExtraCardPicker` and
   `InventoryManager` are the two examples; a third reuses their shape.
   A long catalogue is paged (ten entries, previous / next, "Page X of Y")
   and a search or filter returns to the first page. A short owned list is
   narrowed with one `select` beside its sub-category pills, shown only when
   there is more than one category.

## Accessibility floor

- Visible focus on every control: `focus-visible:outline-2
  focus-visible:-outline-offset-2 focus-visible:outline-gold-bright`
  (inset, so it is not clipped by a scrolling parent).
- Targets are 44 px when the pointer is coarse. Small desktop controls grow
  with `pointer-coarse:` (`pointer-coarse:size-11`, `pointer-coarse:min-h-11`,
  or an invisible `after:` hit area like `StepperButton`).
- Icon-only controls have an `aria-label` that names the operation and its
  object ("Mark Stress", not "+").
- Decoration is `aria-hidden`: pips, lines, diamonds, watermarks. Each
  tracker exposes "marked/total" as text.
- Real roles: tabs use `tablist` / `tab` / `tabpanel` with roving `tabindex`,
  arrow keys, Home and End; segmented controls use `aria-pressed` inside a
  labelled `role="group"`; dialogs trap focus and return it to their opener;
  a scrolling region with no focusable child gets `tabIndex={0}` and a label.
- Popovers close with Escape (focus returns to the trigger), an outside
  press, and the trigger itself; expose `aria-expanded` and `aria-controls`.
- Contrast meets WCAG 2.1 AA. Body text is `bone`, `vellum`, or `ash`;
  `mist` is for secondary labels at 12 px or more; `haze` is not for text
  that must be read.
- Respect reduced motion: scroll smoothness comes from CSS with
  `motion-reduce:scroll-auto`; the only entrance animation is
  `animate-fade-in`.

## Copy and localization

- Every new string exists in `en`, `es`, and `pt`, in a `copy` object beside
  the component (see `components/player-character-sheet/copy.ts`), read with
  `t(copy.key, language)` from `@/lib/i18n-core`. No hardcoded UI text.
- Game terms come from the glossary: use the `daggerheart-localization` skill.
- Development (code, comments, tests, specs) is in English; URLs and UI are
  localized.
- Player-written prose is inert text: `whitespace-pre-wrap wrap-break-word`
  (`proseClass`), never parsed.

## Workflow for a refresh

1. Open an OpenSpec change for the screen (`openspec-propose`). State what
   must not change. The Sheet revamp's rule was "no mechanics change": a
   restyle moves and re-skins controls, it does not alter what they do.
2. Read the Next.js docs in `node_modules/next/dist/docs/` for anything
   framework-specific, and use the `nextjs` and
   `frontend-design-engineering` skills.
3. Inventory the screen's controls before touching it, so none is lost.
4. Reuse before creating. Screen-neutral primitives live in `components/ui/`
   and must not import from a feature folder. A few reusable pieces still
   live with their feature (the card template and carousel in
   `components/character-cards/`, header control classes and the "i" bubble
   in `components/player-character-sheet/`). When a second screen needs one
   of those, **move it to `components/ui/` in its own step and update the
   imports**; do not copy it. A new primitive goes in `components/ui/` only
   when two screens use it.
5. Use tokens as Tailwind utilities (`bg-ink`, `text-gold`, `border-edge`).
   A raw hex value in a component is a defect, apart from the documented
   exceptions in `references/tokens.md`. A new color is a new `@theme` token
   with a comment saying what it is for.
6. Build desktop and phone together, stage by stage, with the owner's
   go-ahead between stages.
7. Verify (next section) and record what was and was not checked.

## Verification

- `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test`, and `pnpm build`.
- Component tests assert roles, names, and states (Testing Library, jsdom),
  not class names. Add a regression test for every owner-reported defect.
- There is one card view, the one the Sheet shows. Card tests mount it through
  `components/test/character-sheet-fixtures.tsx` and act as the player does:
  `showCardView` or `inCards` to reach the other carousel, a press on the
  action to open its module, `mountedMarkup` to read what is on screen. Never
  add a second view for tests to look at.
- In the browser, at **1440 × 900** and **390 × 844**: no page scroll, no
  horizontal overflow outside a carousel track
  (`document.documentElement.scrollWidth === innerWidth`), every control
  reachable by keyboard, focus visible, nothing covered by the floating dice
  button.
- Also at a tablet's sizes, where the phone layout must show: **800 × 1100**
  and **1280 × 620** (the owner's tablet, portrait and landscape). At
  1280 × 620 and 1440 × 700 the Sheet scrolls and no card is squeezed.
- Around the frontier, at **1365** and **1366** px wide: the layout changes
  there and nowhere else. `lib/layout-frontier.test.ts` fails when a file
  uses another width (`md:`, `lg:`, `xl:`, a px or rem width variant, a
  width media query); it has no exception list.
- When a restyle replaces existing components, prove nothing changed in
  behavior: serve the previous commit from a git worktree beside the new
  code, run the same steps on the same stored record in both, and compare the
  stored records.
- Testing on a real phone over Wi-Fi: set `ALLOWED_DEV_ORIGINS=<LAN IP>` in
  `.env.local`, restart `pnpm dev`, open `http://<LAN IP>:3000`. Stored
  characters are per origin, so export and import the character. Chrome on
  iOS adds a `__gcrremoteframetoken` attribute to `<html>` that causes a
  harmless hydration warning in development.
- The owner's visual review closes each stage; do not mark it done for them.

### Option boxes on a card

A mode whose options are chosen by buttons is one framed group in place of them: the label (with the cost every option shares, in gold), then boxes two per row, each a 36 px control (44 px for touch) with a small square mark and the option name. The box that is on takes the gold border, `bg-gold/10`, and a check. Never pair it with a button per option or a drop-down; a mode no action chooses, or with more than six options, keeps the drop-down. Derived by `resolveFeatureSwitches` (`optionChoices`) in `lib/card-switches.ts`.

## Switches on an item

An equipped item that declares a switch shows it as a full-width switch row among the card's controls, with the same track as a card switch: label on the left, state word and track on the right, gold border while on. It is never a button plus a status line. An unequipped item shows no switch. The breakdown lists the item as the source while the switch is on.

## Dropdowns

Every `select` draws the same gold arrow, 12 px from the right edge, from one
rule in `app/globals.css`; do not style an arrow per field. A select that
draws its own (`BuilderSelect`) opts out with `appearance-none`.

## Fields on a touch screen

A text field, a textarea, or a select is 16 px on a touch screen
(`@media (pointer: coarse)` in `app/globals.css`), whatever text-size utility
it carries: under 16 px a phone zooms the page on focus and iOS keeps the zoom
after the keyboard closes. Do not set a maximum scale on the viewport to stop
that; pinch zoom stays available. Size a field's box for 16 px text on a phone.

## Paged and searched lists

A long list shows one page at a time with the shared `Pagination` and `paginate` (`components/ui/pagination.tsx`): previous, "Page X of Y", next, drawn only when there is more than one page. Do not write another pager.

- A change of search, filter, or order returns to the first page; a page past the end falls back to the last one.
- Filters offer only values the list holds, and one whose value left the list falls back to "all".
- Search ignores case and accents (`foldText` in `lib/text-search.ts`).
- Say how many are shown ("Showing 3 of 19"), give an empty state that names the cause, and one control that clears the filters.

Used by Inventory Management (10 per page), the Vault in Loadout & Vault (8), and the character list (12).

A floating dialog whose list changes length (pages, filters, cards moving between columns) takes `fixedHeight`, so the window keeps one size. A preference of a list that is not game data (the favourite characters) lives in its own browser key, never in a character record.


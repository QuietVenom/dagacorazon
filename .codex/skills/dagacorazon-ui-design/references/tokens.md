# Tokens

All tokens are declared in `app/globals.css` under `@theme` and used as
Tailwind v4 utilities (`bg-<name>`, `text-<name>`, `border-<name>`). Check the
file for current values; this table records what each one is for.

## Colors

### Surfaces

| Token | Value | Use |
| --- | --- | --- |
| `abyss` | `#0a0a13` | Page background; the ring around frame-corner diamonds |
| `ink` | `#11111f` | Framed modules, dialogs, bubbles and toasts (`bg-ink/95`), the phone view bar |
| `card` | `#171728` | Plain panels: Details columns, neutral header controls |
| `card-face` | `#1a1830` | The face of a `SheetCard` |
| `field` | `#0e0e1b` | Inset wells: `PillGroup` track, `CardStateBox` |
| `edge` | `#2a2a45` | Default 1 px borders, card footers, scrollbar thumb |
| `edge-soft` | `#1e1e35` | Hairlines between rows and under dialog headers |

### Accents

| Token | Value | Use |
| --- | --- | --- |
| `gold` | `#d4a843` | Primary accent: labels, active borders, marked pips, selected pill fill |
| `gold-bright` | `#f0d060` | Text on gold-tinted buttons, focus outline, hover |
| `gold-dim` | `#8a7230` | Resting borders of gold controls and frames; fading rules |
| `gold-shadow` | `#3d3423` | Dark gold for shadows under gold marks |
| `blood` / `blood-bright` | `#b03040` / `#e05060` | Hit Points pips, errors, destructive emphasis |
| `fear` | `#7b68c8` | Stress pips, Fear |
| `hope` | `#d4a843` | Hope (same as gold on purpose) |
| `emerald` | `#2f9e6e` | Success or positive state; used sparingly |
| `band` / `band-note` | `#3a3270` / `#cfcae6` | Damage threshold bands and their note text |
| `pip-empty` | `#6c6888` | Border of an unmarked pip |

Tints are made with opacity on the token, not new colors: `bg-gold/10`
(resting accent fill), `bg-gold/14` (cost action), `bg-gold/15` (open state),
`hover:bg-gold/20`–`/25`, `hover:bg-gold/5` (row hover).

### Text

| Token | Value | Use |
| --- | --- | --- |
| `bone` | `#e8e4dc` | Primary text, names, values |
| `vellum` | `#c9c5d6` | Card body text |
| `ash` | `#b9b5c6` | Quieter body text, unselected pills, state boxes |
| `mist` | `#8a8698` | Secondary labels, footers, counts' denominators |
| `haze` | `#5a5670` | Decorative marks and `disabled:` text only (2.5–2.8:1 on the dark surfaces). Never `text-haze` on text or an icon that is read or pressed: use `mist`. `lib/design-tokens.test.ts` fails on it |

### Statblock card (Taller, Mesa)

`parchment`, `parchment-line`, `iron`, `iron-soft`, `pip-hp`, `pip-stress`
belong to the cream Daggerheart statblock card. They are a deliberate light
object on the dark page; do not use them for app chrome.

### Documented raw values

- Error toast background `#3a1016` at 95% (`toast.tsx`).
- Shadows use `rgba(0,0,0,0.55)`.
- The gold inner frame line uses `rgb(212 168 67 / 0.3)` inside a `shadow-[…]`
  because a box-shadow cannot take an opacity utility.

Anything else in hex is a defect: add a token.

## Typography

Fonts are loaded in `app/layout.tsx` with `next/font/google` and exposed as
`font-display` (Cinzel), `font-body` (Crimson Text, the body default), and
`font-mono` (Geist Mono).

| Role | Font | Sizes | Style |
| --- | --- | --- | --- |
| Micro label (dense phone, view bar) | display | 8.5–9 px | bold, uppercase, tracking `0.08–0.1em` |
| Label, eyebrow, pill, tab | display | 10, 10.5, 11, 12 px | bold, uppercase, tracking `0.12–0.18em` |
| Section title | display | 11 px | bold, uppercase, tracking `0.18em`, `text-gold` |
| Dialog title | display | 13 px | bold, uppercase, tracking `0.18em`, `text-gold` |
| Card name | display | 19 px | bold, tracking `0.03em`, leading `1.15`, `text-bone`, not uppercase |
| Character or page name | display | 30 px | bold |
| Body | body | 12, 13, 14, 14.5, 15, 16, 17 px | leading `1.3–1.35` |
| Counts | mono | 10, 11, 12 px | bold; denominator in `mist` |
| Stepper glyph | mono | 15 px | |
| Big values (traits, Evasion) | mono | 19, 24, 26 px | |

Rules:

- Display text is short. Never set a sentence in Cinzel.
- Wide tracking goes with uppercase only.
- Numbers that change are mono so they do not shift the layout.
- Arbitrary sizes (`text-[14.5px]`) are normal here; stay on the scale above.

## Shape

| Thing | Radius |
| --- | --- |
| Gold frame | `rounded-[4px]` (sharp, like a page) |
| Card | `rounded-[18px]` |
| Panel, Details column | `rounded-[14px]` (`rounded-card`) |
| Bubble, toast | `rounded-xl` |
| Button, state box, tab | `rounded-[10px]` |
| Pill group / pill | `rounded-[23px]` / `rounded-full` |
| Stepper, arrow, close, info | `rounded-full` |

Borders are 1 px. Pips use 1.5 px.

## Elevation

- Flat by default. Depth comes from surface lightness and borders.
- Floating UI only: `shadow-[0_10px_30px_rgba(0,0,0,0.55)]` with
  `bg-ink/95 backdrop-blur` and a `border-gold-dim`.
- Selected phone view: `shadow-[inset_0_2px_0_var(--color-gold)]`.

## Motion

- `animate-fade-in` (0.35 s, 8 px rise) for things that appear: bubbles,
  toasts.
- `transition-colors` on controls. No transforms on hover.
- Carousel: `scroll-smooth motion-reduce:scroll-auto`.

## Layout constants

- `--spacing-site-nav`: height of the sticky navigation (3.5 rem + 1 px, plus
  `env(safe-area-inset-top)`: the status bar an installed app draws over the
  page). Read the token; never write the height.
- Variants: `sheet-fixed:` (window at least 620 px tall) and `sheet-wide:`
  (at least 901 px wide and 620 px tall). See `layout-patterns.md`.
- Safe-area utilities: `pb-safe`, `mb-safe`.
- Global defaults in `globals.css`: thin themed scrollbars, gold `::selection`,
  a gold `:focus-visible` fallback, pointer cursor on every enabled control.

# Character Sheet layout prototype — specification

This document describes, element by element, the Character Sheet layout prototype
kept in `artifact/`. It is written from the prototype's source, so every value
below (sizes, colors, strings, behavior) is what the source declares.

| | |
| --- | --- |
| Prototype | `artifact/Main.dc.html` (878 lines) and `artifact/canvas.json` |
| Published at | https://claude.ai/artifact/HRDRCUMCnN7DPWVtgfrqwu (private to the owner) |
| Published version | 13, version id `1795238975-1cc9`, label "Distribución v8 · filtros de bóveda" |
| Copy taken | 2026-11-21, byte-identical to the published version |
| Character | Ushi, record `01a1f232-d039-71dd-a409-1e057c8ffde9`, Level 10 |
| Target viewport | Desktop, designed at 1440 × 900 |
| Status | Design prototype. Nothing in the application code has changed. |

## 1. Purpose and scope

The prototype is a layout proposal for the player Character Sheet
(`/personaje/[characterId]`). It was iterated with the owner to settle where
each block of the Sheet lives and how it looks, before touching
`components/player-character-sheet/`.

The owner's requirements, in the order they were given:

1. Nothing may leave the screen: the page never scrolls vertically.
2. Hit Points, Stress, Hope, and Armor Slots appear once. The Sheet's old
   sticky counter bar and the duplicated "Defensas" and "Daño y salud" panels
   are merged into a single module on the left.
3. That left module also holds the name, the class line, the level, "Editar
   personaje", and "Descanso".
4. Everything in Daggerheart is a card, so Domain Cards, features, equipment,
   inventory, and the Vault are shown as cards in a horizontal carousel.

What the prototype is not:

- It is not wired to the application. All data is hardcoded for one character.
- It does not design the phone layout. Below 900 px it only falls back to a
  stacked, scrolling page (section 12).
- Layout figures in this document are derived from the declared CSS, not
  measured in a browser.

## 2. Files and how to view them

```
content/character-sheet-layout-prototype/
├── SPEC.md                 this document
├── standalone.html         open this one in a browser; generated, do not edit
├── build-standalone.mjs    regenerates standalone.html from the artifact
└── artifact/
    ├── Main.dc.html        the prototype: markup, styles, and logic
    ├── canvas.json         canvas index (one artboard)
    └── dagacorazon-character-sheet-revamp.png   screenshot of the published canvas
```

`Main.dc.html` is a Design Component page for the claude.ai Design canvas. Its
first script, `./support.js`, is the canvas runtime and is not in this
repository, so opening that file directly in a browser renders nothing useful.

To see the prototype locally, open `standalone.html`. It holds the same
template and the same logic, copied verbatim, with a small stand-in for the
canvas runtime (holes, `sc-for`, `sc-if`, events, and a re-rendering
`setState`). It needs a network connection only for the Google Fonts. After
the artifact changes, replace `artifact/Main.dc.html` and regenerate:

```bash
node content/character-sheet-layout-prototype/build-standalone.mjs
```

The standalone page was checked in a browser at 1440 × 900: it matches the
screenshot of the published canvas, the page does not scroll, and the
trackers, card cost actions, carousel arrows, tabs, Vault filters, and gold
counters work.

Format notes needed to read the source:

- The template is the content of `<x-dc>`. `{{ name }}` is a lookup into the
  object returned by `renderVals()`; it is never an expression.
- `<sc-for list="{{ xs }}" as="x">` repeats its children. `<sc-if value="{{ flag }}">`
  renders its children when the value is truthy.
- The logic is `class Component extends DCLogic` in the
  `<script type="text/x-dc">` block: React-style `state` and `setState`, with
  `renderVals()` in place of `render()`.
- Styles are inline on each element. The `<helmet><style>` block only holds
  resets, focus styles, and the responsive overrides.

`canvas.json` declares one artboard, `Main.dc.html`, at 1440 × 900, with
`"expand": "fill"` (it fills the window when focused), `"is_interactive": true`,
and a focused launch view. The artboard `title` still reads
"Hoja · distribución v1"; the canvas title is "Hoja de personaje — Ushi".

One tweak is declared in `data-props`: `rail`, a range from 320 to 440 px in
steps of 4, default 364, in the section "Distribución". It sets the width of the
left column.

## 3. Data sources

| Data | Source |
| --- | --- |
| Character record (level, traits, marks, cards, equipment, experiences, gold, narrative) | The owner's saved character, key `dagacorazon.characters` in the browser's `localStorage` for `localhost:3000` |
| Resolved values (Evasion 8, Armor Score 5, thresholds 17 / 25, maximums, attack and damage profiles, Proficiency 6) | The running Sheet in Spanish, rendered with that record |
| Domain Card domain, type, level, Recall Cost, actions | `resources/cards/definitions/domain-{valor,splendor,sage}.json` |
| Card and feature rules text | `resources/cards/content/en/`. Only English content exists, so card text is English, as on the current Sheet |
| Weapon, armor, and consumable names and stats in Spanish | `resources/equipment/equipment-srd-es-*.json` |
| Trait verbs, labels, narrative questions | The running Sheet in Spanish |

Starting supplies ("Antorcha", "15 metros de cuerda (50 pies)", "Suministros
básicos") and the class item ("Un símbolo de tu dios") have a name only; no
description was available, so their cards have no body text.

## 4. Design tokens

### 4.1 Colors

Colors that already exist as theme tokens in `app/globals.css`:

| Hex | Theme token | Used for |
| --- | --- | --- |
| `#0a0a13` | `abyss` | Page background, header, ring around frame corner diamonds |
| `#11111f` | `ink` | Background of the four framed modules; text on gold surfaces |
| `#171728` | `card` | Trait tiles, attack buttons, gold rows, Details columns |
| `#0e0e1b` | `field` | Stat tiles, weapon cells, Experiences box, pill groups, level badge, gold sub-module |
| `#2a2a45` | `edge` | Default 1 px borders; scrollbar thumb |
| `#1e1e35` | `edge-soft` | Hairlines between rows; header bottom border |
| `#d4a843` | `gold` | Primary accent: titles, links, selected pills, Hope pips, dice button |
| `#f0d060` | `gold-bright` | Focus outline, link hover, selected tab text, card action text |
| `#8a7230` | `gold-dim` | Frame borders, stepper borders, gradient lines, card borders |
| `#e05060` | `blood-bright` | Marked Hit Point pips |
| `#7b68c8` | `fear` | Marked Stress pips |
| `#e8e4dc` | `bone` | Primary text; threshold number plates |
| `#8a8698` | `mist` | Secondary text |

Colors the prototype adds, with no theme token today:

| Hex | Used for |
| --- | --- |
| `#b9b5c6` | Tertiary text (class line, unselected pill text, state readouts); marked Armor Slot pips |
| `#c9c5d6` | Card body text |
| `#cfcae6` | "Marca n PV" text on threshold segments |
| `#3a3270` | Background of the three threshold segments |
| `#6c6888` | Border of an unmarked pip |
| `#1a1830` | Card background in the carousel |
| `#3d3423` | Fill of the gold illustrations |

Translucent golds: `rgba(212, 168, 67, 0.3)` (inner frame line),
`rgba(212, 168, 67, 0.14)` (cost action background),
`rgba(212, 168, 67, 0.1)` (selected tab and "Descanso" background). The dice
button shadow is `0 6px 18px rgba(0, 0, 0, 0.5)`.

### 4.2 Typography

Loaded from Google Fonts: Cinzel 500 and 700; Crimson Text 400, 600, and 400
italic; Geist Mono 500 and 700. These are the application's three families.

| Family | Role | Sizes used |
| --- | --- | --- |
| Cinzel, serif | Titles, labels, buttons. Always bold (700), uppercase with letter-spacing except the character name and card names | 10, 10.5, 11, 12, 13, 19, 30 px |
| Crimson Text, Georgia, serif | Body and values. Root font | 12, 13, 14, 14.5, 15, 16, 17 px |
| Geist Mono, monospace | Numbers, counters, stepper glyphs | 10, 11, 12, 15, 19, 24, 26 px |

Letter-spacing on Cinzel labels ranges from 0.08em to 0.22em; each element's
value is in the source. The smallest text is 10 px.

### 4.3 Shared primitives

These patterns repeat across the prototype. Each is copied inline where used.

**Gold frame.** Used by the State module, the Traits module, the Action module,
and the Cards area.
- `border: 1px solid #8a7230`, `border-radius: 4px`, `background: #11111f`.
- Inner second line: `box-shadow: inset 0 0 0 4px #11111f, inset 0 0 0 5px rgba(212, 168, 67, 0.3)`,
  a 1 px gold line 4 px inside the border.
- Four corner diamonds: 9 × 9 px squares rotated 45°, `background: #d4a843`,
  ringed by `box-shadow: 0 0 0 3px #0a0a13`, positioned at `-5px` from each
  corner so each one is centered on the corner point. They are `aria-hidden`.

**Section title with lines.** A Cinzel 11 px, 0.18em, gold title centered
between two 1 px lines that fade from `#8a7230` to transparent away from the
title. Used by "Competencia", "Oro", and the four Details titles. The vitals use
a variant (section 6.3).

**Pip.** A square rotated 45° with a 1.5 px border. Marked: border and
background in the resource's tone. Unmarked: transparent with border `#6c6888`.
11 px in the vitals, 12 px in "Competencia".

**Stepper button.** The − and + controls. 30 × 30 px circle,
`border: 1px solid #8a7230`, transparent background, Geist Mono 15 px glyph in
`#d4a843`. Disabled buttons drop to 35% opacity with a `not-allowed` cursor.
Used by the vitals, the gold counters, and the Second Wind use tracker.

**Pill group.** A segmented control: container `padding: 3px`,
`border: 1px solid #2a2a45`, `border-radius: 999px`, `background: #0e0e1b`;
buttons without border, fully rounded. Selected: `background: #d4a843`, text
`#11111f`. Unselected: transparent, text `#b9b5c6`. Used by the sub-category
selector and by the Vault filters.

**Focus.** `button`, `a`, and `[tabindex]` show
`outline: 2px solid #f0d060; outline-offset: -2px` on `:focus-visible`.

## 5. Page layout

```
┌──────────────────────────────────────────────────────────────────────┐
│ Header (48 px)                                                       │
├──────────────────┬───────────────────────────────────────────────────┤
│                  │ Traits module                                     │
│                  ├───────────────────────────────────────────────────┤
│  State module    │ Action module                                     │
│  (rail, 364 px)  ├───────────────────────────────────────────────────┤
│                  │ Cards area (fills the remaining height)           │
│                  │                                             [dice]│
└──────────────────┴───────────────────────────────────────────────────┘
```

- **Root** (`#sheet`, class `sheet-root`): `height: 100vh`, `min-height: 620px`,
  flex column, `overflow: hidden`, background `#0a0a13`, text `#e8e4dc`,
  `position: relative` (anchor for the dice button). This is what enforces
  "no page scroll".
- **Header**: 48 px, `padding: 0 20px`, bottom border `#1e1e35`. Left: the
  "DAGACORAZÓN" wordmark link. Center (class `sheet-nav`): "Taller", "Mesa",
  "Personajes" (current page, gold pill 32 px tall), "Comunidad". Right: "ES"
  and the "Entrar" link. A reduced stand-in for the site navigation; all links
  point to `#sheet`.
- **Body** (class `sheet-body`): fills the rest; a grid with columns
  `{rail}px minmax(0, 1fr)`.
- **Left column** (`aside`, class `sheet-rail`, labelled "Estado del
  personaje"): `padding: 14px 0 16px 14px`. Holds the State module.
- **Right column** (`main`): flex column, `gap: 12px`,
  `padding: 14px 16px 16px`. Holds the Traits module, the Action module, and
  the Cards area, in that order. The first two keep their natural height; the
  Cards area takes `flex: 1`.

The frame of the State module and the frames on the right are 16 px apart
(the rail has no right padding; `main` has 16 px of left padding).

Scrolling, by design:

| Region | Scrolls when |
| --- | --- |
| Page | Never at desktop sizes |
| State module content | Its content is taller than the window allows |
| Carousel track | Horizontally, always |
| Card body text | The text is taller than the card allows |
| Gold sub-module | Its three rows do not fit |
| Details columns | A column's content does not fit |

## 6. State module (left)

A gold frame filling the left column's height. Inside, one scroll container
(`overflow-y: auto`, `padding: 16px 14px 14px`, flex column, `gap: 10px`). At
the default rail width the content is 320 px wide. Blocks in order:

### 6.1 Identity

- Left: eyebrow "Hoja de personaje" (Cinzel 10 px, gold); name "Ushi"
  (`h1`, Cinzel 30 px bold, 0.04em); class line "Seraph · Winged Sentinel —
  Foundation · Infernal Elf · Seaborne" (Crimson 14 px, `#b9b5c6`).
- Right: level badge, 68 × 76 px, `border: 1px solid #d4a843`,
  `border-radius: 14px`, background `#0e0e1b`: "10" (Geist Mono 26 px bold),
  "Nivel" (Cinzel 10 px gold), "Tier 4" (Geist Mono 10 px, mist).
- Below, two equal controls, 44 px tall, `gap: 8px`:
  - "Editar personaje": a link with a pencil icon; border `#2a2a45`, background
    `#171728`.
  - "Descanso": a button with a moon icon; border `#d4a843`, background
    `rgba(212, 168, 67, 0.1)`, text `#f0d060`.

  Both are inert in the prototype.

### 6.2 Competencia (Proficiency)

Section title with lines, then six 12 px pips with `gap: 11px`. Five are marked
in gold and one is unmarked. The section's accessible name is
"Competencia: 5 de 6". It has no controls.

The owner asked for 5 of 6 to show the marked and unmarked states. Ushi's real
Proficiency is 6.

### 6.3 Hope, then the gold line

Hope uses the vital row described below, placed directly under Competencia.
After it comes a 1 px line that fades from transparent to `#d4a843` and back,
separating Competencia and Hope from the damage block.

**Vital row.** Shared by Hope, Hit Points, Stress, and Armor Slots:

```
(−)   ───── LABEL  n/total ─────   (+)
          ◆ ◆ ◇ ◇ ◇ ◇
```

- A flex row, `gap: 8px`, vertically centered: stepper, center column, stepper.
- Center column, `gap: 6px`:
  - Title line: fading line, label (Cinzel 10.5 px, 0.12em, gold), count
    (Geist Mono 12 px bold; marked value in bone, "/total" in mist), fading
    line. The lines take the leftover width and vanish for long labels.
  - Pip line: 11 px pips, `gap: 8px`, centered, wrapping if needed,
    `min-height: 18px`. The pips are decorative (`aria-hidden`); the steppers
    are the controls.

| Resource | Label | Maximum | Start | Marked tone | − label | + label |
| --- | --- | --- | --- | --- | --- | --- |
| Hope | "Esperanza" | 6 | 2 | `#d4a843` | "Gastar Esperanza" | "Ganar Esperanza" |
| Hit Points | "Puntos de vida" | 11 | 0 | `#e05060` | "Limpiar Punto de Vida" | "Marcar Punto de Vida" |
| Stress | "Estrés" | 8 | 0 | `#7b68c8` | "Limpiar Estrés" | "Marcar Estrés" |
| Armor Slots | "Espacios de armadura" | 5 | 0 | `#b9b5c6` | "Limpiar Espacio de Armadura" | "Marcar Espacio de Armadura" |

The − stepper is disabled at 0 and the + stepper at the maximum.

### 6.4 Damage thresholds

A row 48 px tall, `gap: 4px`, labelled "Umbrales de daño". Five parts:

| Part | Content | Style |
| --- | --- | --- |
| Segment | "Menor" / "Marca 1 PV" | Background `#3a3270`, radius `8px 4px 4px 8px` |
| Plate | "17" | 46 px wide, `border: 2px solid #d4a843`, radius 8, background `#e8e4dc`, Geist Mono 19 px bold in `#11111f` |
| Segment | "Mayor" / "Marca 2 PV" | Background `#3a3270`, radius 4 |
| Plate | "25" | As above |
| Segment | "Severo" / "Marca 3 PV" | Background `#3a3270`, radius `4px 8px 8px 4px` |

Segment title: Cinzel 10 px, bone. Segment note: Crimson 12 px, `#cfcae6`.
The row is informative; it has no controls.

### 6.5 Hit Points, Stress, Armor Slots

Three vital rows in that order, `gap: 12px` (section "Recursos").

### 6.6 Experiences

A box with `border: 1px solid #2a2a45`, `border-radius: 12px`, background
`#0e0e1b`, `padding: 8px 10px`. Title "Experiencias" (Cinzel 11 px, bone), then
one row per Experience, at least 28 px tall, with a top hairline `#1e1e35`:
name (Crimson 15 px) on the left and the modifier in a pill (Geist Mono 12 px
bold gold, border `#8a7230`, radius 6) on the right.

| Experience | Modifier |
| --- | --- |
| I hate lies | +2 |
| I shall free you | +2 |
| Divine Strenght | +2 |
| Swashbuckler | +2 |
| I see evil | +2 |

Names are the owner's text, kept verbatim. Read-only.

### 6.7 Save status

"Guardado localmente" (Crimson 12 px, mist), pushed to the bottom of the module
with `margin: auto 0 0`.

## 7. Traits module (top right)

A gold frame with `padding: 11px` holding a six-column grid
(`repeat(6, minmax(0, 1fr))`, `gap: 8px`, class `sheet-traits`). Each trait is
a `button`, at least 62 px tall, `padding: 8px 12px`, border `#2a2a45`,
radius 12, background `#171728`: the value on the left (Geist Mono 24 px bold)
and, to its right, the label (Cinzel 10 px gold) over the verbs (Crimson 12 px,
mist).

| Label | Value | Verbs | Accessible name |
| --- | --- | --- | --- |
| Agilidad | +0 | Correr · Saltar · Maniobrar | "Tirar Agilidad +0" |
| Fuerza | +5 | Levantar · Destrozar · Forcejear | "Tirar Fuerza +5" |
| Fineza | +0 | Controlar · Ocultarse · Manipular | "Tirar Fineza +0" |
| Instinto | +4 | Percibir · Sentir · Orientarse | "Tirar Instinto +4" |
| Presencia | -1 | Encantar · Actuar · Engañar | "Tirar Presencia -1" |
| Conocimiento | +1 | Recordar · Analizar · Comprender | "Tirar Conocimiento +1" |

The buttons stand for the Sheet's shared Trait Roll controls. They are inert in
the prototype.

## 8. Action module (below the traits)

A gold frame with `padding: 11px`, laid out as a wrapping flex row with
`gap: 8px`. Its accessible name is "Módulo de acción: defensas y armas
activas". Left to right:

**Two stat tiles**, 112 px wide, `padding: 8px`, border `#2a2a45`, radius 10,
background `#0e0e1b`, content centered:

| Number (Geist Mono 26 px) | Label (Cinzel 10 px gold) | Note (Crimson 12 px mist) |
| --- | --- | --- |
| 8 | Evasión | Valor base 9 · −1 |
| 5 | Armadura | Valor base 4 · +1 |

**Two weapon cells**, `flex: 1 1 240px`, `padding: 8px 10px`, same border,
radius, and background as the tiles:

- Top line (wraps when narrow): the slot (Cinzel 10 px gold) over the name
  (Crimson 17 px semibold), and two buttons:
  - Attack: 76 px wide, at least 44 px tall; modifier (Geist Mono 15 px bold)
    over the trait (Cinzel 10 px mist).
  - Damage: at least 92 px wide, same height; dice (Geist Mono 15 px bold) over
    the damage type (Cinzel 10 px mist).
- Bottom line (wraps): the profile line (Crimson 13 px mist) and, when the
  weapon has one, its feature (Crimson 13 px, `#b9b5c6`, with a 2 px
  `#8a7230` left rule).

| Slot | Name | Attack | Damage | Profile line | Feature |
| --- | --- | --- | --- | --- | --- |
| Principal | Hacha sagrada | +6 Fuerza | 6d8+1+1 Mágico | Fuerza · Cuerpo a cuerpo · d8+1 · Mágico | none |
| Secundaria | Escudo redondo | +6 Fuerza | 6d4+1 Físico | Fuerza · Cuerpo a cuerpo · d4 · Físico | Protector: +1 a la Puntuación de Armadura |

Accessible names: "Tirar ataque de Hacha sagrada, +6 Fuerza", "Tirar daño de
Hacha sagrada, 6d8+1+1 mágico", "Tirar ataque de Escudo redondo, +6 Fuerza",
"Tirar daño de Escudo redondo, 6d4+1 físico". The buttons are inert.

Proficiency is not shown here. It lives in the State module (section 6.2).

## 9. Cards area (rest of the right column)

A gold frame that takes all remaining height: flex column, `gap: 10px`,
`padding: 12px`. Its accessible name is "Cartas del personaje".

### 9.1 Tabs

A `tablist` labelled "Secciones de la hoja", wrapping, `gap: 6px`. Four
`role="tab"` buttons, at least 44 px tall, `padding: 0 16px`, radius 10,
Cinzel 12 px, 0.12em:

| Key | Label | View |
| --- | --- | --- |
| `cards` | Dominio & Características | Carousel (9.4, 9.5) |
| `inventory` | Inventario | Carousel plus gold (9.6) |
| `details` | Detalles | Three columns (9.8) |
| `vault` | Bóveda | Carousel plus filters (9.7) |

Selected: border `#d4a843`, background `rgba(212, 168, 67, 0.1)`, text
`#f0d060`. Unselected: border `#2a2a45`, transparent, text `#8a8698`. The
initial tab is `cards`.

### 9.2 Carousel panel

Three of the four tabs share one panel (`role="tabpanel"`, labelled
"Dominio y características", "Inventario", or "Bóveda"). It has two rows.

**Control row** (wraps, space-between):

- Left: the pill group for the sub-category (Dominio & Características and
  Inventario), or the two filter groups (Bóveda).
  - Sub-category buttons are at least 40 px tall, `padding: 0 18px`, Cinzel
    11 px, 0.12em, followed by their count in Geist Mono 11 px.
- Right: the link "Gestionar Equipamiento y Bóveda" (Crimson 14 px; shown only
  in the Dominio view), then two round 44 px buttons, "Carta anterior" and
  "Carta siguiente", with border `#8a7230` and gold chevrons.

| Tab | Sub-categories (count) | Initial |
| --- | --- | --- |
| Dominio & Características | "Dominio" (5), "Características" (8) | Dominio |
| Inventario | "Equipado" (3), "Inventario" (5) | Equipado |
| Bóveda | none; the filters take their place | all cards |

The counts are hardcoded numbers, not computed from the lists.

**Content row** (`gap: 12px`): the track, and to its right the gold sub-module
when the tab is Inventario.

**Track** (`#domain-track`, class `sheet-track`): a horizontal flex row with
`gap: 14px`, `overflow-x: auto`, `overflow-y: hidden`,
`scroll-snap-type: x mandatory`, `padding: 2px 2px 8px`. It is focusable
(`tabIndex="0"`), so the arrow keys scroll it, and it is labelled by view:
"Cartas de dominio activas", "Características siempre activas", "Objetos
equipados", "Objetos del inventario", or "Cartas de dominio en la Bóveda".

Moving through the carousel:

- The two arrow buttons scroll by one card: the first card's width plus the
  14 px gap, with smooth behavior.
- Horizontal scrolling, a trackpad swipe, or the keyboard when the track has
  focus.
- Cards snap to their left edge (`scroll-snap-align: start`).
- Changing tab, sub-category, or a Vault filter resets the track to its start.

### 9.3 Card anatomy

Every item in every carousel uses one card template (`article`, labelled with
the card name):

- Size: `flex: 0 0 clamp(264px, 30%, 340px)`; it is 30% of the track's width,
  never under 264 px or over 340 px, and as tall as the track.
- Box: `border: 1px solid #8a7230`, `border-radius: 18px`,
  background `#1a1830`, `overflow: hidden`, flex column.

Top to bottom:

1. **Watermark**, behind the content: an outline drawing centered in the card,
   68% of its width, stroke `#e8e4dc`, 7% opacity.

   | Card kind | Drawing |
   | --- | --- |
   | Valor domain | Shield with a cross |
   | Splendor domain | Sun with eight rays |
   | Sage domain | Leaf |
   | Features and inventory items | Two nested diamonds |

   These are original, simple drawings. They are not the official domain
   symbols.
2. **Header**, centered, `padding: 14px 16px 0`: eyebrow (Cinzel 11 px gold,
   0.14em) and name (`h3`, Cinzel 19 px bold, 0.03em).
3. **Divider**: a 1 px line fading from transparent to `#d4a843` and back,
   `margin: 12px 18px 0`.
4. **Body**, `flex: 1`, scrolls vertically, `padding: 12px 16px`: the text in
   Crimson 14.5 px, line-height 1.35, `#c9c5d6`, with `white-space: pre-line`
   so line breaks in the data are kept.
5. **Controls**, only when the card has any, wrapping row, `gap: 6px`,
   `padding: 0 16px 10px`:
   - Action buttons: `flex: 1 1 120px`, so two fit per row; at least 44 px
     tall, radius 10, Crimson 14 px, text `#f0d060`. Long labels wrap to two
     lines. A cost action has border `#d4a843` and background
     `rgba(212, 168, 67, 0.14)`; any other action has border `#8a7230` and a
     transparent background.
   - State readouts: full-width boxes, border `#2a2a45`, radius 10, background
     `#0e0e1b`, Crimson 14 px, `#b9b5c6`.
   - Use tracker (Second Wind only): a full-width box with the label on the
     left and the − and + steppers on the right.
6. **Footer**: `padding: 7px 12px`, top border `#2a2a45`, centered, Crimson
   13 px, mist. Its text ends with the card's position, "n/total".

### 9.4 Dominio view — the five Loadout cards

Eyebrow: domain and type. Footer: "Nivel {level} · Recuperación {recall cost} · n/5".

| # | Card | Eyebrow | Level | Recall | Controls |
| --- | --- | --- | --- | --- | --- |
| 1 | Bare Bones | Valor · Ability | 1 | 0 | none |
| 2 | I Am Your Shield | Valor · Ability | 1 | 1 | "Mark Stress · 1 Estrés" |
| 3 | Healing Hands | Splendor · Spell | 2 | 1 | "Spellcast Roll ›", "Mark Stress · 1 Estrés" |
| 4 | Bolt Beacon | Splendor · Spell | 1 | 1 | "Spellcast Roll ›", "Spend Hope · 1 Esperanza", "Damage Roll ›" |
| 5 | Second Wind | Splendor · Ability | 3 | 2 | "Second Wind ›", use tracker "Second Wind: n/1 usado" |

Behavior:

- "Mark Stress · 1 Estrés" marks one Stress in the State module. It is disabled
  at 8 Stress, with the tooltip "Estrés al máximo".
- "Spend Hope · 1 Esperanza" spends one Hope. It is disabled at 0 Hope, with
  the tooltip "Sin Esperanza disponible".
- "Second Wind ›" marks the use (0 → 1). It is then disabled, with the tooltip
  "Uso gastado hasta el próximo descanso". The tracker's − restores the use and
  its + marks it; their accessible names are "Restaurar uso de Second Wind" and
  "Marcar uso de Second Wind".
- "Spellcast Roll ›" and "Damage Roll ›" are inert.

### 9.5 Características view — the eight always-active features

Eyebrow: the feature's source. Footer: "Siempre activa · n/8".

| # | Card | Eyebrow | Action buttons | State readouts |
| --- | --- | --- | --- | --- |
| 1 | Seraph | Class | "Life Support · 3 Esperanza" | "Prayer Dice: 0" |
| 2 | Winged Sentinel — Foundation | Subclass | "Take Flight", "Carry Ally · 1 Estrés", "Wing Strike · 1 Esperanza" | "Flying: Inactiva" |
| 3 | Infernal Elf | Ancestry | "Use Fearless · 2 Estrés" | "Trance: Inactiva" |
| 4 | Seaborne | Community | none | "Know the Tide tokens: 0 / 10" |
| 5 | Druid | Class | "Adoptar forma ›" | "Forma animal: Sin forma" |
| 6 | Warden of the Elements — Foundation | Subclass | "Channel Fire · 1 Estrés", "Channel Earth · 1 Estrés", "Channel Water · 1 Estrés", "Channel Air · 1 Estrés" | "Channeling: none" |
| 7 | Warden of the Elements — Specialization | Subclass | "Assume Aura" | "Elemental Aura: 0/1 usado" |
| 8 | Demigod | Herencia · Transformación | none | none |

Behavior:

- An action whose label ends in "· {n} Estrés" marks n Stress. It is disabled
  when fewer than n Stress slots remain, with the tooltip "No quedan espacios
  de Estrés suficientes".
- An action whose label ends in "· {n} Esperanza" spends n Hope. It is disabled
  when Hope is below n, with the tooltip "No tienes Esperanza suficiente".
- Every other action ("Take Flight", "Adoptar forma ›", "Assume Aura") is
  inert.
- State readouts are static text. Toggling flight, the trance, channeling,
  tokens, Prayer Dice, and the aura use is not prototyped.

The Druid, Warden Foundation, and Warden Specialization texts are longer than
the card, so their body scrolls.

### 9.6 Inventario tab

**Equipado** (3 cards). Footer: "{slot} · n/3". Each has two inert buttons,
"Desequipar" and "Ver detalle".

| # | Card | Eyebrow | Body | Footer slot |
| --- | --- | --- | --- | --- |
| 1 | Hacha sagrada | Arma mágica · Tier 1 | Atributo: Fuerza / Rango: Cuerpo a cuerpo / Daño: d8+1 mágico / Carga: Una mano | Arma principal |
| 2 | Escudo redondo | Arma secundaria · Tier 1 | Atributo: Fuerza / Rango: Cuerpo a cuerpo / Daño: d4 físico / Carga: Una mano, then "Protector: +1 a la Puntuación de Armadura" | Arma secundaria |
| 3 | Cota de malla | Armadura · Tier 1 | Umbrales base: 7 / 15 / Puntuación base: 4, then "Pesado: -1 a Evasión" | Armadura |

**Inventario** (5 cards). Footer: "Inventario · n/5".

| # | Card | Eyebrow | Body | Button (inert) |
| --- | --- | --- | --- | --- |
| 1 | Antorcha | Suministro | empty | "Quitar suministro" |
| 2 | 15 metros de cuerda (50 pies) | Suministro | empty | "Quitar suministro" |
| 3 | Suministros básicos | Suministro | empty | "Quitar suministro" |
| 4 | Poción de salud menor | Consumible | Limpia 1d4 PV. | "Ver detalle" |
| 5 | Un símbolo de tu dios | Objeto de clase | empty | none |

**Gold sub-module** ("Oro"), shown to the right of the track on this tab only,
for both sub-categories. 150 px wide, `padding: 8px`,
`border: 1px solid #8a7230`, `border-radius: 14px`, background `#0e0e1b`, flex
column, `gap: 8px`. The section title with lines, then three rows stacked
vertically that share the remaining height:

| Row | Illustration (34 px, gold stroke, fill `#3d3423`) | Start | − label | + label |
| --- | --- | --- | --- | --- |
| "Puñados" | Two stacks of coins | 1 | "Quitar un puñado" | "Añadir un puñado" |
| "Bolsas" | A tied pouch with a diamond on it | 0 | "Quitar una bolsa" | "Añadir una bolsa" |
| "Cofres" | A chest with two bands and a lock | 0 | "Quitar un cofre" | "Añadir un cofre" |

Each row is a box (`border: 1px solid #2a2a45`, radius 12, background
`#171728`, `padding: 8px`) with the illustration over the label (Cinzel 11 px
gold), then a counter line: − stepper, value (Geist Mono 24 px bold), + stepper.
The counters work. − is disabled at 0. There is no maximum and no conversion
between handfuls, bags, and chests.

### 9.7 Bóveda tab

The eight Vault cards, in the character's order. Eyebrow: domain and type.
Footer: "Bóveda · Nivel {level} · Recuperación {recall cost} · n/{shown}".
Vault cards have no controls: they are inactive while in the Vault.

| Card | Domain | Type | Level | Recall |
| --- | --- | --- | --- | --- |
| Life Ward | Splendor | Spell | 4 | 1 |
| Smite | Splendor | Spell | 5 | 2 |
| Restoration | Splendor | Spell | 6 | 2 |
| Shape Material | Splendor | Spell | 5 | 1 |
| Conjure Swarm | Sage | Spell | 2 | 1 |
| Stunning Sunlight | Splendor | Spell | 8 | 2 |
| Overwhelming Aura | Splendor | Spell | 9 | 2 |
| Unyielding Armor | Valor | Ability | 10 | 1 |

**Filters.** Two groups in the control row, each a gold Cinzel 11 px label
followed by a pill group. Filter buttons are at least 36 × 36 px,
`padding: 0 11px`, Cinzel 11 px, 0.08em.

| Group | Accessible name | Options |
| --- | --- | --- |
| "Dominio" | "Filtrar por dominio" | "Todos", "Splendor", "Sage", "Valor" |
| "Nivel" | "Filtrar por nivel" | "Todos", "2", "4", "5", "6", "8", "9", "10" |

- The options are built from the Vault's own cards: the domains in order of
  first appearance, and the distinct levels in ascending order.
- One option per group is selected; "Todos" is the initial choice in both.
- The two filters combine: a card is shown when it matches both.
- The footer position is recounted over the filtered list ("1/2").
- When no card matches, the track shows "Ninguna carta de la Bóveda coincide
  con estos filtros." (Crimson 16 px, mist, centered).
- Filter choices persist while moving between tabs.

The "Gestionar Equipamiento y Bóveda" link is not shown on this tab.

### 9.8 Detalles tab

Not a carousel. A flex column with `gap: 10px`:

**Edit row**, above the three columns, aligned right: the link "Editar detalles
en el Creador" with a pencil icon. At least 44 px tall, `padding: 0 16px`,
`border: 1px solid #8a7230`, radius 10, Cinzel 11 px, 0.1em, gold text. Inert.

**Three columns**: a grid with `repeat(auto-fit, minmax(250px, 1fr))`, one row
of `minmax(0, 1fr)`, `gap: 12px`. Each column is a box (`padding: 14px`,
border `#2a2a45`, radius 14, background `#171728`) that scrolls on its own.
There is no name or portrait block.

*Column 1 — "Identidad" and "Descripción".* Each is a section title with lines
followed by label and value rows: label 96 px wide (Cinzel 10 px, 0.12em,
mist), value (Crimson 15 px, bone), `padding: 6px 0`, bottom hairline
`#1e1e35`.

| Identidad | Value |
| --- | --- |
| Herencia | Infernal Elf · Seaborne |
| Clase y subclase | Seraph · Winged Sentinel — Foundation |
| Pronombres | Ella |
| Dominios | Esplendor · Valor · Sabio |

| Descripción | Value |
| --- | --- |
| Ropa | Blanca, un vestido y de estilo paladin. Mallas negras y botas de combate. |
| Ojos | Onyx |
| Cuerpo | Pequeño con extremidades equivalentes |
| Color | Verde claro con cabello blanco |
| Actitud | Una persona con aparente desinterés |

*Column 2 — "Trasfondo".* *Column 3 — "Conexiones".* Each is a section title
with lines followed by question and answer items. An item is a 7 px gold
diamond, then the question (Crimson 14 px italic, mist) over the answer
(Crimson 16 px, bone), with `padding-bottom: 10px` and a bottom hairline.

| Trasfondo — question | Answer |
| --- | --- |
| ¿A qué dios consagraste tu vida? ¿Qué hazaña increíble realizó por ti en un momento desesperado? | A todos los dioses del mundo. Fui protegida de un cataclismo por poder divino. |
| ¿Cómo cambió tu apariencia después de prestar juramento? | Mi cabello de volvió blanco. |
| ¿De qué manera extraña o singular te comunicas con tu dios? | Meditando. |
| Escritura libre | - |

| Conexiones — question | Answer |
| --- | --- |
| ¿Qué promesa me hiciste aceptar para el caso de que mueras en el campo de batalla? | - |
| ¿Por qué me haces tantas preguntas sobre mi dios? | - |
| Me dijiste que protegiera a un miembro de nuestro grupo por encima de todos, incluso de ti. ¿Quién es y por qué? | - |
| Escritura libre | - |

Answers are the owner's text, kept verbatim.

## 10. Floating dice button

A 48 × 48 px button labelled "Tirar dados", `position: absolute` at
`right: 28px; bottom: 28px` of the root, `z-index: 5`, radius 14, background
`#d4a843`, a die icon in `#11111f`, and a drop shadow. It floats over the
bottom right corner of the Cards area. Inert in the prototype.

## 11. State and behavior

### 11.1 State

All state is local to the component and is lost on reload.

| Field | Initial | Meaning | Bounds |
| --- | --- | --- | --- |
| `hp` | 0 | Marked Hit Points | 0 to 11 |
| `stress` | 0 | Marked Stress | 0 to 8 |
| `hope` | 2 | Hope held | 0 to 6 |
| `armor` | 0 | Marked Armor Slots | 0 to 5 |
| `secondWind` | 0 | Second Wind use | 0 or 1 |
| `handfuls` | 1 | Gold handfuls | 0 and up |
| `bags` | 0 | Gold bags | 0 and up |
| `chests` | 0 | Gold chests | 0 and up |
| `tab` | `"cards"` | Active tab | `cards`, `inventory`, `details`, `vault` |
| `sub` | `"domain"` | Sub-category of Dominio & Características | `domain`, `features` |
| `invSub` | `"equipped"` | Sub-category of Inventario | `equipped`, `inventory` |
| `vaultDomain` | `"all"` | Vault domain filter | `all` or a domain name |
| `vaultLevel` | 0 | Vault level filter | 0 (all) or a level |

`sub`, `invSub`, and the Vault filters are independent, so each tab remembers
its own selection.

### 11.2 What works and what is inert

Working controls:

- The eight vital steppers, bounded as in the table above.
- The six gold steppers.
- Cost actions on cards: they change `stress` or `hope`, and are disabled with
  a named reason when the resource does not allow them.
- "Second Wind ›" and its use tracker.
- Tabs, sub-category pills, Vault filters, carousel arrows.

Inert controls (drawn, no behavior): "Editar personaje", "Descanso", the six
trait buttons, the four attack and damage buttons, "Gestionar Equipamiento y
Bóveda", "Spellcast Roll ›", "Damage Roll ›", "Take Flight", "Adoptar forma ›",
"Assume Aura", "Desequipar", "Ver detalle", "Quitar suministro", "Editar
detalles en el Creador", the dice button, and every header link.

### 11.3 Rules the prototype follows

These match the Character Card Automation Boundary in `AGENTS.md`:

- No action is blocked by a roll, a trigger, or a narrative condition. The only
  reasons a control is disabled are player-owned: a Hope cost or a Stress mark
  the bounds do not allow, a spent limited use, or a counter at its limit.
- Each disabled cost action names its reason (as a `title` tooltip).
- Every mark stays correctable: each vital and the Second Wind use can be
  undone with its own stepper.
- Rolls resolve nothing. Roll buttons neither spend nor mark anything.

One inconsistency to resolve when implementing: the reason for a disabled
action is only a tooltip, which is not available on touch and is not announced
reliably. The application should show the reason in the interface.

## 12. Responsive behavior

The prototype is a desktop layout. Three width rules exist in the source:

| Condition | Effect |
| --- | --- |
| Card width | Always `clamp(264px, 30%, 340px)` of the track |
| Width ≤ 1180 px | The traits grid becomes three columns |
| Width ≤ 900 px | The root height becomes automatic and the page scrolls; the two columns stack; the header navigation is hidden; the track gets `min-height: 460px` |

Wrapping that happens without a breakpoint: the Action module's cells, a weapon
cell's name and buttons, the tab list, the carousel control row, and card
action buttons.

Estimated vertical budget at 1440 × 900, from the declared sizes, not measured:
header 48 px; right column padding 30 px; Traits module about 86 px; Action
module about 120 px; two 12 px gaps; the Cards area gets roughly 590 px, of
which the track gets about 455 px. With Equipado or Inventario the track is
162 px narrower, so cards sit at the 264 px minimum.

Below 900 px the layout is only a fallback. The phone experience is not
designed.

## 13. Accessibility

What the prototype does:

- Real elements: `button` for actions, `a` for navigation, `h1` to `h3` for
  headings, `header`, `nav`, `aside`, `main`, `section`, `article`.
- Tabs use `role="tablist"`, `role="tab"`, and `aria-selected`; the panel uses
  `role="tabpanel"` with a label.
- Pills and filters expose `aria-pressed`; groups have `role="group"` and a
  label.
- Icon-only buttons have `aria-label`; decorative pips, lines, diamonds, and
  drawings are `aria-hidden`.
- Stepper labels name the operation and the resource.
- The carousel track is keyboard focusable.
- A visible focus outline on every focusable element.

Gaps to close when implementing:

- Stepper buttons are 30 × 30 px and filter buttons 36 px, under the 44 px
  touch target the rest of the prototype uses. The owner asked for the smaller
  steppers.
- Tabs lack arrow-key navigation, roving `tabindex`, and `aria-controls`; the
  current Sheet's `SheetTabBar` already has them.
- Pips are hidden from assistive technology; the count next to the label is
  the only text alternative.
- Disabled-action reasons are tooltips only (section 11.3).
- Contrast was estimated while designing, not audited.

## 14. Differences from the current Sheet

Changes relative to `components/player-character-sheet/` as it renders today:

| Current Sheet | Prototype |
| --- | --- |
| Header with name, class line, "Editar personaje", and level badge across the top | All in the State module |
| Sticky counter bar (PV, Estrés, Esperanza, Armadura, Descanso, Evasión and thresholds line) that opens a tracker on tap | Removed; the State module shows every tracker with its controls, always visible |
| "Defensas" panel with Evasion circle, Armor shield, and Armor Slots | Evasion and Armor Score in the Action module; Armor Slots in the State module |
| "Daño y salud" panel with thresholds, Hit Points, and Stress | Thresholds and trackers in the State module |
| "Armas activas" panel with a Proficiency badge | Weapons in the Action module; Proficiency as six pips in the State module |
| Weapon feature shown as "Rasgo:" text plus an "Armadura +1" chip | Feature text only |
| "Esperanza" and "Experiencias" panels in the Play rail | Both in the State module |
| Tabs: Cartas, Inventario, Detalles (plus Jugar under 1280 px) | Tabs: Dominio & Características, Inventario, Detalles, Bóveda |
| Features as compact entries; full text in a side inspector | Every feature is a full card in a carousel; no inspector |
| "Forma animal" panel above the features | Folded into the Druid card ("Adoptar forma ›", "Forma animal: Sin forma") |
| "Modo revisión" switch | Removed at the owner's request |
| Loadout as a two-column grid of compact cards | Carousel of full cards |
| Vault as a collapsed section | Its own tab, as a carousel with domain and level filters |
| Inventory lists equipped items again, marked "Activo" | Equipped items appear only under "Equipado" |
| Gold as three inline counters | A vertical sub-module with illustrations |
| Description as sentences ("Ojos como Onyx") | Label and value rows ("Ojos" / "Onyx"); "Color" and "Actitud" values start with a capital letter |
| Details as one long column | Three columns, with the edit link above them |
| The page scrolls | The page never scrolls at desktop sizes |

## 15. Relationship to `character-sheet-revamp`

The open change `openspec/changes/character-sheet-revamp/` specifies a different
layout for the same Sheet. The prototype records later decisions by the owner
and diverges from that change's `character-sheet-layout` spec:

| `character-sheet-revamp` | Prototype |
| --- | --- |
| Vitals in a bar that stays visible on every tab | Vitals in the left State module |
| Tabs Play, Cards, Inventory, Companion, Details | Tabs Dominio & Características, Inventario, Detalles, Bóveda; no Play tab |
| Compact cards plus one inspector | Full cards; no inspector |
| Features are rows; the carousel is only for the Loadout on a phone | Loadout, features, equipment, inventory, and Vault are all carousels |
| Review mode switch in Cards | No review mode |
| Active tab reflected in the URL | Not prototyped |
| Phone-first rules (390 px scenarios) | Desktop only |
| Companion tab for Beastbound characters | Not covered; Ushi has no Companion |

The prototype agrees with the change on these points: play marks stay on the
Sheet and stay correctable; Experiences, identity, and narrative are read-only
with a link to the Builder; the rest control sits with the vitals.

Before implementing, the change's proposal, design, spec, and tasks need to be
revised to match the prototype, or the prototype needs to be reconciled with
them. The two cannot both be implemented as written.

## 16. Known limitations and open items

1. Partly render-verified. `standalone.html` was checked at 1440 × 900 on the
   Dominio and Inventario views; the Características, Bóveda, and Detalles
   views and other window sizes were not inspected visually.
2. One character. Layout has not been tried with a Ranger Companion, a
   Beastform, a first-level character, long names, or more than five
   Experiences.
3. Proficiency shows 5 of 6 on purpose; the real value is 6.
4. Sub-category counts are hardcoded.
5. Text length. Long feature texts scroll inside the card. Starting supplies
   have empty cards.
6. The dice button overlaps the bottom right of the Cards area. On the
   Inventario tab at 1440 × 900 it covers the "Cofres" + stepper.
7. Short windows. Under roughly 800 px of height the State module scrolls
   internally and the cards get shorter; under 620 px the page scrolls.
8. Card text is English. Spanish and Portuguese card content is not in the
   repository yet.
9. No rest flow, dice roller, equip or unequip, Beastform selection, or token,
   toggle, and mode state.
10. The artboard title in `canvas.json` still says "v1".
11. The `sc-for` placeholder hint for the Identidad list says 3; the list has 4
    rows. It has no effect on the rendered result.

## 17. Revision history

| Published label | What changed |
| --- | --- |
| (v1) | First layout: left module with identity, level, edit, rest, Evasion, Armor, thresholds, and the four trackers; traits, weapons, Experiences, and tabs on the right |
| Distribución v2 | Experiences moved to the left module; an Action strip under the traits with Evasion, Armor, and both weapons; tabs full width below |
| Distribución v3 · marcos | Proficiency moved to the left module as six pips; gold frames on the State, Traits, and Action modules; trackers compacted |
| Distribución v4 · carrusel de dominio | Cards area framed; tabs Dominio & Características, Inventario, Detalles, Bóveda; Dominio and Características selector; Loadout carousel in card format |
| Distribución v5 · características en carrusel | Dice button floating again; Hope under Proficiency with a gold line; features as a carousel |
| Distribución v6 · inventario y oro | Trackers restyled like Proficiency; "Modo revisión" removed; Inventario as a carousel with Equipado and Inventario; gold sub-module |
| Distribución v7 · bóveda y detalles | Narrower gold; smaller − and + buttons; Vault as a carousel; Details redesigned in three columns |
| Distribución v8 · filtros de bóveda | Name and medallion removed from Details; edit link above the columns; Vault filters by domain and level |

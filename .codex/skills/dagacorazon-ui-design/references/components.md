# Components

Paths are relative to `components/`. Read the file before using a primitive;
its doc comment is the contract. Everything under `ui/` is screen-neutral and
ready to import anywhere. A piece that still lives in a feature folder is
moved to `ui/` before a second screen uses it (see the workflow in
`SKILL.md`).

## Frames and titles — `ui/primitives.tsx`

| Primitive | What it is | Use it for |
| --- | --- | --- |
| `GoldFrame` (`goldFrameClass`, `FrameCorners`) | `ink` surface, 1 px `gold-dim` border, a second gold line 4 px inside (inset box-shadow), a 9 px gold diamond on each corner ringed with `abyss` | The few top-level modules of a screen. Not for nested boxes: a frame inside a frame is noise |
| `SectionTitle` | 11 px gold display title centered between two rules that fade outwards | Titles inside a module or panel. Takes `as` for the right heading level |
| `CollapsibleSection` (`ui/collapsible-section.tsx`) | A `details` with the same title look and a chevron | Long pages that scroll (Builder-like), not fixed shells |

Frame recipe, if a non-`div` shell needs it: `relative` + `goldFrameClass`,
then `<FrameCorners />` as the first child. The parent must not clip
(`overflow-hidden`) or the corner diamonds are cut; put the scrolling region
inside the frame.

## Trackers and steppers — `ui/primitives.tsx`

| Primitive | Contract |
| --- | --- |
| `Pip`, `PipRow` | Decorative 45° diamonds, `aria-hidden`. Tones: `gold` (Hope, Armor), `blood` (Hit Points), `fear` (Stress), `ash` (neutral). Sizes `xs` 7 px, `sm` 11 px, `md` 12 px |
| `StepperButton` | 30 px gold-ringed circle with − or +; 44 px hit area on touch through an `after:` pseudo-element. `label` names operation and resource. `disabled` only at a bound |
| `VitalRow` | − stepper, label with `marked/total` between fading rules, a pip per slot, + stepper. `dense` is the phone version. `unavailableText` replaces the count when the maximum cannot be resolved |

Any bounded mark the user owns uses this shape: count as text, pips as
decoration, both directions always available within bounds.

## Selection — `ui/primitives.tsx`, `player-character-sheet/tabs.tsx`

| Primitive | Contract |
| --- | --- |
| `PillGroup` | Segmented control in a `field` well. Selected pill is solid gold with `ink` text. `md` (40 px) for a sub-category; `sm` (36 px, 44 on touch) for filters. Optional mono `count` per option. `aria-pressed` in a labelled group |
| `SheetTabBar` | Desktop tabs: 44 px bordered buttons, selected is `border-gold bg-gold/10 text-gold-bright`. Roving `tabindex`, arrows, Home, End, `aria-controls`. Has a slot at the right for an action of the open tab |
| `SheetViewBar` | Phone bottom bar: icon over an 8.5 px label, 60 px tall, selected has a gold line on top. Same keyboard contract. Pads for the home indicator |
| `useNarrowSheet()` | `true` at 900 px and below. Use it only when the two layouts differ in structure; prefer the CSS variants for styling |

The tab key lives in the URL (`?tab=`) with stable English values and
localized labels; unknown values fall back to the first available tab.

## Cards — `character-cards/card-template.tsx`, `card-carousel.tsx`

| Primitive | Contract |
| --- | --- |
| `SheetCard` | The one card: watermark, gold eyebrow, name, gold rule, a body that scrolls inside the card (focusable, labelled), a controls region that also scrolls when long, a footer. Fixed width `clamp(264px, 30%, 340px)`; 100% of the track on phone, one card at a time with no peek of the next.|
| `CardUseMarks` (`character-cards/state-control.tsx`) | A limited use as check boxes with its refresh window in small gold caps ("Por descanso largo ☐"). One 20 px box per use, ticked = spent, 44 px hit area on a coarse pointer; each box is a `role="checkbox"` named "<use>: uso n de total". With several uses on one card the use is named before the window | Every limited use on a card. It goes in `SheetCard`'s `uses` slot: right-aligned under the title rule, always in view, never inside the scrolling controls. Above 6 uses, or with an unresolved limit, it falls back to the counter row |
| Advantage control (`dice-roller/dice-roller-panel.tsx`) | One fieldset in the dice panel, shown for a Duality Roll: three radio pills in a row (None, Advantage, Disadvantage), 44 px tall, the chosen one with a gold border. Under it, one line per source that prepared it ("Feed: disadvantage"), and a gold line when an advantage waits for a roll. The d6 is emerald for advantage and iron with a blood edge for disadvantage; the result names it with its sign. |
| Action module choices (`character-cards/action-control.tsx`) | What an action asks for before it applies, inside its floating module. Alternatives of which one is taken are radio pills; an action that takes several (`alternativeChoice: "several"`, Champion's Edge) shows the same pills as check boxes, one or more, none twice. A selection is one drop-down: a Domain Card, or one of the character's Experiences with its modifier (Adept). The Apply button is disabled with the specific reason under it: "Choose at least one option.", "Choose an Experience.", or the resource that is short. |
| Card switch (`character-cards/state-control.tsx`) | A two-position state as one `role="switch"` row: label, its cost in gold while off, the state word, and a small track. Unavailable: dimmed, with the reason as text under it | Every toggle and two-option mode. Never beside a button or selector that moves the same state; `lib/card-switches.ts` decides what turning it on runs |
| `CardActionButton` | `cost` (gold fill: marks or spends with one press) or `plain` (outline). 44 px, two per row. With `disabledReason` it is dimmed and `aria-disabled` but still fires `onClick`, so the caller reports the reason |
| `CardStateBox` | Full-width `field` box: label left, correction controls right |
| `CardStepperState` | A `CardStateBox` with − and + for a bounded use or counter |
| `CardCarousel` | Control row (caller's selectors left, optional trailing control, previous and next right) over a native horizontal snap track. `resetKey` returns it to the start. `aside` puts a module beside the track. `emptyMessage` for no cards |
| `RulesText` (`character-cards/rules-text.tsx`) | A card feature's rules text rendered from its Markdown: bullets with a `gold-dim` marker, emphasised option names, a note as a gold-edged box. Takes the size and colour of where it sits (`.rules-text` in `globals.css`) | Every place the Sheet prints a feature's `rulesText`. Never print that field raw: its lists and notes would show as source characters |
| `CardWatermark` (`card-watermark.tsx`) | Faint drawing behind the card by kind |

**Card tag (content that is not by the rules).** `SheetCard` takes a `tag`: a
small display label in the card's top right corner (`rounded-bl-[10px]
border-gold bg-gold/15`, 9 px, uppercase), with the card's border raised from
`gold-dim` to `gold` plus a faint inner gold line. The tag joins the card's
accessible name and the header gains top padding so it never sits over the
eyebrow; the card's size does not change. It marks extra cards
("Extra", the same word in the three languages; "homebrew" is kept for content the table writes). The same word as a pill
(`rounded-full border border-gold`, 9 px display) marks extra cards in list rows
and on a character's entry in the character list. Use this pattern, not a new
color, for any later "outside the rules" content.

**List and detail module.** A module that picks one item from many (the
Loadout and Vault manager, `extra-card-picker.tsx`) is a `FloatingModule`
of size `xl`: filters on top (`PillGroup` `sm`, a search box), a `field`
panel with a list of 44 px rows using `aria-pressed`, and a detail panel with
the item's complete text and one action. On a phone the detail goes above
the list (`order-first`), so the chosen item is not under a long list. The
module stays open after the action and the result is a toast.

Use a card when the content is a unit with its own text and controls that the
user flips through. Use a plain `rounded-[14px] border-edge bg-card` panel for
read-only groups of facts.

## Facts and identity — `ui/fact-row.tsx`, `player-character-sheet/identity-info.tsx`

| Primitive | Contract |
| --- | --- |
| `FactRow` (`ui/fact-row.tsx`) | `dt` (10 px display label, 96 px wide) and `dd` (15 px body) on one line over a hairline. Inside a `dl` |
| `IdentityFacts` | The identity `dl`; one source for the bubble and Details |
| `InfoButton` (`ui/info-button.tsx`) | The one "i" control of the app: a 22 px gold-ringed italic serif "i" in a 32 px (44 on touch) button. `active` while what it opens shows; `solid` when it sits over a frame's line. Never restyle an "i" by hand: the identity bubble, the Traits breakdown, and the Companion rules all use it |
| `IdentityInfo` | An `InfoButton` opening a bubble positioned by the nearest `relative` ancestor (`absolute inset-x-0 top-full z-30`). Closes with the button, Escape, or an outside press |
| `proseClass` (`ui/fact-row.tsx`) | For player-written text |

Reuse the "i" pattern whenever secondary information would otherwise be
truncated or would repeat under a title.

## Header controls — `player-character-sheet/state-module.tsx`

`stateControlClass.neutral` and `.accent`: 44 px, `rounded-[10px]`, 11 px
display label with an optional 14 px stroke icon. Neutral is
`border-edge bg-card text-bone`; accent is
`border-gold bg-gold/10 text-gold-bright`. One accent per group: the action
the user most likely wants.

Button vocabulary across the app, from strongest to weakest:

1. Solid gold (`bg-gold text-ink`): the single primary action of a page or a
   selected pill.
2. Gold tint (`border-gold bg-gold/10–14 text-gold-bright`): an action that
   changes state now.
3. Gold outline (`border-gold-dim text-gold`, hover `border-gold bg-gold/10`):
   secondary actions, steppers, arrows, close.
4. Neutral (`border-edge bg-card text-bone`): navigation and editing links.
5. Text link (`text-gold underline underline-offset-2`): inline, phone-dense.

## Floating UI

| Primitive | Where | Contract |
| --- | --- | --- |
| `FloatingDialog` | `ui/floating-dialog.tsx` | Shared shell: portal to `body`, dim overlay, gold-framed panel (bottom sheet on phone, centered otherwise), focus in, Tab trapped, Escape and overlay click call `onClose`; nested dialogs stack. Sizes `md`, `xl` |
| `FloatingModule` | `ui/floating-module.tsx` | `FloatingDialog` plus header (optional eyebrow, gold title, 44 px × close) and a scrolling body; returns focus to the opener. Use this for every new dialog |
| `ToastRegion`, `Toast` | `ui/toast.tsx` | Fixed under the navigation, top-right on desktop, full width on phone, clicks pass through the region. `info` (gold border, `role="status"`, 5 s) and `error` (red, `role="alert"`, 8 s). Dismiss control on each |
| Popover bubble | see `IdentityInfo`, the rest menu in `sheet.tsx` | `rounded-xl border-gold-dim bg-ink/95 backdrop-blur` with the floating shadow |

Z-order in use: bubbles `z-30`–`z-40`, dialogs above the page chrome through
the portal, toasts `z-[80]`. The global dice button floats above the page and
must never cover a control: on phone it is lifted over the view bar by a rule
in `globals.css`.

## Empty, loading, error

- Empty track or list: one centered line in `text-mist` (`emptyMessage`), or a
  `border-dashed border-edge` box with a short sentence when the user must do
  something first.
- Loading: a short `text-mist` line; no spinners in the style so far.
- A value that cannot be resolved shows why (`unavailableText`) instead of a
  wrong number.
- A failing card is contained by `card-error-boundary.tsx`; the rest of the
  screen keeps working.
- Rule conflicts are a notice with a link to fix them, never a blocked screen.

## Rolls and their bonuses

- A number a roll adds comes from `lib/roll-bonuses.ts`; a component never reads a roll bonus stat itself. A bonus that makes a plate larger is named under the plate with its source (`data-damage-bonus`, `data-action-roll-bonus`, `data-companion-damage-bonus`).
- A card control that rolls a Spellcast Roll (Attack) carries the suffix from `attackSuffix`; the dice interface names the kind under the roll's label (`data-roll-kind`).
- A roll whose trait the rule leaves to the player (the unarmed attack, a feature with a free trait) offers the traits in the dice interface (`data-trait-choice`), two per row, with the recommended one chosen; a tie stays unchosen and the roll button waits. No Sheet control stores the choice.
- The card's roll preview shows the total the dice interface will receive, from `resolveCardRollModifier`.

## Site navigation and install — `site-nav.tsx`, `site-nav-entries.tsx`, `site-menu.tsx`, `app-install/`

- `NAV_ENTRIES` (`site-nav-entries.tsx`) declares what the navigation offers
  besides its sections: the language selector, the install page, Donate, and
  Sign in. `NavEntryControl` draws one entry for a `place`: `bar` (desktop) or
  `menu` (a 44 px row). Never write an entry in `site-nav.tsx`.
- `SiteMenu` is the menu button below the frontier. It opens a
  `FloatingModule` with every entry; a press on a link closes it, and focus
  returns to the button. It exposes `aria-haspopup="dialog"` and
  `aria-expanded`.
- `BrandMark` (`components/brand-mark.tsx`) draws the dagger from
  `lib/brand-mark.ts`, the one geometry. `LogoIcon` and the generated icons
  (`app/icon.tsx`, `app/apple-icon.tsx`) use it; `AppIconArtwork` calls it as
  a function because `next/og` does not run a component inside an SVG.
- `useAppInstall` (`app-install/app-install-provider.tsx`) gives the install
  state of `lib/app-install.ts` and `requestInstall`. The provider is the
  only file that names the browser's install events. `InstallPage` shows the
  button only while the browser has offered its prompt, and always the steps
  of `INSTALL_GUIDES`, which are data: a platform is an entry, not a branch.

## Damage calculator — `player-character-sheet/damage-calculator.tsx`

- `DamageCalculatorControl` is the last cell of the thresholds bar in both
  layouts (28 px wide on the desktop bar, 44 px on the phone bar). The bands
  give up the width: the desktop plates are 40 px and the bar's gaps 2 px, so
  "Marque 2 PV" still fits on one line. Measure the three languages when the
  bar changes.
- It opens a `FloatingModule` with the damage field focused
  (`initialFocusRef`), two switch rows with a note under the label, an
  outcome block that follows the field (`aria-live`), and Apply and Clear.
  An unavailable switch or Apply is `aria-disabled`, stays pressable, and
  shows its reason as text.
- The rule and the marks come from `lib/damage-calculator.ts`; the component
  holds only the number and the two switches while it is open. The result is
  a toast.

## Download PDF — `player-character-sheet/download-pdf.tsx`

The one control of the identity bubble, at its foot under a hairline (`border-t border-edge`); the identity rows above it stay read-only. `IdentityInfo` takes it as `action`, the Sheet builds it, and it is offered nowhere else.

| Part | Rule |
| --- | --- |
| Button | Full width, 44 px, the secondary gold outline (`border-gold-dim bg-field text-gold`), `DownloadIcon` and the label. Never removed or `disabled` while it works: `aria-disabled`, so the focus stays on it and a second press does nothing. |
| What is on | One `text-xs text-ash` line under the button naming every switch, mode, form, and condition that is on (`activeModes` in `lib/pdf-sheet/active-modes.ts`); absent when nothing is on. It is state on the surface, not a result. |
| Progress and result | One `role="status"` line: "Preparing the PDF…", then "PDF downloaded." with the names of what had no room. It stays in the bubble rather than a toast, because the bubble is where the player is looking and the list can be long. |
| Failure | A `role="alert"` line in `text-blood-bright` that says what to do; pressing again retries. |

The PDF library and the template are loaded by the press (`import()` inside the handler), never with the Sheet.

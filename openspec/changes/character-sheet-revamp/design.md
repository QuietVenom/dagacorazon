## Context

Measured on 2026-11-17 with a Level 10 character that has a Beastbound Companion, Spanish UI, before this change:

| Measure | 375 × 812 | 1440 × 900 |
|---|---|---|
| Page height | 14,182 px (17.5 screens) | 8,576 px (9.5 screens) |
| Ranger Companion panel | 2,894 px, 26 buttons, 10 fields | 1,387 px |
| "Rasgos siempre activos" (4 cards) | 5,341 px | cards 404 px wide, tallest 2,431 px |
| Tallest card (Class, 3 features) | 3,180 px | 2,431 px |

Stages 1 to 9 of this change delivered a first layout: the play and build boundary (the Companion is read-only on the Sheet), a header, a sticky vitals bar, tabs (Play, Cards, Inventory, Companion, Details) with their key in the URL, compact entries with chips and one inspector, a Loadout carousel on narrow screens, the Companion in blocks, and a review mode. It removed the long scroll, but the owner judged the result short of the intended design.

On 2026-11-21 the owner supplied a layout prototype, `content/character-sheet-layout-prototype/`. Its `SPEC.md` describes every element with sizes, colors, strings, and behavior; `standalone.html` shows it in a browser; the screenshot shows the published canvas. **The prototype is the visual reference for the Sheet, and the goal is to match it as closely as possible.** Stages 11 to 22 rebuild the layout on it.

What the prototype is: one desktop screen (1440 × 900) for one hardcoded character, with most controls inert. It does not show a Companion, a Beastform in use, tokens, stored dice, toggles, the rest flow, or any floating window, and it does not design the phone.

What stays from stages 1 to 9: the play and build boundary, the presenters that derive actions and state from card definitions, the action and state controls, the rest module, the Loadout and Vault manager, the notices, the tab URL state, and the tests of mechanics.

Existing rules that constrain the design (AGENTS.md): Player Mark Ownership (every declared state on an active card stays player-correctable from the UI), the Character Card Automation Boundary (rolls never mutate state by themselves; no action is blocked by context the Sheet cannot know; a disabled control names its reason), and Trait and weapon rolls living on the shared Sheet controls rather than on cards.

## Goals / Non-Goals

**Goals:**
- The Sheet looks like the prototype: same modules, places, proportions, type, and colors.
- At desktop sizes nothing leaves the screen; the page does not scroll.
- Hit Points, Stress, Hope, and Armor Slots appear once, always visible with their controls.
- Everything is a card: Domain Cards, features, equipment, inventory, and the Vault.
- Every mechanic and control that exists today still exists and behaves the same.

**Non-Goals:**
- Changing stored data, card mechanics, automation coverage, or what is automated.
- Redesigning the Builder ("Edit character"). It is a later change; the Sheet only links to it.
- Official domain symbols, portraits, or licensed art. Watermarks and gold illustrations are original drawings.
- Conditions tracking, a damage calculator, a journal, or party views.
- Final end-to-end Sheet acceptance (`TODO(player-character-sheet-final-regression-qa)` stays open).

## Decisions

### 1. Play versus build (unchanged)

| Stays on the Sheet, correctable | Read-only on the Sheet, edited in the Builder |
|---|---|
| Hit Points, Stress, Hope, Armor Slots | Experiences (character and Companion) |
| Feature uses, tokens, counters, stored dice, modes, toggles | Companion name, animal, attack description, damage type |
| Companion Stress and availability, training uses (Armored, Creature Comfort) | Companion training: add, remove, Intelligent target, Vicious branch |
| Equip and unequip, gold, starting supplies | Identity, Heritage, Class, Subclass, Domains |
| Shapeshifter form, Beastform, reminder notes | Description, background, connections |
| Per-roll choices: Spellcast source, applicable Companion Experience | Level-up choices of any kind |

The test for each control: does it record something that happened at the table, or does it change what the character is? Only the first kind is rendered as a control. Cards with a permanent multiple choice (Vitality) keep their own control to change the chosen options, as AGENTS.md allows.

### 2. The prototype is the reference; mechanics do not move

The prototype decides where things are and how they look. The running Sheet decides what things do. When the two differ:

- A control the prototype draws inert is wired to the existing behavior (rest, equip, the manager). Where the Sheet has no such behavior today (trait, attack, and damage rolls), it is drawn as a value, not as a control.
- A state the prototype draws as static text ("Flying: Inactiva", "Prayer Dice: 0", "Know the Tide tokens: 0 / 10") is a working, correctable control drawn in that readout style, because Player Mark Ownership requires it.
- Something the prototype does not show is restyled with the prototype's tokens and primitives, keeping its content and controls.
- A reason for a disabled control is shown as text, not only as the prototype's tooltip.

Each stage ends by comparing the built view with `standalone.html`; stage 21 compares all of them and records any difference that stays.

### 3. Page shell

```
┌──────────────────────────────────────────────────────────────────────┐
│ Site navigation                                                      │
├──────────────────┬───────────────────────────────────────────────────┤
│                  │ Traits module                                     │
│                  ├───────────────────────────────────────────────────┤
│  State module    │ Action module                                     │
│  (rail, 364 px)  ├───────────────────────────────────────────────────┤
│                  │ Cards area (fills the remaining height)           │
│                  │                                             [dice]│
└──────────────────┴───────────────────────────────────────────────────┘
```

From 901 px wide the Sheet fills the window under the site navigation and the page does not scroll. Regions scroll on their own when their content does not fit: the State module, a carousel track, a card's text, the gold sub-module, a Details column, the Companion tab. The four areas use the gold frame with corner diamonds. The rail is fixed at 364 px (the prototype's tweak default). Frames are 20 px apart instead of the prototype's 12 to 16 px: the corner diamonds reach about 6 px past each edge, so neighbours touched (owner request of 2026-11-21).

The real site navigation takes the place of the prototype's stand-in header. The site footer would force a page scroll; whether the Sheet route hides it at desktop sizes is an owner decision (task 11.5, default: hide it).

### 4. State module

Top to bottom, as in the prototype: eyebrow, name, class line, level badge with Tier; "Editar personaje" and "Descanso"; Competencia as pips; Hope; a gold line; the thresholds row; Hit Points, Stress, Armor Slots; Experiences; save status.

It replaces the header, the sticky vitals bar, and the "Defensas", "Daño y salud", and "Esperanza y experiencias" panels. Each vital is one row: − stepper, label with count, pips, + stepper, wired to the existing resource change with the resolved bounds. Because the module is always visible at desktop sizes, a mark is one press from any tab.

Two things the prototype does not show are placed here: the assessment notice (build pending or invalid) as one line under the identity, and the results of actions (notices, errors, reminders) as a live region above the save status, so they are visible from every tab as they are today under the vitals.

"Descanso" opens the existing rest module (change `rest-downtime-module`) as a floating module.

### 5. Traits and Action modules

The Traits module holds the six traits (value, name, verbs). The Action module holds the Evasion and Armor Score tiles, with base value and modifiers as the provenance of applied passives, and one cell per active attack with its attack modifier and damage dice.

Found while building stage 14: the prototype draws the traits and the attack and damage plates as buttons, and its `SPEC.md` says they stand for the Sheet's roll controls. The Sheet has never had those controls: traits and weapon values are plain values, and rolls are assembled in the shared dice interface. Adding them would be new behavior, so this change draws them with the prototype's look as values, not as buttons. Whether to turn them into controls that prepare a roll in the shared dice interface is an owner decision (task 14.1a).

The prototype shows two weapons. The module also carries what the attacks section handles today: attack profiles declared by cards, the active Beastform's attack with the weapons dimmed as unavailable (as today), an empty slot, and equipment resource effects. The module wraps; stage 14 checks the Cards area keeps a usable height with three or more cells. Owner decision (2026-11-22): attack profiles declared by cards are no longer listed in this module. Each card already offers its Spellcast and Damage Roll, so the extra slots were redundant and crowded the row; the module shows the Primary and Secondary slots only.

### 6. Cards area and tabs

Tabs: "Dominio & Características", "Inventario", "Detalles", "Bóveda", and "Compañero" for a Beastbound character. There is no Play tab: traits, attacks, vitals, and Experiences are always on screen.

The active tab stays in the URL (`?tab=`) with the keys `cards` (default), `inventory`, `details`, `vault`, `companion`. The owner was not sure this is needed. It is kept because it already exists and things depend on it: the Builder and notices link to `?tab=companion`, and a reload keeps the place. The only work is renaming the keys; `play` and unknown keys fall back to `cards`. Sub-categories and Vault filters are local state, kept while moving between tabs.

### 7. One card template, in carousels

Every item uses one template: watermark, eyebrow, name, divider, scrolling text, controls, footer with position. Width `clamp(264px, 30%, 340px)` of the track. The carousel is native scrolling with CSS snap, previous and next buttons that move one card, a focusable labelled track, and a reset to the start when its list changes.

| Tab | Carousels |
|---|---|
| Dominio & Características | Dominio (the Loadout) · Características (every always-active card) |
| Inventario | Equipado · Inventario, with the gold sub-module beside the track |
| Bóveda | The Vault, filtered by domain and level |

This replaces the compact entries, the inspector, the collapsed passives entry, and review mode: the complete text is always on the card, so there is nothing to open in order to read. Passive-only features are shown as cards; cards with actions or state keep coming first. Each feature still appears once.

Watermarks: one original drawing per domain (the prototype has three of nine) and nested diamonds for features and items.

### 8. Actions and state on the card

Derived from the definition by the existing presenter, with no card-specific UI code:

- A fixed-cost action with nothing else to decide runs with one press (gold-filled button, "Mark Stress · 1 Estrés").
- An action that needs an amount, a choice, or other input opens a floating module that hosts the existing action control unchanged; its label ends with "›".
- A roll action opens the shared dice interface.
- Every declared state is a control on the card: use trackers with − and +, counters, tokens, stored dice, step dice, mode and toggle switches, reminder notes, in the prototype's readout box and use-tracker style.
- A disabled control shows its specific, player-owned reason as text.

A card with many controls and a long text (Warden of the Elements — Foundation) shares its height: the text scrolls and every control stays reachable at the minimum card width. Stage 15 sets the rule.

### 9. Floating modules

The Sheet keeps one kind of window, the shared floating dialog, restyled with the gold frame and the prototype's type and buttons. It hosts: the rest module, the Loadout and Vault manager, the Beastform form, an action's input, a permanent choice, Change Shape, and an item's detail. Focus handling, Escape, and the dialog stack stay as they are. Restyling changes no behavior.

Two placements decided by the owner on 2026-11-21:

- **Beastform.** The separate Beastform block is removed. The Druid card shows "Forma animal: …" and "Adoptar forma ›", which opens the existing Beastform form in a floating module: same options, validation, and command. With a form active the card offers leaving it and shows the form's action uses with their restore controls.
- **Loadout and Vault manager.** It keeps its floating module. Its button moves to the Vault tab's control row (the prototype drew it in the Dominio view; the owner's instruction wins), and stays reachable when the Vault is empty. The rest module keeps its own entry to the manager.

### 10. Inventory, Vault, Details

- **Inventory:** equipped items only under "Equipado"; other items under "Inventario". Cards carry "Desequipar", "Equipar", "Quitar suministro", and "Ver detalle" (floating module). The two-hands refusal is shown where the player equips. Gold is a vertical sub-module with three illustrated counters.
- **Vault:** its own tab; full cards without action controls, except the permanent-choice control of a `vaultPermanent` card; filters by domain and level built from the Vault's cards.
- **Details:** the Builder link above three columns (identity and description as label and value rows; background; connections), read-only.

### 11. Companion

The prototype does not cover it. Owner decisions of 2026-11-21: keep its mechanics and every control; and, after seeing it as separate restyled blocks, unify it as a small sheet inside its own tab, shaped like the player's (mock-up in `content/character-sheet-layout-prototype/companion/companion-mockup.html`, approved).

```
┌ Compañero ──────────────┬────────────────────────────────────────────┐
│ State                   │ Action: [Dar una orden] [Ataque · two rolls]│
│  name, animal, Evasion  ├────────────────────────────────────────────┤
│  availability           │ Entrenamiento n/m            Editar…  ‹ ›   │
│  Stress − ◆◇◇ +  · rest │ ┌ card ┐ ┌ card ┐ ┌ card ┐ ┌ Loyal Friend ┐ │
│  Experiences (+1 Hope)  │ └──────┘ └──────┘ └──────┘ └──────────────┘ │
└─────────────────────────┴────────────────────────────────────────────┘
```

- **State (left):** identity with Evasion as a badge, the availability mark, the Stress tracker with its rule and the entry to the rest module, and the Experiences with the Command rule and "+ 1 Hope" on each row.
- **Action (top right):** the Command roll and the attack with its attack and damage rolls and its rule. The reason a roll is unavailable is stated once, with the Command.
- **Cards (bottom right):** each training is a card with its official description, count, and, only where it has a mechanic, its control (Armored, Creature Comfort, Bonded). Loyal Friend is one more card with the Beastbound Mastery card, showing its official text.
- **Phone:** the frames dissolve into the single column of the More view; Experiences and Training share one place behind a selector.
- Nothing is editable, and one link opens the Builder's Companion section.

### 12. Dice control

The global dice button stays floating at the bottom right of the Sheet. It must not cover a control: in the prototype it covers the "Cofres" + stepper on the Inventory tab, which stage 17 fixes. With no bottom tab bar, the lifted position is no longer needed on the Sheet.

### 13. Phone layout

Approved by the owner on 2026-11-21 from the mock-up in `content/character-sheet-layout-prototype/phone/phone-mockup.html`. At 900 px and below the Sheet does not stack the desktop columns; it uses its own layout so the page does not scroll:

```
┌──────────────────────────┐
│ site navigation          │
│ State block (compact)    │  name, level, edit, rest
│                          │  Hope · HP · Stress · Armor (− n/t +)
│                          │  thresholds
├──────────────────────────┤
│ one view                 │  Action · Cards · Inventory · Vault · More
│                          │
├──────────────────────────┤
│ bar of five views        │
└──────────────────────────┘
```

- **State block:** the four vitals in a two-by-two grid with short labels ("PV", "Armadura"), their pips, and their steppers, so a mark is one press from any view. Edit and rest are icon buttons that keep their accessible names.
- **Action** is the default view: the six traits (no verbs), Evasion, Armor Score, and Proficiency as three tiles, the attacks, and the Experiences.
- **Cards, Inventory, Vault:** the desktop carousels with one card per view (88% of the track) and a hint of the next. Gold becomes a row of three counters above the Inventory carousel.
- **More:** Details and, with a Companion, a selector between Details and Companion. It is the only view that scrolls as a whole.
- The layout is chosen with a media query at runtime (`useNarrowSheet`), because the two layouts are different trees; `action` is a tab key valid only here, so `?tab=action` on a desktop falls back to the default.
- The dice button is lifted above the bar of views. In a window under 620 px tall the shell is not fixed and the page scrolls.

### 14. Tokens and sizes

The seven colors the prototype adds become theme tokens in `app/globals.css`; components use tokens only. The prototype's type sizes map to a fixed Sheet scale on the existing three families.

Steppers are 30 px and Vault filter pills 36 px, as the owner asked, below the 44 px used elsewhere. Default pending the owner (task 11.7): those sizes with a fine pointer and a 44 px hit area with a coarse pointer.

### 15. Delivery in stages

Each stage leaves the Sheet working and ends with tests, a browser comparison with `standalone.html` at 1440 × 900 in Spanish, and the owner's review.

11. Decisions and planning artifacts.
12. Tokens and shared primitives.
13. Page shell and State module.
14. Traits and Action modules.
15. Cards area: tabs, Dominio, Características.
16. Beastform as a floating module.
17. Inventory tab.
18. Vault tab and the manager.
19. Details and Companion tabs.
20. Narrow screens, accessibility, localization.
21. Fidelity review against the prototype.
22. Close.

### Decision 16: Toasts for results, fixed weapon slots, and shaped defenses (owner request of 2026-11-21)

- **Toasts.** The result of an action no longer takes a row in the State module, and "Partial results" no longer takes a block above the cards. Both are one toast in a fixed region under the site navigation (`ToastRegion` and `Toast` in `components/ui/toast.tsx`), above floating modules. A toast leaves after 5 seconds (8 for an error) or when closed. A refused action is `error`: red, `role="alert"`. The equipment error uses the same toast.
- **Unavailable card actions.** A card action that the Sheet cannot apply is dimmed with `aria-disabled`, keeps its reason as `aria-describedby` and `title`, and stays pressable. The press goes to the runtime, which refuses it; the refusal is the red toast. No rule changed: the runtime decides availability as before, and nothing is spent. This is the owner's example: Elemental Aura without a chosen channeling reports the reason and applies nothing until the channeling is chosen. Confirmations inside a floating module and steppers at their bound stay disabled with their reason as text. The Companion's controls are unchanged.
- **Weapon slots.** Primary and Secondary always show, 96 px tall, sharing the row. Beastform takes the Primary slot (attack modifier is the form's Trait plus the attack-roll bonus) and closes the Secondary one; weapons are not listed while the form is active. This replaces the separate Beastform cell and the dimmed weapons. The profile line is gone: its facts are in the plates and the range under the name. Feature text is clamped to one line with the full text as tooltip; the complete text is on the item's card in Equipped.
- **Shapes.** Evasion is a triangle and the Armor Score a shield, drawn in SVG behind the number. The base value and modifiers moved to the tooltip and to text for screen readers.
- **Command.** The Companion's Command is a compact pill with a paw mark instead of a block as tall as the module.

### Decision 17: Fidelity review against the prototype (stage 21, 2026-11-21)

Compared at 1440 × 900 with a character built like the prototype's (Seraph Level 10 with the Druid and Demigod cards, five Loadout cards, eight Vault cards, the same weapons, armor, and Experiences). Measured on both pages: the name, level badge, section titles, vitals, thresholds, Experiences, trait tiles, tabs, sub-category pills, card size (303 × 417 here, 304 × 425 in the prototype), card name, card action, and card footer have the same size, typeface, and color. Positions differ by the taller site navigation (57 px instead of the prototype's 48 px stand-in).

Fixed in this review:
- The manager link made the Vault's control row wrap with a full Vault (two filters plus the link), taking 52 px from the cards. It now sits beside the tabs while the Vault tab is open (`SHEET_TAB_ACTIONS_SLOT_ID`); on a phone it stays in the Vault's row.
- A list in a card's text had an empty line between items; items now sit on consecutive lines, as in the prototype.
- The item category "Other" showed in English; it uses the "Item" label.
- A long character name (over 16 characters) took four lines at 30 px; it drops to 21 px.
- The slot portal now looks its slot up again when the document's tree changes, so the Vault, Companion, and toast content follows the Sheet when it changes between its desktop and phone layouts.

Differences that stay, with their reason:
- "Dominio & Rasgos" instead of "Dominio & Características": the localization glossary (open owner decision 15.1a).
- The Action module: fixed weapon slots, shaped Evasion and Armor, no profile line (Decision 16, owner request).
- 20 px between frames instead of 12 to 16 px (owner request, 20.1b).
- The manager link is with the Vault tab, not in the Domain view (owner request).
- Traits and attacks are values, not buttons (the Sheet never had those roll controls; open owner decision 14.1a).
- Cards show what the real Sheet has and the prototype left out: the coverage label of each feature, status notes (armor benefits, immunities), read-only state on Vault cards, and working state controls where the prototype had static text.
- "Gestión de Inventario" beside the Inventory pills and no "Quitar suministro" (owner requests).
- The site's own navigation and the toasts.

Mechanics exception, owner request: Elemental Aura had no dependency on Channeling, so it could be spent with Channeling at "none". It now carries an activation condition of a new reusable kind, `cardModeChosen` (a mode on another active card of the same character is not at its unset value), declared in the curation script and generated into `resources/cards/definitions/subclasses.json`. Unmet, the card's action is dimmed, pressing it shows "Elige primero tu Channeling." as a red toast, and the use stays. It gates on the player's own mark, which the automation boundary allows.

## Risks / Trade-offs

- [A redesign changes a mechanic by accident] → Controls are reused, not rewritten; stage 21 walks the same play session on the old and new layout and requires identical results; the mechanics tests stay.
- [Full cards hide controls when text is long] → The text scrolls and the controls region stays visible; stage 15 sets the height rule and checks the longest cards.
- [A carousel hides cards that are off screen] → Counts on each sub-category, position in every footer, previous and next controls, three cards visible at 1440 px.
- [No page scroll breaks in short windows] → The State module scrolls inside its frame; under 620 px of height the page scrolls; stage 20 checks three window sizes.
- [The prototype was tried with one character] → Stage 21 checks a Druid, a Beastbound Ranger, a Level 1 character, a multiclass, long names, and cards with tokens, stored dice, and modes.
- [Small steppers are hard to hit on touch] → Larger hit area with a coarse pointer.
- [Work of stages 2 to 9 is discarded] → Only presentation is replaced: the vitals bar, the Play rail, compact entries, the inspector, and review mode. Presenters, controls, boundary, and tests of mechanics are kept.
- [Large UI change breaks many tests] → Staged delivery; each stage updates the tests of the area it moves.
- [Two UI changes on the same components (this and the translation program's Stage 1)] → This change goes first; Stage 1 is built on the new card template.

## Migration Plan

No data migration. The stages land in order; any stage can be reverted without touching stored characters. Links to `/personaje/[characterId]` keep working and open the Domain & Features tab; `?tab=companion` keeps working; `?tab=play` falls back to the default.

## Open Questions

Resolved with the owner on 2026-11-21:

- The prototype is the reference and no mechanic changes.
- Beastform opens as a floating module from the Druid card.
- The Loadout and Vault manager button lives in the Vault tab.
- The Companion keeps its mechanics and gets the new look.
- The tab stays in the URL because it already exists.
- The phone layout is designed to minimize scrolling before it is built; the mock-up was approved and built (Decision 13).
- The Builder is not part of this redesign.

Still open:

- Whether the Sheet route hides the site footer at desktop sizes (task 11.5).
- Touch target sizes for the steppers and filter pills (task 11.7).
- A multiclass character with two Spellcast traits cannot make the Companion's Command or Attack roll (task 6.3d).

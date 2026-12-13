## Why

The Character Sheet cannot be used at the table or to review content. Measured with a Level 10 character at 375 px, it is 14,182 px tall: 17.5 screens of one continuous scroll (9.5 screens at 1440 px). The Ranger Companion alone takes 3.5 screens, four always-active cards take 6.6 screens, and a single Class card is 3,180 px because every feature shows its full text with all its action forms open. The same features appear twice ("Efectos y rasgos" as text, then "Rasgos siempre activos" with controls). The Sheet also lets the player edit the build: the Companion's name, animal, attack, damage type, three Experiences, and training (eight "Add" and five "Remove" buttons) are all editable there, next to a link that goes to the Builder to edit the same fields. A stray tap during play can undo a level-up choice.

The owner needs to validate hundreds of translated cards on this Sheet next, and the card-translation program's first UI stage edits these same components. The Sheet has to be fixed first.

## What Changes

A first layout (vitals bar, tabs, compact cards with an inspector, review mode) was built in stages 1 to 9 and removed the long scroll, but fell short of the intended design. On 2026-11-21 the owner supplied a layout prototype, `content/character-sheet-layout-prototype/`, and the Sheet is rebuilt to match it as closely as possible. No mechanic changes: every control keeps its behavior and only its place and look change.

- **The Sheet is for playing; the Builder is for deciding.** Marks made during play stay on the Sheet and stay correctable: Hit Points, Stress, Hope, Armor Slots, uses, tokens, stored dice, modes, equipping, gold, supplies, the Shapeshifter form, reminder notes. Decisions that define the character become read-only on the Sheet and are edited only in the Builder: Experiences, the Companion's identity and attack, Companion training and its choices, identity and narrative. **BREAKING** for the Companion: its text fields, damage type, training add and remove, and training choices leave the Sheet.
- **One screen, no page scroll.** At desktop sizes the Sheet fills the window: a State module on the left and, on the right, a Traits module, an Action module, and a Cards area. Only inner regions scroll.
- **Vitals once, always visible.** The State module holds the name, class line, level, "Edit character", the rest control, Proficiency, Hope, the damage thresholds, Hit Points, Stress, Armor Slots, and Experiences. Each vital has its pips and its − and + controls there and nowhere else.
- **Traits and attacks always on screen.** Six trait roll buttons, Evasion and Armor Score with their modifiers, and each active attack with its attack and damage rolls.
- **Everything is a card.** Domain Cards, features, equipped items, inventory items, and Vault cards are full cards in horizontal carousels, with their complete text, their actions, and their correctable state on the card. The compact entries, the inspector, and review mode are removed.
- **Tabs in the Cards area.** Domain & Features, Inventory (with a gold sub-module), Details (three read-only columns), Vault (with filters by domain and level), and Companion for a Beastbound character. The active tab stays in the URL.
- **Floating modules in the same style.** Rest, the Loadout and Vault manager, an action's input, permanent choices, and item details open as floating modules restyled to the prototype. The Beastform form now opens as a floating module from the Druid card instead of its own block. The manager's button moves to the Vault tab.
- **Companion restyled.** Same blocks, controls, and mechanics, drawn with the new primitives.
- **Features appear once.** The duplicate "Efectos y rasgos" list stays removed; each feature is one card in the Features carousel.
- **One way to edit.** One "Edit character" entry, plus a contextual link where a read-only build block is shown. Redesigning the Builder is a later change.
- **Phone.** The prototype is a desktop design. The phone layout is designed with the owner to avoid scrolling as much as possible before this change closes.
- **Visual system.** The prototype's colors become theme tokens; gold frames, pips, steppers, pill groups, and one card template are shared primitives; contrast is checked against WCAG AA. Watermarks and illustrations are original drawings, not official symbols.

No change to stored characters or to the automation boundary. Card mechanics do not change, with one exception the owner asked for on 2026-11-21: Elemental Aura (Warden of the Elements Specialization) waits until a Channeling is chosen on the Foundation card.

## Capabilities

### New Capabilities
- `character-sheet-layout`: the play and build boundary on the Sheet, the prototype as visual reference, the no-page-scroll shell, the State module, the Traits and Action modules, the Cards area tabs and their URL state, full cards in carousels with their actions and state, Beastform in a floating module, the Inventory, Vault, and Details tabs, floating modules, the single edit route, and the Sheet's accessibility and narrow-screen rules.

### Modified Capabilities
- `character-card-sheet-ui`: Loadout and Vault presentation as carousels of full cards, the Vault tab, and where the Loadout and Vault manager opens from; the Ranger Companion presentation; which Companion controls the Sheet submits; the requirement that froze the previous section order.
- `specialization-subclass-card-features`: Elemental Aura is available only while a Channeling is chosen (owner request).
- `ranger-companion-character-state`: the Companion profile is displayed read-only on the Sheet; training and Companion Experiences are chosen and corrected only in the Builder.

## Impact

- Components: `components/player-character-sheet/*` (shell, State module, Traits and Action modules, tabs, inventory, details, rest module styling, primitives), `components/character-cards/*` (panel, card article and template, carousel, action and state controls on the card, Ranger Companion panel, Beastform control in a floating module; the inspector and compact entry are removed), `components/domain-loadout/manager.tsx` (styling and where it opens from), `components/player-character-container.tsx`, the shared floating dialog (`ui/floating-dialog.tsx`, restyled; the Builder's dialogs share it), and `app/globals.css` (new tokens).
- Reference: `content/character-sheet-layout-prototype/` (`SPEC.md`, `standalone.html`, screenshot).
- Builder: no new fields; it already edits everything that leaves the Sheet (`companion-section.tsx`, `companion-progression.tsx`). Deep links to its sections are reused.
- Data: none. Active tab, sub-category, and Vault filters are UI state.
- Tests: about 18 test files render the Sheet or the card panel; those that locate content by section or by the removed Companion controls need updating. New tests for the State module, the carousels, actions and state on the card, the floating modules, and the Vault filters; the tests of the inspector, compact entries, and review mode are removed with them.
- Specs: `card-mechanics-regression-qa` keeps "Final Character Sheet acceptance remains deferred"; this change does not claim that acceptance.
- Card-translation program (`localize-card-content-es-pt`): its Stage 1 (control labels and the English name as secondary text) touches the same components and should be built on the new card template, after this change.
- Change `rest-downtime-module`: its rest control moves from the vitals bar to the State module; the module itself only changes look.

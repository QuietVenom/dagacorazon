## 1. Record and migration

- [x] 1.1 Read the Next.js docs that apply and the `nextjs`, `backend-engineering`, `frontend-design-engineering`, and `dagacorazon-ui-design` skills before writing code
- [x] 1.2 Add `PlayerCharacterHomebrew` (`{ vault: { definitionId: string; cardInstanceId: string | null }[] }`) to the record type, set `PLAYER_CHARACTER_RECORD_VERSION` to 15, and give new records an empty section
- [x] 1.3 Migrate version 14 to 15 by adding the empty section; test that every other field is equal
- [x] 1.4 Structural validation: require `homebrew`, accept only `vault`, check each entry's shape, that its instance exists with the same definition, and that no other section or entry references it; tests for each rejection
- [x] 1.5 Update the reference record and the fixtures that build records; `pnpm test` passes

## 2. Ownership rules

- [x] 2.1 Add the homebrew references to the Builder's set of card references, so cleanup keeps them; test an edit, a Level lowered and raised, and a class change
- [x] 2.2 Confirm in tests that the assessment ignores the section: a complete build with homebrew cards stays complete with no conflict
- [x] 2.3 A homebrew-owned card chosen for a creation, level-up, or feature-granted Domain Card slot is handed over to the build (`claimHomebrewCard`): entry dropped, same instance, place and marks kept; a card another rules slot holds is still refused as already owned. Tested for the level-up slot; the granted slot was checked in the browser (Prepared); the creation slot shares the helper and has no dedicated test
- [x] 2.4 Command `addHomebrewDomainCard(record, definitionId)`: new Vault instance plus entry, atomic; named errors for unknown card, not a Domain Card, already owned (active or in a hidden Level); tests
- [x] 2.5 Command `removeHomebrewDomainCard(record, instanceId)`: deletes entry and instance; named errors for not homebrew and not in the Vault; tests
- [x] 2.6 Read-time completion: an entry with a null `cardInstanceId` gets a Vault instance, in the pass that applies migrations; idempotent; tests
- [x] 2.7 A derived helper returns the set of homebrew instance IDs for the Sheet

## 3. Transparency for the card runtime

- [x] 3.1 Test that a homebrew card is the same instance a level-up creates (same definition, place, and initial state), and that no file of the card runtime reads the `homebrew` section, so the runtime cannot treat it differently
- [x] 3.2 Test recall (Recall Cost in Stress, Loadout limit, free during a rest) for a homebrew card
- [x] 3.3 Test that a rule counting Loadout cards of a Domain counts a homebrew card (one Touched card). Follows from 3.1; no dedicated test yet — Done 2026-12-02: Splendor-Touched with four homebrew Splendor cards in the Loadout raises the Severe threshold by 3 over three (`lib/player-character-homebrew.test.ts`)
- [x] 3.4 Confirm no file under `resources/cards/definitions/` or `lib/card-runtime/` changed

## 4. Portability

- [x] 4.1 Export includes the section; round-trip test with a homebrew card in the Loadout with a marked use
- [x] 4.2 Loading report lists a `homebrew.vault` entry that names an unknown card, a non-Domain card, or a card already owned, and "Import without this" drops it; tests
- [x] 4.3 Loading a file with a hand-written entry (`cardInstanceId: null`) yields the card in the Vault as homebrew; test
- [x] 4.4 Clone keeps homebrew cards with new instance IDs consistent between `cards` and the section; test

## 5. Sheet: mark and removal

- [x] 5.1 Add copy in English, Spanish, and Brazilian Portuguese: "Add Domain Card", the homebrew statement, "Add to Vault", "Owned", the toasts, the removal control and its confirmation, the filter labels, the empty message; the tag is "Homebrew" in the three languages
- [x] 5.2 `SheetCard` accepts a tag: text at a top corner and the gold outline, without changing the card's size or covering its header; part of the card's accessible name
- [x] 5.3 Pass the homebrew instance IDs to the card panel; mark homebrew cards in the Vault and Loadout carousels and in the manager's lists
- [x] 5.4 Removal control on a homebrew card in the Vault, with a confirmation dialog (`alertdialog`) naming the card; no control in the Loadout or on other cards; toast on removal
- [x] 5.6 "Homebrew" filter in the Vault, offered only when the Vault holds a homebrew card, combined with Domain and Level; test
- [x] 5.7 "Homebrew" tag on a character's entry in the character list, derived from the record; test
- [x] 5.5 Component tests: tag only on homebrew cards, in both zones; removal confirm and cancel; no control for rules cards

## 6. Sheet: add module

- [x] 6.1 "Add Domain Card" control in the Vault tab beside the manager, desktop and phone
- [x] 6.2 Floating module (`FloatingModule`, size `xl`): homebrew statement, filters (Domain pills, Level, type), text search on the name without case or accents, a list with name, Domain, and Level, and the chosen card's complete text
- [x] 6.3 "Add to Vault" per card; owned cards marked and their control reports the reason; module stays open; toast per addition
- [x] 6.4 Empty message when nothing matches; focus inside on open and back to the control on close; keyboard reaches every control; 44 px targets on touch
- [x] 6.5 Wire the container: add and remove commands, commit, toasts, error reporting
- [x] 6.6 Component tests: open, filter by each filter, search by name, add, owned, no match

## 7. Verification

- [x] 7.1 In the browser at 1440 × 900 and 390 × 844: add cards of several Domains, recall one for its Stress, see its controls and attack profiles, remove one; no page scroll and no horizontal overflow. Not walked: using an action and a Long Rest with a homebrew card
- [x] 7.2 In the browser: a Spell added to a character with no Spellcast source and a Domain-counting card on a character without that Domain show what cannot be resolved with its reason and block nothing — Owner verified 2026-11-22 after the reason fix
- [x] 7.3 Export the character, read the `homebrew` section in the file, load it back, and compare — Owner verified 2026-11-22 with «[Prueba] Wizard»
- [x] 7.4 Edit the build in the Builder and return: homebrew cards unchanged — Owner verified 2026-11-22 with «[Prueba] Wizard»
- [x] 7.5 Run `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test`, `pnpm build`, and `openspec validate homebrew-vault-domain-cards --strict`
- [x] 7.6 Update the `dagacorazon-ui-design` skill with the card tag pattern
- [x] 7.7 Owner review of the module and the mark — Owner approved 2026-12-02

## 8. Pending verification

Checks that automated tests cover only in part, or not at all. Each one is done by hand in the browser unless it says otherwise.

- [x] 8.1 Character list: a character with a homebrew card shows the "Homebrew" tag beside its build status, and one without it shows none (component test, and seen in the browser with the 14 generated test characters)
- [x] 8.2 Use an action of a homebrew card in the Loadout that has a cost (for example Book of Ava's Tava's Armor, Spend 1 Hope) and confirm the cost and the toast — Owner verified 2026-11-22 with «[Prueba] Wizard»
- [x] 8.3 Complete a Long Rest with a homebrew card that has a limited use spent, and confirm the use refreshes — Owner verified 2026-11-22 with «[Prueba] Wizard»
- [x] 8.4 Arrange a rest: move a homebrew card between Loadout and Vault for free — Owner verified 2026-11-22 with «[Prueba] Wizard»
- [x] 8.5 Export a character with homebrew cards, read the `homebrew` section in the file, load the file, and compare the copy — Owner verified 2026-11-22 with «[Prueba] Wizard»
- [x] 8.6 Add a line by hand to a file's `homebrew.vault` (`"cardInstanceId": null`), load it, and confirm the card is in the Vault with the tag — Owner verified 2026-11-22 with «[Prueba] Wizard»
- [x] 8.7 Load a file whose `homebrew.vault` names a card that does not exist and confirm the loading report lists it — Owner verified 2026-11-22 with «[Prueba] Wizard»
- [x] 8.8 Edit the build in the Builder (change a level-up Domain Card, lower and raise the Level) and return to the Sheet: homebrew cards, places, and marks unchanged — Owner verified 2026-11-22 with «[Prueba] Wizard»
- [x] 8.9 In the Builder, pick for a level-up slot and for a feature-granted slot (Prepared) a card owned as homebrew: it is listed and marked "Homebrew", it becomes the slot's card, and on the Sheet it keeps its place and marks and loses the tag (covered by tests; not seen in the browser by the owner) — Owner verified 2026-11-22 with «[Prueba] Wizard»
- [x] 8.10 A "Touched" card: with a homebrew card as the fourth card of its Domain in the Loadout, confirm the Touched benefit applies (no dedicated test; task 3.3) — Owner verified 2026-11-22: Splendor-Touched raised the Severe threshold from 23 to 26 with homebrew Splendor cards and dropped back
- [x] 8.11 A Spell added to a character with no Spellcast source: its Spellcast Roll shows what cannot be resolved with the reason and nothing is blocked (task 7.2) — Owner check 2026-11-22 failed: the Spellcast Roll was disabled with the generic "complete the required character selection". Fixed: a dedicated reason (`no-spellcast-trait`) says the character has no Spellcast trait and to roll by hand. Owner re-check pending — Owner re-check passed 2026-11-22
- [x] 8.12 A permanent-Vault card (Vitality, Master of the Craft) added as homebrew: its choice control and the removal control both show on the card in the Vault, the chosen benefits change the Sheet's numbers, and removing the card takes them away (the numbers are covered by tests; the card's controls were not seen in the browser) — Owner verified 2026-11-22: Vitality on «[Prueba] Warrior» (choice, numbers, refusal to leave the Vault) and Master of The Craft on «[Prueba] Bard» (choice and Experience modifiers)
- [x] 8.13 Notorious (cannot be vaulted): added as homebrew it appears among the features, tagged, and can be removed from there — Owner check 2026-11-22: the card is among the features with its tag, but had no removal control. Fixed: the control shows on a homebrew card that cannot be vaulted. Owner re-check pending — Owner re-check passed 2026-12-02
- [x] 8.14 Loadout full: recalling a homebrew card is refused with the same message as any other card — Owner verified 2026-11-22 with «[Prueba] Wizard»
- [x] 8.15 Phone, on a real device: the "+ Card" control, the add module (filters, list, detail above the list), the tag on the card, and the removal confirmation — Owner verified 2026-11-22 on a real phone: one-line control, filters, detail above the list, tag, removal and its confirmation. Noted for the later UI pass: on a phone the Vault card sits under the filters and its removal control needs scrolling inside the card
- [x] 8.16 Keyboard only: open the add module, filter, choose, add, close; focus returns to the add control; the removal dialog starts on "Cancel" — Owner check 2026-12-02: Tab did not reach the Vault tab. Expected: the tab bar is one Tab stop and the arrow keys move between tabs. Owner re-check pending with the arrow keys — Owner re-check passed 2026-12-02 with the arrow keys on the tab bar; every keyboard step passed
- [x] 8.17 The "added" toast covers the add module's close control for a few seconds on a desktop; decide whether to move the toast or accept it — Owner decision 2026-12-02: accepted as it is

## 9. Cards no section vouches for

Found on 2026-11-22: a card written into `cards` by hand, with no entry in `homebrew.vault` and no rules slot, was accepted with no notice, shown with no mark, and deleted by the next build edit. Decided by the owner the same day: loading identifies it and asks whether to keep it as homebrew.

- [x] 9.1 Owner decision: list the card when the file is loaded and offer "Keep as homebrew"
- [x] 9.2 `planCharacterImport` reports every card outside the record's references (`unvouched-card`), for valid and repaired files, and takes the set of cards to keep as homebrew; tests for keep, leave out, per-card choice, other families, and a second copy
- [x] 9.3 Loading report: a "Keep as homebrew" checkbox per keepable card, unmarked by default; the controller makes the plan again with the choice; tests
- [x] 9.4 Report text in English, Spanish, and Brazilian Portuguese
- [x] 9.5 In the browser: load a file with a Domain Card added by hand to `cards`; keep it and confirm the tag on the Sheet; load it again without keeping it — Owner verified 2026-11-22 with «[Prueba] Wizard»
- [x] 9.6 Not covered: a character already in storage with such a card. Decide whether the Sheet should say so — Owner decision 2026-12-02: left as it is; the Sheet shows no notice
- [x] 9.7 The creation step's Level 1 Domain Card list marks a card held as homebrew, like the level-up and granted-card pickers; choosing it hands it over to the build (owner verified the handover 2026-11-22; the mark was added after that check)

## 10. Phone defects found by the owner (2026-11-22)

- [x] 10.1 Vault filters on a phone: the homebrew filter added a third row and left the cards a few pixels tall. The filters fold behind one toggle row up to 900 px; checked at 375 × 812 (card 286 px tall with its removal control in view) and at 1440 × 900 (filters always in view, no toggle)
- [x] 10.2 Manager on a phone: dragging a row showed neighbouring text or a black box behind it. The row is now opaque in every state and on its own layer. Not reproducible in the test browser
- [x] 10.3 Owner check on a real phone: the drag of 10.2 and the folded filters of 10.1 — Owner verified 2026-12-02 on a real phone: the drag is clean and the filters fold
- [x] 10.4 Phone: cards in the Cards, Inventory, and Vault views no longer shrink to the space left under the State block (36 px for an inventory card and 138 px for a Vault card at 390 × 664). The view scrolls vertically as the one scroller and a card is at least 420 px tall (`--spacing-card-min-phone`), at its natural height, with no scroll inside the card. Checked at 390 × 664 (Inventory 420 px, Vault 420–686 px, Cards 677 px, no horizontal overflow, no page scroll) and at 1440 × 900 (unchanged). Belongs to the Sheet layout; recorded here because it was found in this review
- [x] 10.5 Owner check on a real phone: card heights and the vertical scroll of the three views — Owner verified 2026-12-02 on a real phone
- [x] 10.6 Manager stacked (phone): the chosen card's text and move control sit between the Loadout and the Vault instead of under the Vault; a drop that needs Stress brings that control into view. Not seen on a real phone
- [x] 10.7 Owner decision: outside a rest, should dropping a Vault card on the Loadout mark its Recall Cost in Stress at once, or keep asking for the explicit "Recall" press (current) — Owner decision 2026-12-02: keep the explicit "Recall" press; a drop never marks Stress by itself


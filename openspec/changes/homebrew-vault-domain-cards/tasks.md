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
- [ ] 3.3 Test that a rule counting Loadout cards of a Domain counts a homebrew card (one Touched card). Follows from 3.1; no dedicated test yet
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
- [ ] 7.2 In the browser: a Spell added to a character with no Spellcast source and a Domain-counting card on a character without that Domain show what cannot be resolved with its reason and block nothing
- [ ] 7.3 Export the character, read the `homebrew` section in the file, load it back, and compare
- [ ] 7.4 Edit the build in the Builder and return: homebrew cards unchanged
- [x] 7.5 Run `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test`, `pnpm build`, and `openspec validate homebrew-vault-domain-cards --strict`
- [x] 7.6 Update the `dagacorazon-ui-design` skill with the card tag pattern
- [ ] 7.7 Owner review of the module and the mark

## 8. Pending verification

Checks that automated tests cover only in part, or not at all. Each one is done by hand in the browser unless it says otherwise.

- [x] 8.1 Character list: a character with a homebrew card shows the "Homebrew" tag beside its build status, and one without it shows none (component test, and seen in the browser with the 14 generated test characters)
- [ ] 8.2 Use an action of a homebrew card in the Loadout that has a cost (for example Book of Ava's Tava's Armor, Spend 1 Hope) and confirm the cost and the toast
- [ ] 8.3 Complete a Long Rest with a homebrew card that has a limited use spent, and confirm the use refreshes
- [ ] 8.4 Arrange a rest: move a homebrew card between Loadout and Vault for free
- [ ] 8.5 Export a character with homebrew cards, read the `homebrew` section in the file, load the file, and compare the copy
- [ ] 8.6 Add a line by hand to a file's `homebrew.vault` (`"cardInstanceId": null`), load it, and confirm the card is in the Vault with the tag
- [ ] 8.7 Load a file whose `homebrew.vault` names a card that does not exist and confirm the loading report lists it
- [ ] 8.8 Edit the build in the Builder (change a level-up Domain Card, lower and raise the Level) and return to the Sheet: homebrew cards, places, and marks unchanged
- [ ] 8.9 In the Builder, pick for a level-up slot and for a feature-granted slot (Prepared) a card owned as homebrew: it is listed and marked "Homebrew", it becomes the slot's card, and on the Sheet it keeps its place and marks and loses the tag (covered by tests; not seen in the browser by the owner)
- [ ] 8.10 A "Touched" card: with a homebrew card as the fourth card of its Domain in the Loadout, confirm the Touched benefit applies (no dedicated test; task 3.3)
- [ ] 8.11 A Spell added to a character with no Spellcast source: its Spellcast Roll shows what cannot be resolved with the reason and nothing is blocked (task 7.2)
- [ ] 8.12 A permanent-Vault card (Vitality, Master of the Craft) added as homebrew: its choice control and the removal control both show on the card in the Vault, the chosen benefits change the Sheet's numbers, and removing the card takes them away (the numbers are covered by tests; the card's controls were not seen in the browser)
- [ ] 8.13 Notorious (cannot be vaulted): added as homebrew it appears among the features, tagged, and can be removed from there
- [ ] 8.14 Loadout full: recalling a homebrew card is refused with the same message as any other card
- [ ] 8.15 Phone, on a real device: the "+ Card" control, the add module (filters, list, detail above the list), the tag on the card, and the removal confirmation
- [ ] 8.16 Keyboard only: open the add module, filter, choose, add, close; focus returns to the add control; the removal dialog starts on "Cancel"
- [ ] 8.17 The "added" toast covers the add module's close control for a few seconds on a desktop; decide whether to move the toast or accept it

## 9. Cards no section vouches for

Found on 2026-11-22: a card written into `cards` by hand, with no entry in `homebrew.vault` and no rules slot, was accepted with no notice, shown with no mark, and deleted by the next build edit. Decided by the owner the same day: loading identifies it and asks whether to keep it as homebrew.

- [x] 9.1 Owner decision: list the card when the file is loaded and offer "Keep as homebrew"
- [x] 9.2 `planCharacterImport` reports every card outside the record's references (`unvouched-card`), for valid and repaired files, and takes the set of cards to keep as homebrew; tests for keep, leave out, per-card choice, other families, and a second copy
- [x] 9.3 Loading report: a "Keep as homebrew" checkbox per keepable card, unmarked by default; the controller makes the plan again with the choice; tests
- [x] 9.4 Report text in English, Spanish, and Brazilian Portuguese
- [ ] 9.5 In the browser: load a file with a Domain Card added by hand to `cards`; keep it and confirm the tag on the Sheet; load it again without keeping it
- [ ] 9.6 Not covered: a character already in storage with such a card. Decide whether the Sheet should say so

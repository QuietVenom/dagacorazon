## Context

A character record keeps two things apart. The official sections (`creation`, `progression`, `domainGrants`) hold *references*: which card instance answers which rules slot. The `cards` array holds the *instances*: each card's ID, definition, place (Loadout or Vault), and state. Everything that runs a card (the runtime, the Loadout and Vault manager, rests, the Sheet) reads and writes `cards` only.

Three facts of the current code shape this design:

- The Builder removes any instance in `cards` that no section references (`removeUnreferencedMaterializedValues` in `lib/player-character-builder/progression-commands.ts`). A card added by hand to `cards` alone would disappear the next time the build is edited.
- Record validation accepts only a fixed list of top-level keys, so a new section needs a schema version (currently 14).
- The Builder already refuses to pick a Domain Card whose definition is in `cards` (`domain-card-already-owned`).

The owner's requirements: the exception lives in its own `homebrew` section with a `vault` category so it is easy to recognize in the JSON and does not disturb the official structure; cards are added from the Vault through a floating module with filters; added cards work normally in the Loadout; they are visibly tagged as homebrew. Earlier owner notes (2026-11-14 to 2026-11-16) asked that homebrew be marked apart from what is "by the rules" and deferred the question of keeping unknown imported content as homebrew.

## Goals / Non-Goals

**Goals:**
- Add any Domain Card of the catalog to a character's Vault from the Sheet, outside the build rules.
- Keep the card runtime, the Loadout and Vault rules, and every card's mechanics unchanged: a homebrew card is "transparent" to them.
- Keep homebrew apart from the rules-based build in the JSON and on screen.
- Make the section the place where later homebrew additions go.

**Non-Goals:**
- Homebrew of anything else: Subclass, Class, Ancestry, Community cards, equipment, Experiences, statistics. Only the `vault` category exists.
- Cards that are not in the catalog (custom-written cards).
- Keeping as homebrew anything other than a Domain Card that nothing vouches for (decision 7b): unknown cards, cards of other families, and excess over the build rules are still only left out.
- Editing homebrew in the Builder. The Builder preserves the section and does not show it.
- Any change to assessment rules, Level, Domains, or Spellcast sources because of a homebrew card.

## Decisions

### 1. `homebrew.vault` holds references; the instances stay in `cards`

```json
"homebrew": {
  "vault": [
    { "definitionId": "domain.arcana.rune-ward", "cardInstanceId": "0193…" }
  ]
},
"cards": [
  { "id": "0193…", "definitionId": "domain.arcana.rune-ward",
    "location": { "kind": "domain", "zone": "vault" }, "states": {} }
]
```

`homebrew.vault` is the list of Domain Cards the player added outside the rules. The name follows where they arrive; a card listed there may currently sit in the Loadout, because its place is the instance's `location`, as for every card.

Why references and not the whole instance inside `homebrew`:

- It is the pattern every other grant already uses, so "which section vouches for this card" has one answer for all cards.
- The runtime, the manager, rests, recalls, and the Sheet read and write `cards` in many places. Keeping instances there means none of that code changes, which is what makes the feature safe for mechanics that already work.
- Removing all homebrew from a record is deleting the section's entries and their instances; nothing official refers to them.

Alternative considered: store complete instances in `homebrew.vault` and merge them into the runtime's card list on read. Rejected: every writer of `cards` would have to split its result back into two arrays, a wide change with a real risk of a card losing its state.

The entry repeats `definitionId` so the section is readable alone and so a hand-written entry can be completed (decision 5).

### 2. A homebrew card is identified by its entry, not by a flag on the instance

"Is this card homebrew?" is answered by looking for its instance ID in `homebrew.vault`. The instance gets no `homebrew` field. One source of truth, and the instance type shared with the runtime stays as it is. The Sheet receives a derived set of homebrew instance IDs.

### 3. Ownership rules

- A card can be added only if no instance with that definition exists in `cards` or in the hidden-Level store (`dormantProgression.cards`). The second check prevents a duplicate when a hidden Level returns.
- Any Domain Card of the catalog can be added, whatever its Domain or Level.
- Owner decision (2026-11-22), replacing the first design: choosing a homebrew-owned card for a rules slot hands it over to the build. `claimHomebrewCard` (`lib/player-character-card-references.ts`) drops the `homebrew.vault` entry and the slot references the same instance, so place and marks are kept. The first design refused the card as already owned; a character holding as homebrew every card of its Domains then could not complete its build (found with the test characters: School of Knowledge's Prepared offered nothing). The "already owned" rule still applies to a card another rules slot holds. Once handed over the card is an ordinary rules card: clearing the slot deletes it.
- `homebrew.vault` references are added to the Builder's set of card references, so cleanup never removes them. Lowering and raising the Level leaves them alone: they do not belong to a Level.
- The assessment does not read `homebrew`. A homebrew card creates no requirement, satisfies none, and raises no rule conflict.

### 4. Removal is from the Vault, with confirmation

A homebrew card in the Vault has a "Remove" control. It asks for confirmation and then deletes the entry and the instance, with its state. A card in the Loadout is moved to the Vault first (free at any time), so an active card with modes or tokens is never deleted in one press. Cards that are not homebrew have no such control.

A permanent-Vault card (for example Vitality) added as homebrew keeps projecting its ownership effects while owned and stops when removed, as the existing reusable semantics already do.

### 5. Hand-written entries are completed when the record is read

An entry may have `cardInstanceId: null` in a file or a stored value. When a record is read (from storage or from a file), each such entry gets a new instance in the Vault and its ID is written into the entry, in the same pass that applies migrations and before validation; a validated record never holds a null. This makes "add a line to the JSON" work, which the owner named as a reason for the section.

Entries that cannot be accepted are handled by the existing paths, not by new ones: when loading a file, an unknown definition, a card that is not a Domain Card, or a card already owned is listed in the loading report and dropped by "Import without this"; structural validation of a stored record rejects them like any other unknown card reference.

### 6. Schema version 15

Version 14 migrates to 15 by adding `"homebrew": { "vault": [] }`. No other field changes. `homebrew` is an object so further categories can be added later; validation accepts only the `vault` key for now.

### 7. Sheet interface

- **Add control.** In the Vault tab, beside the Loadout and Vault manager, on desktop and phone. Label: "Add Domain Card".
- **Picker.** A `FloatingModule` (size `xl`) titled "Add Domain Card", with an eyebrow "Homebrew" and one sentence saying the card is added outside the build rules. Filters: Domain (pills), Level, type (Ability, Spell, Grimoire), and a text search on the name, without case or accents. Card text is served in English today; when card translations land, the search matches the translated and the English name. The module is a list and a detail, like the Loadout and Vault manager: the list shows each card's name, Domain, and Level; choosing one shows its complete text (the Builder's `DomainCardDetails`) and "Add to Vault". On a phone the detail sits above the list. A card already owned is listed, marked "Owned", and its control reports the reason instead of adding. The module stays open after adding, so several cards can be added in a row, and a toast confirms each one.
- **Mark.** Wherever the Sheet shows a homebrew card (Vault, Loadout carousel, the manager's lists, and the picker's "Owned" rows), the card has a gold outline in place of the dim one and a "Homebrew" tag at its top corner. The tag is text, not color alone. The same word is used in the three languages: it is the term the community uses and the glossary has no other.
- **Vault filter.** The Vault's filters gain a "Homebrew" option, shown only when the Vault holds a homebrew card; it combines with the Domain and Level filters.
- **Character list.** A character with at least one homebrew addition shows the "Homebrew" tag on its entry in the character list. The tag is derived from the record; nothing is stored for it.

All new pieces use the primitives in `components/ui/` and follow the `dagacorazon-ui-design` skill.

### 7a. Found while implementing

- **Notorious cannot be vaulted.** One Domain Card (Grace, Level 10) has a Loadout policy that forbids the Vault and does not count toward the limit. As homebrew it arrives in the Loadout and can be removed from there; every other card follows decision 4.
- **The projection already shows homebrew cards.** The Sheet hides a card whose rules requirement is incomplete; a card with no requirement is always shown. Homebrew cards have none, so nothing changed there.
- **Unreferenced-card cleanup lives in one place.** The Builder's set of card references moved to `lib/player-character-card-references.ts`, shared with validation: `ruleCardReferences` (the build's own sections) and `allCardReferences` (plus homebrew).
- **Import report.** A new entry kind, `homebrew-rejected`, with its text in the three languages.
- **Phone.** The add control shows a short label ("+ Card") in the Vault's control row and keeps its full accessible name.

### 7b. Cards no section vouches for (decided by the owner on 2026-11-22)

A card written into `cards` by hand, with no rules slot and no homebrew entry, used to pass unnoticed: valid, imported with an empty report, shown and usable with no mark, and deleted at the next build edit. The owner decided that loading identifies it and asks.

- `planCharacterImport` now inspects every loaded record, valid or repaired, for cards outside `allCardReferences`. Each becomes a report entry of kind `unvouched-card` that carries the card's instance ID and whether it can be kept (`keepable`).
- Keepable: a Domain Card held only once. Not keepable: other families (the homebrew section holds Domain Cards only) and a second copy of a card.
- The plan takes `keepAsHomebrew`, a set of instance IDs. Kept cards gain their `homebrew.vault` entry and stay as they are; the rest are removed. The controller keeps the file's value and makes the plan again with the player's choice, so what is stored is exactly what one plan produced.
- The report shows a "Keep as homebrew" checkbox per keepable entry, unmarked by default, and the confirm button says what will happen.
- Not covered: a record already in storage with such a card (it can only have arrived before this change). It keeps working and the Builder still removes the card at the next edit. Structural validation is unchanged, so no stored character becomes unreadable.
- The test fixture record carries three such Domain Cards on purpose (a full Loadout for card tests); load tests use `createVouchedTestPlayerCharacterRecord`.

### 8. Commands

Two pure commands beside the existing record commands: add a homebrew Domain Card (definition ID in, record out, or a named error: unknown card, not a Domain Card, already owned) and remove one (instance ID in; error if not homebrew or not in the Vault). The Sheet container calls them and commits the result, like recall and rest moves.

## Risks / Trade-offs

- **A card can be used by a character it was not written for** (a Spell on a character with no Spellcast trait, a card that counts cards of a Domain the character lacks). → The Sheet already shows what it cannot resolve as unavailable with its reason and never blocks an action on context it cannot know. A task verifies those cases in the browser; no rule is added.
- **"Touched" cards and other Loadout counts include homebrew cards.** → Intended: transparency means a card in the Loadout counts as one. Stated in the spec so it is not later read as a defect.
- **Schema bump touches every fixture and the reference record.** → Mechanical; the migration is one added key, covered by a round-trip test.
- **A homebrew character looks rules-complete in lists.** → The build status ignores homebrew by design; the character list shows the "Homebrew" tag beside it.
- **Hand-written entries are completed on read, which writes the record once.** → Same path migrations already use; idempotent after the first read.

## Decided by the owner (2026-11-22)

- The tag word is "Homebrew" in the three languages.
- The Vault has a "Homebrew" filter.
- The character list tags a character that has homebrew content.
- `homebrew.vault` holds references and the instances stay in `cards` (decision 1).

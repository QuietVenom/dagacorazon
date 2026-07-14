## Why

The Builder grants Domain Cards strictly by the rules: only the character's Domains, only up to its Level, one per slot. A table often needs an exception (a GM grants a card for the story, a homebrew campaign hands out special powers), and the project itself needs a fast way to put any card on a character to test its mechanics. Today the only route is editing the build until the rules allow the card, which is slow and changes the character.

This change adds a deliberate, clearly marked exception: the player adds any Domain Card to the Vault by hand, and from there it behaves like any other owned card. It is the first piece of the homebrew support the owner asked for, kept small so later homebrew additions can follow the same shape.

## What Changes

- The character record gains a top-level `homebrew` section with a `vault` list. Each entry names one Domain Card added outside the rules. Nothing in the official sections (`creation`, `progression`, `domainGrants`) changes shape or meaning.
- The record schema moves from version 14 to 15. A version 14 record migrates by gaining an empty `homebrew` section and nothing else.
- A homebrew Domain Card is an ordinary card instance for the card runtime: it starts in the Vault, moves to the Loadout under the same five-card limit and Recall Cost, and runs its actions, states, modifiers, and rest refreshes exactly like a card gained by level-up.
- Homebrew cards never count toward or against the build: the assessment ignores them, the Builder keeps them untouched, and they cannot be the answer to a level-up Domain Card slot.
- The Sheet's Vault gets an "Add Domain Card" control that opens a floating module to search and filter the whole Domain Card catalog and add a card to the Vault.
- Every homebrew card is marked wherever the Sheet shows it: a light gold outline and a "Homebrew" tag on the card. The Vault can be filtered to its homebrew cards, and the character list tags a character that has homebrew content.
- A homebrew card can be removed from the Vault, after a confirmation, with its state.
- Exported character files carry the `homebrew` section, and loading a file keeps it. An entry written by hand with only a card ID is completed when the record is read.

## Capabilities

### New Capabilities
- `player-character-homebrew`: the `homebrew` section of the character record, how homebrew Domain Cards are added, owned, shown, and removed, and how they stay apart from the rules-based build.

### Modified Capabilities
- `player-character-canonical-state`: the canonical record moves to version 15 with the `homebrew` section, and version 14 records migrate to it without other changes.

## Impact

- Record and validation: `lib/player-character-record-types.ts`, `lib/player-character-record-validation.ts`, `lib/player-character-migration.ts`, the reference record, and every fixture that builds a record.
- Builder: `lib/player-character-builder/progression-commands.ts` (homebrew references keep their cards from being cleaned up as unreferenced; a homebrew-owned card cannot be picked for a rules slot).
- Portability: `lib/player-character-transfer.ts` (the `homebrew` section in the acceptance report and repairs).
- New commands for adding and removing a homebrew card, with tests.
- Sheet: `components/character-cards/` (Vault tab control, picker module, tag and outline on the card template, removal), `components/domain-loadout/manager.tsx` (tag in the manager's lists), `components/player-character-container.tsx` (wiring and toasts), copy in English, Spanish, and Brazilian Portuguese.
- No change to card definitions, the card runtime, the dice interface, or any card's mechanics.
- Depends on `character-sheet-revamp` (the Vault tab, the card template, floating modules, and toasts it introduced).

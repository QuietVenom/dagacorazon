## Why

The SRD gives advantage and disadvantage on action and reaction rolls, and 34 card features, every Beastform, and four pieces of equipment name one of them. The dice interface has no control for it: the player adds or subtracts a d6 by hand, and the Vampire with no Feed tokens gets only a notice. The review in `review-card-mechanics-findings` (`findings.md`, "Advantage and disadvantage") listed every case; the owner decided on 2026-12-17 how each group is served.

## What Changes

- The dice interface gains one control on every Duality Roll: none, advantage, or disadvantage. It is always there and always the player's to set. It adds one d6 to the pool and adds it to, or subtracts it from, the total. No other kind of roll offers it.
- A prepared roll names what gave it advantage or disadvantage. Advantage and disadvantage on the same roll cancel one for one, and at most one d6 is rolled.
- **A state the Sheet holds prepares it.** The roll arrives with the control already set, and the player may change it: the Vampire's empty Feed tokens (disadvantage on every Duality Roll), Galapa's Retract switch (disadvantage on every Duality Roll), Shadowhunter's switch (advantage on attack rolls), Elemental Incarnation on Air (advantage on Agility Rolls), and Goblin's Surefooted (a disadvantage does not arrive on an Agility Roll). Each is a declaration by kind of roll, never a branch by card.
- **A card's button sets it.** Reckless, Boost, the Elf's Quick Reactions, Deft Deceiver, and Strategic Approach's attack option apply their cost and put advantage on the Duality Roll being prepared. With no roll being prepared, the press opens the dice interface with the advantage set and waiting, and the roll pressed next takes it. It never fails for the missing roll.
- Strategic Approach offers its three options as one choice, so that the attack option can set the advantage.
- Every other case stays the player's choice at the roll, with the control: ancestries, communities, Beastform advantages, and the cards whose reason is a fact of the scene.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `global-dice-interface`: a Duality Roll offers the advantage and disadvantage control, rolls its d6, and shows it in the result.
- `sheet-roll-bonuses`: the module that decides what a prepared roll receives also decides the advantage or disadvantage it arrives with, from declared state.
- `character-card-feature-runtime`: an action may declare that it gives advantage or disadvantage to a roll; it joins the roll being prepared or waits for the next one.

## Impact

- Dice: `components/dice-roller/` (panel, controller), the visual throw, the roll result and its history.
- Rolls: `lib/roll-bonuses.ts`, `lib/sheet-rolls.ts`, `lib/card-runtime/contracts.ts`, `lib/card-runtime/action-steps.ts`, `components/player-character-container.tsx`.
- Declarations: `lib/card-types/features.ts`, `lib/card-validation/`, the curation manifests of the ten cards, `pnpm cards:generate`.
- Text: the control's labels and the new option labels in English, Spanish, and Brazilian Portuguese, through the translation pipeline.
- `AGENTS.md`: the rule for advantage and disadvantage. `player-character-transformations` still says the Vampire's disadvantage is only a notice; that requirement is being rewritten by `review-card-mechanics-findings`, so its sentence is updated in the main spec after that change is archived (task 5.3).
- No change to a stored character: nothing about a roll is saved.

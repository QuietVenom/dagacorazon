## Why

What a roll receives is decided in several places, each written on its own, and they do not agree. The owner's check on a Demigod with Bolt Beacon (2026-12-16) showed that the numbers reaching the dice were mostly right while the Sheet described them wrongly. Two sweeps with seven independent readers (2026-12-16; four reading, three refuting and re-reading, most claims run against the real functions) then found that the fault is wider than three missing bonuses: the same character gets a different roll depending on which control prepared it.

Confirmed by running the code, with official content that reaches each one:

- A Spellcast Roll that can damage a target never takes the bonus to attack rolls; neither does the Companion's Attack. The Companion's damage takes no damage bonus and no Proficiency for damage.
- Proficiency raised by a card (Deadly Focus, Transcendence) reaches weapons and the Companion and not a card's own rolls: Bolt Beacon stays at 2d8 with Proficiency 3. All 22 references to Proficiency in card definitions are affected.
- Overwhelming Aura, once on, makes stat resolution recurse until the stack overflows. It is the same ordering problem as the line above.
- Dice a rule adds to another damage roll (Chokehold, Spellcharge, Twilight Toll) are prepared as their own damage roll and take the damage bonus a second time.
- A Legendary or Mythic Beastform's "+6 / +9 bonus to damage rolls" lives inside the form's attack and reaches no other damage.
- The same Experience pressed twice is added twice and costs 2 Hope; preparing another roll drops an Experience whose Hope was spent.
- The card shows "d12 + d12" for a roll that opens with +6; the breakdown lists stats instead of rolls and has no unarmed row, which a requirement in force already asks for.

## What Changes

- One module answers what a prepared roll receives, by what the roll declares: a Duality Roll (always the bonus to every roll; the attack bonus when it is an attack; the Spellcast bonus when it is a Spellcast Roll) and a damage roll (its type, whether its dice use Proficiency, and whether it is the character's own damage). It returns a total and named parts. Every producer and every display reads it.
- A card's Spellcast Roll **declares** its kind, Spellcast Roll or Spellcast Roll (Attack), and the player sees the name. The declaration is required, so a new card cannot leave it out. It is not derived: five candidate signals were tested against all 76 Spellcast Rolls and none matches the official text.
- Dice a rule adds to another roll, and a created creature's damage, are Feature Rolls, which receive nothing: Chokehold, Spellcharge, Twilight Toll, Create Construct.
- A card's rolls use the same resolved Proficiency as a weapon's. Stat resolution no longer recurses when a stat is set from the Spellcast trait.
- The Companion's Attack is a Spellcast attack; its damage is prepared like a weapon's, with its damage type.
- A Beastform's bonus to damage rolls is a damage bonus while the form lasts.
- A card's always-on bonus to a weapon's damage is declared with a weapon scope (Body Basher, Cruel Precision), as equipment already does.
- The Sheet shows what the dice will receive: the card's preview, the breakdown's Rolls section by kind of roll with an unarmed row and the Companion's rows, and the Companion's panel with its numbers.
- The unarmed attack, a card feature that works as a weapon, and Ground Pound offer an Attack Roll; a free trait is chosen in the dice interface.
- A bonus can be the current value of a card's own die: Unstoppable and Wild Surge; Force of Nature is a damage bonus while on.
- One test builds a character with every bonus and asserts every roll the Sheet prepares; a source check keeps roll stats from being read outside the module.

No stored data changes. No roll is resolved and no result is read. The owner's rulings of 2026-12-16 are in `decisiones.md` and `AGENTS.md`.

## Capabilities

### New Capabilities
- `sheet-roll-bonuses`: what each kind of prepared roll receives, what a roll declares for it, the single place that decides it, and how the Sheet names it.

### Modified Capabilities
- `character-sheet-layout`: "Every derived number can show where it comes from" (the Rolls section lists what each kind of roll receives, and the Companion's rows), "Roll bonuses are declared once and named where they apply" (the unarmed attack plate).
- `ranger-companion-character-state`: "Companion rolls never imply external resolution" (the Attack's attack bonus and the damage's bonuses). This requirement is also modified by `review-card-mechanics-findings`, which is archived first.

## Impact

- New `lib/roll-bonuses.ts` (stats only, no import from the card runtime) and a card-aware part under `lib/card-runtime/`; their tests; one matrix test; one source check.
- `lib/card-runtime/evaluation.ts`, `action-steps.ts`, `passive-effects.ts`, `attack-profiles.ts`, `beastforms.ts`; `lib/player-character.ts`; `lib/ranger-companion.ts`; `lib/sheet-rolls.ts`; `lib/beastform-catalog.ts`.
- Card types, validation, and curation manifests: `attack` on the 76 Spellcast Rolls, the added-dice and other-source declarations, two new rolls (Telekinesis, Ice Spike), the two weapon-scoped bonuses; regenerated definitions. Labels for the two new rolls in three languages.
- `components/player-character-sheet/action-modules.tsx`, `breakdown-module.tsx`, `components/character-cards/action-control.tsx`, `ranger-companion-panel.tsx`, the dice interface controller; copy in three languages; `.codex/skills/dagacorazon-ui-design/references/components.md`.
- `AGENTS.md`; `review-card-mechanics-findings/findings.md` (D12 to D15 point here).
- Numbers that change for a player are listed in `design.md`, "What changes at the table".

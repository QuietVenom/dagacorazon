## Context

A roll reaches the dice interface as a `CardRollRequest` (`lib/card-runtime/contracts.ts`): dice, a modifier, and the bonuses that make it up. `lib/roll-bonuses.ts` is the one place that decides what a roll of a given kind receives. A roll that holds only a bonus (`bonusOnly`, an Experience pressed with nothing prepared) waits in the interface, and the Duality Roll pressed next takes it (`mergePreparedRoll`, `applyRollBonus` in `lib/sheet-rolls.ts`).

SRD, "Advantage & Disadvantage": a d6 rolled with the pool and added to or subtracted from the total, on an action or reaction roll; the two cancel one for one in the same pool; an ally's Help an Ally die is separate and stacks.

Owner, 2026-12-17: the manual control is required; a state the Sheet holds prepares the roll; a card's button sets the advantage and, with no roll prepared, opens the interface with it set and only the roll missing.

## Goals / Non-Goals

**Goals:**
- One control for advantage and disadvantage on every Duality Roll, the player's to set at any time.
- Rolls that arrive prepared from declared state, and buttons that set it, both named with their source.
- Declarations any card can make; no card named in code.

**Non-Goals:**
- Advantage or disadvantage on a roll someone else makes (attacks against the character, allies' rolls).
- The die a character rolls for Help an Ally, or its size (Epic Poetry, Enchanted Aid, Household Friend). The generic dice roll it.
- Knowing what a roll is for. "Rolls to intimidate" stays the player's choice.
- Dice a card adds to damage (Boost's d10, Strategic Approach's d8): they stay text.
- Reminding the player of a Beastform's advantages inside the dice interface.

## Decisions

**1. A roll carries its edges; the control shows their sum.**
`CardRollRequest` gains `edges?: Array<{ id; label; edge: "advantage" | "disadvantage" }>`. The roll's net is the count of one minus the other: above zero is advantage, below is disadvantage, zero is none. At most one d6 is ever rolled, as the SRD says. The control arrives on the net and the interface names each source under it, as it names bonuses. When the player moves the control, their position is what is rolled; the sources stay listed so the player sees what was replaced.
Alternative: a plain number of extra d6. Rejected: the SRD never rolls two, and a named source is how every other number on a roll is shown.

**2. The die is part of the pool.**
The d6 is a real die of the throw with its own tone (`advantage`, `disadvantage`) so it is told apart from the Duality Dice; the request keeps its two dice and the attempt adds the third. It does not take part in Hope or Fear, or in a critical. The result shows it in the breakdown with its sign and value. The control is offered for the Duality Roll being prepared and for the panel's own Duality button, never for a damage or feature roll. It returns to none after each roll, and when the player edits the dice of a prepared roll, which makes the roll manual.

**3. State-prepared edges are stats, read where roll bonuses are read.**
A source is an ordinary `statModifier` with its usual `condition`, on one of four stats: `rollEdge` (every Duality Roll), `attackRollEdge` (Attack Rolls and Spellcast Rolls (Attack)), `agilityRollEdge` (rolls made with Agility), each +1 for advantage and −1 for disadvantage, and `agilityRollIgnoresDisadvantage`. No new passive mechanic is needed, a source is named like every other modifier, and equipment can declare one later. `lib/roll-bonuses.ts` is the only reader (`dualityRollEdges`, `netRollEdge`); the test that guards the roll bonus stats guards these too. A trait-scoped stat exists for Agility alone, the only trait a card names; another trait gets its stat when a card needs it.
Every sender of a roll passes it through `withRollEdges` (`lib/sheet-rolls.ts`): the Sheet's trait, attack, and Experience rolls, a card's roll, the Ranger Companion's. A source scoped to a trait travels with the roll and counts only while the roll is made with that trait, so it follows the trait or the Spellcast source picked in the dice interface.
The Vampire's Feed keeps `whenEmpty: "rollDisadvantage"` on its tracker: that declaration is already the rule, and the runtime reads it as −1 on `rollEdge` while the tracker is at 0. No second declaration is added to the card.

| Card | Declaration | Reaches |
| --- | --- | --- |
| Vampire, Feed | `whenEmpty: "rollDisadvantage"` (exists) | every Duality Roll |
| Galapa, Retract | `rollEdge` −1 while the Retracted switch is on | every Duality Roll |
| Shadowhunter | `attackRollEdge` +1 while its switch is on | Attack Roll, Spellcast Roll (Attack) |
| Elemental Incarnation | `agilityRollEdge` +1 while Channeling is Air | rolls made with Agility |
| Goblin, Surefooted | `agilityRollIgnoresDisadvantage` +1 | rolls made with Agility |

Galapa's text says "action rolls" and the Vampire's "action and reaction rolls". The Sheet cannot tell a reaction roll apart, so Retract reaches every Duality Roll and the player removes it for a reaction, the ruling already made for Wild Surge.

"Agility Rolls" (Elemental Incarnation on Air, Surefooted) is every Duality Roll the Sheet prepares with Agility as its trait: the Agility button, an attack with an Agility weapon, the unarmed attack or a card's attack with Agility picked, a Spellcast Roll made with Agility (owner, 2026-12-17).

**4. A button's edge joins the roll being prepared, or waits.**
An action mechanic `rollEdge` (an active step with `edge`) is a roll-changing step. The runtime applies the action's cost and returns the edge. The container adds it to the Duality Roll being prepared; with none, it prepares a roll that holds only the edge, exactly as an Experience does, and opens the interface. The roll pressed next takes it. The action is never unavailable for the missing roll. Pressing twice adds two; the player corrects it with the control, as with an Experience.
The owner's other option, an error until a roll is prepared, is not taken: the Sheet's rule is that an action never fails for a roll the app did not record.
The edge joins whatever Duality Roll is being prepared. Reckless says "an attack"; the Sheet does not refuse it on a Trait Roll, because the player may attack with a roll made by hand or allowed by the GM.

**5. Strategic Approach becomes a choice.**
Its action declares three alternatives (one is picked): the attack with advantage, which carries the `rollEdge` step; clearing a Stress on an ally and adding a d8 to the damage, which change nothing the Sheet holds. Every alternative spends the token.

**6. Text.**
Advantage and disadvantage are glossary terms; the control's labels and the three option labels go through the translation pipeline.

## Risks / Trade-offs

- A prepared disadvantage the player does not want (a reaction roll while Retracted) → the control is one press away and the source is named.
- A seventh physical die in the throw → check the visual limit the dice interface declares and the phone layout; with reduced motion or a visual failure the d6 is rolled like the rest.
- An edge-only roll left waiting and forgotten → it is visible in the open interface and cleared with the dice, like a waiting Experience.

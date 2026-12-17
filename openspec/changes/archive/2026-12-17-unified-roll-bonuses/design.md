## Context

Two sweeps on 2026-12-16. Sweep 1: four independent readers (roll producers and displays in code; every bonus source in 710 card, equipment, and Beastform texts; the SRD's definitions of each roll; an adversarial review of the first version of this plan). Sweep 2: one reader tried to refute the code claims by running the real functions, one classified all 76 Spellcast Rolls and 39 Damage Rolls from the official text without seeing the first reading, one built a matrix of every bonus source against every roll. The probes are not in the repository; each confirmed case becomes a test here.

What the readers agree on:

| Fault | Evidence | Reach |
| --- | --- | --- |
| A Spellcast Roll that can damage takes no attack bonus | No Mercy: Bolt Beacon +3, expected +4 (`action-steps.ts:249-276`) | 19 spells |
| Companion Attack takes no attack bonus; its damage takes nothing but the Proficiency stat | everything on: 3d6+0, expected 4d6+16 (`ranger-companion.ts:641-673`) | every Ranger with a Companion |
| Card-raised Proficiency does not reach card rolls | Deadly Focus on: Bolt Beacon 2d8, Long Tongue 2d12 (`evaluation.ts:425`) | 22 Proficiency references |
| Overwhelming Aura on overflows the stack in stat resolution | `presence` set from `spellcastTrait`; `evaluation.ts:211` defers only `trait` references | live; the Sheet resolves on every render. Reproduced by a probe, not seen in the app |
| Added dice take the damage bonus again | Gifted: Chokehold 2d6+1, Spellcharge, Twilight Toll (`action-steps.ts:239-245`) | 3 cards |
| A Beastform's bonus to damage rolls reaches only its attack | Legendary Beast: Drakona's breath +0 (`beastform-catalog.ts:188`) | 2 form tiers |
| Experience added twice; dropped after its Hope was spent; alone, without the every-roll bonus | `sheet-rolls.ts:155-202`, `sheet.tsx:215-236` | every character |
| Card preview and breakdown show less than the dice receive; no unarmed row | `action-control.tsx:206-253`, `breakdown-module.tsx:255-365` | every character |

Found dormant (true in code, no official content reaches it): weapon-scoped attack effects ignore their switch, range, and `valueStat` (`player-character.ts:435-442`); a multi-die weapon shows `3d6+1` and rolls `6d6+1`; only the first roll request of an action is forwarded.

Found correct: nothing is counted twice between the five stats on any path; the Spellcast source swap keeps every other bonus; no Vault card or unequipped item leaks a bonus; every plate matches its request; Sage-Touched's doubled roll takes the every-roll bonus once.

SRD, quoted: "An attack roll is an action roll intended to inflict harm" (`combat-and-attacking.md:84`); "A Spellcast Roll that can damage a target is also considered an attack roll" (`flow-and-actions.md:248`); "they gain any benefits that would normally only apply to you… their damage roll uses your Proficiency and their damage die" (`ranger.md:143-146`); "+6 bonus to damage rolls" (`druid.md:306`). The SRD does not say whether an unscoped bonus to damage rolls applies to damage with no attack, nor whose roll a construct's damage is: `decisiones.md` 4.

## Goals / Non-Goals

**Goals:** the same character gets the same roll from every control; every roll declares what the module needs to decide; the Sheet shows what the dice receive; a missing bonus fails a test.

**Non-Goals:** resolving a roll or reading its result; bonuses on a roll assembled by hand; linking a completed roll to a card's `rollModifier` action (five actions never link today, recorded in `review-card-mechanics-findings`); situational bonuses, which stay as text (Force of Nature, Wild Surge, Rage Up, the potions); advantage; loot relics; Beastform features without a declared roll (Trample, Demolish).

## Decisions

1. **Two files, one rule.** `lib/roll-bonuses.ts` is a leaf: it takes resolved stats and a description of the roll and returns `{ total, parts }`, each part with its value and source. It imports nothing from the card runtime, because `player-character.ts` → module → `passive-effects.ts` → `evaluation.ts` → `player-character.ts` is a real cycle that breaks catalog loading (simulated by a reader). The card-aware part (Proficiency for damage, weapon-scoped card bonuses) lives in `lib/card-runtime/` and is passed in by the caller.
   - Duality: `{ attack, spellcast }` → every-roll bonus; attack bonus when `attack`; Spellcast bonus when `spellcast`.
   - Damage: `{ damageType, usesProficiency, origin }`, `origin` being `own`, `addedDice`, or `otherSource` → damage bonus and physical bonus for `own` only; dice count from Proficiency plus Proficiency for damage when `usesProficiency`.
   - Weapon-scoped bonuses (equipment today, two cards with decision 8) are resolved once per weapon and returned as named parts, for attack and damage alike, honoring the switch, the range, and `valueStat`. This closes the dormant difference and replaces the breakdown's generic "Equipment" line.
   - The module returns parts with values, so the dice interface and the breakdown name them; `modifierSources` without values is retired.
   - The five roll stats are always available in the projection. The module treats an unavailable one as zero in one place; the four different guards in the producers go.

2. **A Spellcast Roll declares `attack`.** A required Boolean on every `roll` mechanic of type `spellcast`; validation fails without it. The curation helper takes it, so the 76 are set in the manifests and the generator. Tested signals and why each fails, from the blind classification: a Damage Roll in the same feature (Wall of Flame false positive, Encore false negative, cannot split Telekinesis or Ice Spike); no declared Difficulty (20 false positives); an attack profile (18 false negatives); "Spellcast Roll against" in the text (15 false positives). A check in `lib/card-declared-rules.test.ts` keeps the declaration honest in one direction: a feature that declares a Damage Roll of origin `own` and a Spellcast Roll declares at least one of them an attack, or states the reason in a `notAttackReason` the test reads.
   Telekinesis and Ice Spike gain a second declared roll for their attack use, because one roll cannot be both.
   *Alternative:* derive it and list exceptions. Rejected: the exceptions are a list of cards.

3. **A damage roll declares its origin.** Default `own`. `addedDice` for dice a rule adds to another damage roll: prepared without damage bonuses and without a damage type, named as extra dice. `otherSource` for damage dealt by something the feature creates and controls. This replaces the unconditional `damageRolls` add at `action-steps.ts:239-245`.

4. **Card rolls use the Sheet's Proficiency.** `evaluateCardNumericExpression` resolves `level`, `proficiency`, and tier with the card-aware stats when the caller is preparing a roll or a display, and stat resolution defers a stat modifier whose value references `spellcastTrait`, `proficiency`, or another derived stat, as it already defers `trait` references. Both are the same ordering problem: the card-unaware fallback was a guard against recursion, and Overwhelming Aura is the case that guard missed. A test resolves stats with every catalog card's states switched on, one card at a time, and fails on a throw.

5. **The Companion follows the weapon.** Attack: Duality with `attack` and `spellcast`. Damage: `own`, the Companion's damage type, `usesProficiency`. The executor's `cards` input widens to what the card-aware part needs. The copy of the rule added for D10 is deleted.

6. **A Beastform's damage bonus is a stat while the form lasts.** The catalog's `composition.damageBonus` is projected as a damage bonus with the form as its source and is no longer folded into the attack string, so the form's own plate shows the same total with the bonus named, and every other damage of the character receives it.

7. **Attacks rolled from the Traits keep their Trait button.** The unarmed plate and a card's weapon-like Damage Roll show a line with the bonus to attack rolls and its sources when it is not zero. The Trait button does not change: it cannot know the roll is an attack, and the owner decided those attacks are rolled from the Traits.

8. **A card's weapon-scoped damage bonus is declared like equipment's.** A card `statModifier` on `damageRolls` takes the weapon scope, `withinRange`, and a value from a trait that equipment effects already have. Body Basher and Cruel Precision use it.

9. **An Experience is a bonus on the next roll, once.** The prepared roll keeps a set of Experience IDs: pressing one already there does nothing and spends nothing. A pending Experience moves to whatever Duality Roll is prepared next and stays until that roll is made or the player removes it; preparing a damage roll leaves it pending. A roll prepared from an Experience alone takes the every-roll bonus. The requirement in force says such a roll carries "only that modifier"; it is modified.

10. **A card previews with the runtime's dry run.** `getCardActionAvailability` already executes the action without committing. The preview prints that result's roll requests. With several Spellcast sources it uses the recommended one, as the dice interface will, and omits the trait only on a tie. When the dry run fails for a cost or a spent use, the preview is prepared without the failing step, so an unavailable action still shows its roll. The component computes no count, die, or modifier.

11. **The breakdown shows rolls.** Five rows by kind (action and reaction, attack, Spellcast, damage, physical damage), each listing every part a roll of that kind receives; a line for Spellcast Rolls that are attacks; Proficiency for damage named in the damage rows. Below: each weapon's or the Beastform's attack and damage, the unarmed damage, the Companion's Command, Attack, and damage. All from the module's parts.

12. **The Companion panel shows its numbers.** Command and Attack as plates with their modifier, damage with its dice and bonus, each bonus named beneath, following the weapon plates of the Action module.

13. **Tests carry the rule.** A matrix test builds one character with +1 from every source and asserts each producer's request. A characterization test recorded before the refactor pins today's totals for the cases that must not change. The source check scans member access to the five stats (`\.(actionRolls|attackRolls|spellcastRolls|damageRolls|physicalDamageRolls)\b`) outside the module and the projection, and is written first so it is seen failing.

14. **Order.** Characterization and the failing source check; the resolver fix (decision 4) with its tests, because every later number depends on it; the module with producers moved behind unchanged totals; declarations and regenerated definitions; the new bonuses, each with a failing test; displays; documents.

## What changes at the table

| Who | Today | After |
| --- | --- | --- |
| A caster with No Mercy or Blade-Touched | attack spells without +1 / +2 | with it |
| A Ranger | Companion Attack without attack bonuses; damage Xd | Attack with them; damage with every damage bonus and Proficiency for damage |
| Deadly Focus, Transcendence | card damage one die short | full |
| Gifted, Frenzy, Adrenaline with Chokehold, Spellcharge, Twilight Toll | bonus counted on the extra dice | not counted |
| Create Construct | construct's damage takes the character's bonuses | does not |
| Legendary or Mythic Beastform | +6 / +9 on the form's attack only | on all the character's damage |
| Body Basher, Cruel Precision | by hand | on the weapon's plate |
| Any character | Experience twice costs 2 Hope; lost on a new roll | once; kept until rolled |

## Risks / Trade-offs

- Changing how stats defer references can move a number that is right today → the characterization test covers every stat of the test characters, and the one-card-at-a-time test covers every catalog card.
- 76 hand-set declarations can be wrong → two independent readings already agree on 68; the seven disputed and the two split rows are the owner's (`decisiones.md` 2); the declared-rules check catches a damaging spell left unmarked.
- The change is large → it is one rule, and splitting it would ship producers that disagree again. The displays (decisions 10 to 12) are the last group and can be reviewed apart.
- The Companion's damage grows → approved by the owner on 2026-12-16; named under its plate.

## Owner rulings (2026-12-16)

The owner answered `decisiones.md` one by one. Where a ruling differs from a decision above, the ruling holds:

- **Decision 2:** the declaration is a kind with a name the player sees: Spellcast Roll and Spellcast Roll (Attack). No `notAttackReason`, and the kind says nothing about damage. The table of the 76 is in `decisiones.md` 2.
- **Decision 3 is withdrawn.** There is no `origin` on a damage roll. The existing Feature Roll already receives nothing: Chokehold, Spellcharge, Twilight Toll, and Create Construct's damage are re-declared as Feature Rolls. Wall of Flame and Rune Circle stay Damage Rolls.
- **Decision 7 is replaced:** the unarmed attack, Elemental Breath, Long Tongue, Fangs, and Ground Pound get an Attack Roll. A new `rollType: "attack"` use on card rolls with a stated trait, or a free trait chosen in the dice interface with the same selector the Spellcast source uses.
- **Decision 9 is withdrawn:** Experiences do not change.
- **New:** a numeric expression can read the current value of a step die of its feature. Unstoppable (damage) and Wild Surge (every Duality Roll, re-declared with a switch and a step die) use it. Force of Nature is a damage bonus while its switch is on.
- A second roll prepared while one waits replaces it, as today.

## Open Questions

None.

# Findings register

Verified 2026-12-15 by three read-only agents told to refute each claim, against `resources/cards/definitions/`, the SRD under `content/daggerheart-srd/v1.0/`, the runtime, `AGENTS.md`, and the specs in force. The nine defects were then re-read by the orchestrator in the definitions and components. Nothing was run in the app.

Sources of the claims: the scout reports of stages 2 to 10 and the lists given to the owner at stages 7 to 10.

| Verdict | Count |
| --- | --- |
| Defect | 9 (+2 from the stage 11 intake) |
| Owner decision | 25 (+4 noticed by a verifier, not by a scout) |
| Checked by the owner and the orchestrator against the SRD 2.0 PDF, outside this register | 1 |
| By design | 55 |
| Not reproduced (the claim was wrong) | 22 |
| Total claims | 112 |

Facts that settle many claims:

- A trigger-reading condition never blocks (`lib/card-runtime/evaluation.ts:569-650`).
- An input below its minimum or above its maximum is rejected (`lib/card-runtime/actions.ts:70-77`). `minimum: 1` on "any number" only stops a press that spends nothing.
- A Hope gain stops at the maximum and never fails (`lib/player-resource.ts`).
- A rest "clear" returns a state to its declared default (`lib/card-runtime/lifecycle.ts`).
- Redundant actions are removed by derivation (`lib/card-switches.ts`): a declared action may never be shown.
- English action labels are built from the action ID (`lib/card-labels.ts`); Spanish and Portuguese labels are written by hand.
- `deriveCardAttackProfiles` has no caller outside tests: no attack-profile label is shown anywhere.
- SRD maximums: 6 Hope, 12 Stress, 12 Fear. SRD rounding: up unless stated.

## Defects (each reviewed by the owner before it is fixed; see `revision-9-casos.md`)

Owner, 2026-12-16: all eleven approved as proposed. D3 offers the roll only and does not leave Wolf Form. D6 renames the counter. D7 names the rolls by the Reaction's result.

| ID | Card or surface | What is wrong | Evidence | Reported before |
| --- | --- | --- | --- | --- |
| D1 | Share The Burden (`domain.grace.share-the-burden`) | The Stress input's maximum is Hope `remainingCapacity`: at 6/6 Hope the card cannot be used; at 5/6 only 1 Stress | `domain-grace.json`, input `stress`; SRD `grace.md:108` "Transfer any number of their marked Stress to you, then gain a Hope for each" | Yes, stage 9 |
| D2 | Clarity of Nature (`subclass.druid.warden-of-renewal.foundation`) | `self-clear` is a selected value 0 to 12; the SRD total is the Instinct | `subclasses.json`; `druid.md:92-95` | No |
| D3 | Howling Rampage (`transformation.werewolf`) | States its own damage and offers no roll (`manual`, no mechanics) | `transformations.json`; card text "Roll a number of d20s equal to your tier"; rule in `AGENTS.md` (Firbolg's Charge) | No |
| D4 | Regeneration (same Druid card) | Control "Regenerate Ally"; the rule says "a creature" | action `regenerate-ally`; `druid.md:96` | Yes, stage 7 |
| D5 | Wings of Light (`subclass.seraph.winged-sentinel.foundation`) | Control "Carry Ally"; the rule says "another willing creature" | action `carry-ally`; `seraph.md:70-71` | No |
| D6 | Wild Surge (`domain.sage.wild-surge`) | Counter and use both labelled "Wild Surge" | states `wild-surge`, `wild-surge-use` | No |
| D7 | Stunning Sunlight (`domain.splendor.stunning-sunlight`) | Damage Rolls named "Three/Four Target"; they are 3d20+3 (Reaction succeeded) and 4d20+5 (failed) | action IDs; `splendor.md` | Yes, stage 10 |
| D8 | Vault Domain filter | Prints the stored English Domain name in every language | `components/character-cards/panel.tsx:361` `label: domain as string`; `domainCopy` has the translations | Yes, stage 8 |
| D9 | Rules text on the Sheet | Markdown printed as source ("- *Fire:*", "> **Tip:**") | `components/character-cards/sheet-card.tsx:360`; the Builder renders the same field with `ReactMarkdown` | Yes, stage 7 |
| D10 | Ranger Companion, Command and Attack rolls | The roll adds the Spellcast trait and the Experience only; it omits `actionRolls` and `spellcastRolls`, which every other Spellcast Roll the Sheet prepares adds | `lib/ranger-companion.ts:639-646`; `lib/card-runtime/action-steps.ts:228-275`; `AGENTS.md` ("added once to each Duality Roll the Sheet prepares"). From the stage 11 intake | No |
| D11 | Companion options in the level-up interface | Portuguese `à sua escolha` reads as the companion's choice; `confortá-lo` agrees with a male reader; `Punto de vida` / `Ponto de vida` in lowercase in Spanish and Portuguese | `components/player-character-builder/level-up-copy.ts:354-419`; glossary `Ponto de Vida`. From the stage 11 intake | No |

## Owner decisions

Each is a real difference whose answer is a choice. The questions and options are in `decisiones-29.md` (temporary, Spanish); O9 and O10 are one question there.

| ID | Card | Difference | Reported before |
| --- | --- | --- | --- |
| O1 | Wild Surge | Die starts at 0 (SRD: 1); the spec in force says 0 to 6 | Yes |
| O2 | Wild Surge | The extra Stress when the form drops has no control | Yes |
| O3 | Conjure Swarm, Force of Nature | "Mark a Stress to…" is a button apart from the switch; Shield Aura charges it from the switch | No |
| O4 | Force of Nature | +10 damage while Transformed is text; Frenzy projects its +10 | No |
| O5 | Ground Pound | Damage typed physical (adds Combat Training); the SRD gives no type | Yes |
| O6 | Unbreakable | Its unconditional move to the Vault is by hand | No |
| O7 | Body Basher | Strength bonus on Melee weapons is text; its `manualReason` says shared controls handle it, and none does | No |
| O8 | Champion's Edge | One press, 1 Hope, one option; nothing enforces 3 Hope or distinct options | Yes |
| O9 | Never Upstaged | Token cap of 25, recorded as temporary | Yes |
| O10 | Never Upstaged | Partial spend; the SRD clears all tokens | Yes |
| O11 | Uncanny Disguise, Invisibility, Spellcharge, Midnight Spirit, Restoration | Minimum 1 from the Spellcast trait; the spec requires it, `AGENTS.md` names only Thorn Skin and Banish | Partly |
| O12 | Preservation Blast | Dice count is the Spellcast trait with no minimum: at 0 the roll fails without a named reason | No |
| O13 | Chokehold | Offers a 2d6 Damage Roll for the attacker's extra damage; the spec approves it, `AGENTS.md` keeps added dice as text | No |
| O14 | Attack profiles (Telekinetic Throw, Spirit, Power Push, Ice Spike, Fangs, Elemental Breath, Long Tongue) | Labels have no text key; no surface shows a profile | Partly |
| O15 | Spirit Weapon | Its profile states a Spellcast trait and Magical damage the SRD sentence does not | No |
| O16 | English control labels | Built from IDs: "Champions Edge", "Use Clarity Of Nature", "Hp" | No |
| O17 | Touched cards and Enrapture | The use is labelled by its effect, not the card's name | No |
| O18 | Transcendence | Two trait picks count as two benefits; the no-repeat check is a branch by card ID | No |
| O19 | Martial Preparation | The granted Slayer Die counts against the pool's capacity; the SRD is silent | No |
| O20 | Adept | A separate 1 to 10 number stands for the Experience modifier the Sheet already holds | No |
| O21 | Shadow Stepper, Vanishing Act | Own Cloaked states beside the class's Cloaked; a rest clear the SRD does not state | No |
| O22 | Wings of Light | Flying clears on a rest; not in the SRD | No |
| O23 | Rally | Rolling the die marks the once-per-session use; the SRD separates giving the dice from spending one | No |
| O24 | Vampire's Feed | "Mark a Stress to feed" has no button | No |
| O25 | Mass Disguise | Countdown (8) is text; the GM ticks it. By design today; listed because it was reported | Yes |

Closed by the owner's rulings of 2026-12-16 (change `unified-roll-bonuses`, implemented): O1 (Wild Surge rebuilt as a switch with a d6 starting at 1), O2 (the extra Stress stays in the text), O4 (Force of Nature +10 to every Damage Roll while transformed), O5 (Ground Pound stays physical and offers its Attack Roll with Strength), O7 (Body Basher adds Strength to Melee weapons), O13 (Chokehold's dice are a Feature Roll). `decisiones-29.md` was re-read against those rulings the same day: O14 and O15 changed, because the six features now offer their Attack Roll and Damage Roll and no screen reads a profile; O11's recommendation changed to the literal reading, after the ruling that a trait of 0 or less adds nothing.

Noticed by a verifier, outside the scouts' notes; O26 and O27 re-read in the definitions:

| ID | Card | Difference |
| --- | --- | --- |
| O26 | Splintering Strike | The 1 Hope button also spends the once-per-long-rest use; the SRD limits only the success effect |
| O27 | Signature Move | "On a success, clear a Stress" has no control; Swift Step and Gore and Glory have one |
| O28 | Rune Ward | No "Spend 1 Hope" control for the ward's holder (who may be an ally) |
| O29 | Sensory Projection | The use is tied to starting the projection, not to the roll |

### Owner answers (2026-12-16 and 2026-12-17)

Every decision is answered. "Done" was implemented by `unified-roll-bonuses`; "Change" is to implement in this change; "Stays" changes no behaviour and is brought to the specs and `AGENTS.md`.

| ID | Answer | Status |
| --- | --- | --- |
| O1 | Rebuilt like Unstoppable: a switch, a d6 that starts at 1, its value on every Duality Roll | Done |
| O2 | The extra Stress when the form drops stays in the text | Stays |
| O3 | Turning the switch on marks the Stress, on both cards | Change |
| O4 | +10 to every Damage Roll while transformed | Done |
| O5 | Physical, with an Attack Roll with Strength | Done |
| O6 | Pressing the action moves the card to the Vault and opens the 1d6; the player clears the Hit Points | Change |
| O7 | Strength added to every equipped Melee weapon | Done |
| O8 | One module with three boxes, one to three distinct options, one Hope each | Change |
| O9, O10 | Like Unstoppable: +5 per token on every Damage Roll while there are tokens; the player clears them; no cap and no spend button | Change |
| O11 | The minimum of 1 stays and the five cards join the approved list in `AGENTS.md`: with 0 tokens the card would do nothing, unlike a bonus | Stays |
| O12 | Minimum of 1 die, as O11 | Change |
| O13 | Feature Roll | Done |
| O14, O15 | The seven attack profiles are removed; the rolls of the card are the one source. Spirit Weapon's range stays in the text: it is optional, and moving the weapon's range would break the rules that read it | Change |
| O16 | An English label is written only where the generated one is wrong | Change |
| O17 | The descriptive names stay | Stays |
| O18 | The same benefit may be chosen twice and adds up (checked against Demiplane); replaces the ruling of 2026-12-13; the check that names the card is deleted | Change |
| O19 | The die counts against the pool's capacity (checked against Demiplane) | Stays |
| O20 | The Adept control lists the character's Experiences, marks 1 Stress, and prepares the roll with twice the modifier, spending no Hope; the 1 to 10 number is removed | Change |
| O21 | One Cloaked, the class's; Shadow Stepper and Vanishing Act turn it on | Change |
| O22 | The rest clear stays: turning it back on is free | Stays |
| O23 | Rolling the Rally Die is free and does not touch the use; the player marks the existing per-session box when giving the dice | Change |
| O24 | A "Feed · 1 Stress" button | Change |
| O25 | Stays as text; the countdown is the GM's | Stays |
| O26 | The button always spends the Hope; the use is its own box | Change |
| O27 | A "Clear 1 Stress" button | Change |
| O28 | A "Spend 1 Hope" button, pressed when the holder is the character | Change |
| O29 | The use moves to the Spellcast Roll; the Projecting switch is a plain change | Change |
| New | Advantage and disadvantage in the dice interface; with no Feed tokens the Vampire's Duality Rolls arrive with disadvantage. A change of its own, after task 3.6 | Change |

## Transformations

The six cards cite SRD 2.0 pages 42 to 45, which are not in the repository. The owner and the orchestrator check this family together against the PDF (owner, 2026-12-15); it is outside the scouts' verification. Here the verifier compared the declarations with the English card text only.

## Reported to the owner and not a problem

| Reported item | Verdict | Why |
| --- | --- | --- |
| Heart of a Poet: three roll labels | Not reproduced | The three actions merge into one "1 Hope" control; the labels are never shown |
| Blink Out, Arcane Reflection: Hope maximum 6 | Not reproduced | 6 is the SRD Hope maximum |
| Confusing Aura: 20 layers | Not reproduced | Each layer costs a Stress; 12 binds first |
| Falling Sky: Stress 1 to 12 | Not reproduced | 12 is the SRD Stress maximum |
| Night Terror: 12 Fear | Not reproduced | 12 is the SRD Fear maximum |
| Codex-Touched: Domain cards only | Not reproduced | The Vault holds only Domain Cards (`domains.md:135-142`) |
| Copycat: rounds up | Not reproduced | The SRD says round up |
| Stealth Expertise: gated on Fear | Not reproduced | The condition never blocks |
| Specter of The Dark: button beside switch | Not reproduced | The action is the switch's activation and is not offered |
| Phantom Retreat: button beside switch | By design | "Return" charges the second Hope the rule requires |
| Disintegration Wave: use on the Stress mark | By design | The Stress is marked only after a success |
| Arcane Barrage and the other "any number" inputs: minimum 1 | By design | Zero is a press that changes nothing |
| Smite, Shield Aura, Life Ward, Hold The Line, Conjure Swarm: no declared end | By design | Every ending is a roll, damage, or the GM's; Life Ward does clear on a long rest |
| Mending Touch: enhanced use without cost | By design | The same 2 Hope button pays either version; the use is its check box |
| Rise Up: no trigger | By design | A trigger is never a gate |
| Rousing Strike: 1d4 clears nothing | By design | A dice result is never applied automatically |

The remaining by-design and not-reproduced rows were never reported: roll-success costs kept as separate buttons, narrative endings, text-only outside effects, uses marked by hand after a success, Counterspell's and Repudiate's single Spellcast Roll, Thorn Skin's and Banish's approved minimum, Bare Bones's Level, Untouchable's rounding, Banish's applied Difficulty, Elementalist and Slayer and Arcane Charge controls, Unstoppable, Ranger's Focus, Elemental Incarnation, Gifted Performer, Nemesis. Communities, Ancestries, and Beastforms: no difference found.

## Intake while the localization program finishes

Owner, 2026-12-15: the translation stages continue, and any mechanics remark they raise is appended here as unverified. A translation stage never changes a mechanic. Each entry is verified like the rest before it becomes a case or a decision.

| Stage | Card or surface | Remark | Verified |
| --- | --- | --- | --- |
| 11 | Ranger Companion (`lib/ranger-companion.ts:549`, `:628`) | A command to attack is typed `rollType: "attack"` with the Spellcast modifier; the SRD names a Spellcast Roll for commanding the companion (`ranger.md:138-141`) | 2026-12-16, read in code, not run. The type only names the roll. The real difference is beside it and became **D10**: the Command and Attack rolls add the Spellcast trait and the Experience and nothing else, while a spell's Spellcast Roll also adds `spellcastRolls` and `actionRolls` (`lib/card-runtime/action-steps.ts:228-275`) |
| 11 | Ranger Companion (`lib/ranger-companion.ts:375`) | The range scale for Vicious stops at Far and omits Very Far; the SRD gives no scale | Closed, not reproduced. Vicious has three boxes: Melee plus three steps is Far, so Very Far cannot be reached |
| 11 | Ranger Companion (`lib/ranger-companion.ts:62-69`) | Maximum of 3 for Intelligent, Vicious, Resilient, and Aware; the SRD states no limit on repeating an option (`ranger.md:159-178`) | Closed, by design. The official Companion sheet prints three boxes for those four options and one for the rest (`openspec/changes/archive/2026-11-14-class-sheet-source-audit/audit-report.md`, page 10); the SRD says "one available option" |
| 11 | Ranger Companion (`lib/ranger-companion.ts:230`, `:365`, `:399`) | Base Stress of 3 written in code; the scout did not find a base count in `ranger.md` | Closed, by design. The official Companion sheet prints three solid Stress slots (same audit); the spec in force states it (`ranger-companion-character-state`, "three Stress slots") |
| 11 | Companion options in the level-up interface (`components/player-character-builder/level-up-copy.ts:354-419`) | Not a mechanic, interface copy: the Portuguese says `à sua escolha` after the companion (reads as its choice), `confortá-lo` (agrees with a male reader), `Ponto de vida` in lowercase, and `dados de dano` where the guide says `dado`; reported by the Portuguese validator | 2026-12-16, read. Became **D11**. `Ponto de vida` / `Punto de vida` in lowercase is in both languages of this file; the cards and the glossary write `Ponto de Vida` / `Punto de Vida`. `dados de dano` follows the SRD's "damage dice" and stays |

## Roll bonuses: audit of every roll the Sheet prepares (2026-12-16)

Asked by the owner after D10: are there more rolls that should take a bonus and do not, and is the fix modular? Read in code; nothing run in the app.

The rule "what a prepared roll receives" is written three times: weapons, Beastform, unarmed, and Traits (`lib/player-character.ts`, `components/player-character-sheet/action-modules.tsx`); card rolls (`lib/card-runtime/action-steps.ts`); the Companion (`lib/ranger-companion.ts`). The D10 fix added a third copy of the Duality bonuses; it is not a shared module.

| Roll | Every roll (`actionRolls`) | Attack rolls (`attackRolls`) | Spellcast Rolls (`spellcastRolls`) | Damage (`damageRolls`, physical, damage Proficiency) |
| --- | --- | --- | --- | --- |
| Trait buttons | yes | n/a | n/a | n/a |
| Weapon, Beastform, unarmed attack | yes | yes | yes, with a Spellcast-trait weapon | n/a |
| Weapon, Beastform, unarmed damage | n/a | n/a | n/a | yes, all three |
| Card trait or reaction roll | yes | n/a | n/a | n/a |
| Card Spellcast Roll | yes | **no** | yes | n/a |
| Card Damage Roll | n/a | n/a | n/a | yes; damage Proficiency when the dice use Proficiency |
| Companion Command | yes (D10) | n/a | yes (D10) | n/a |
| Companion Attack | yes (D10) | **no** | yes (D10) | n/a |
| Companion damage | n/a | n/a | n/a | **none of the three** |
| Beastform feature roll (`lib/card-runtime/beastforms.ts`) | prepared with no bonus; no form declares a roll today | | | |

Sources of each bonus today: `attackRolls` No Mercy, Blade-Touched; `spellcastRolls` Arcana-Touched, Sage-Touched, equipment; `actionRolls` Gifted; `damageRolls` Gifted, Frenzy, Adrenaline; physical Combat Training; damage Proficiency Elemental Dominion (Fire), Voice of Reason.

Owner, 2026-12-16: close the three gaps with one shared module. The work is the change `unified-roll-bonuses`, which also covers what the owner found on a Demigod with Bolt Beacon (the card's roll preview without its modifier, the breakdown listing stats instead of rolls, the missing unarmed row). D12 to D15 are tracked there:

| ID | Roll | Difference |
| --- | --- | --- |
| D12 | Companion Attack | Omits the bonus to attack rolls; SRD `ranger.md:143-146`: the companion gains "any benefits that would normally only apply to you" |
| D13 | Companion damage | Adds no damage bonus and no damage Proficiency; same SRD sentence, and the roll "uses your Proficiency" |
| D14 | Card Spellcast Roll | Never adds the bonus to attack rolls, also when the spell is an attack; a Spellcast-trait weapon's attack adds it. The card does not declare whether its Spellcast Roll is an attack |
| D15 | Structure | One shared module for roll bonuses, used by every producer, with a test that fails when a roll is prepared outside it |

Closed 2026-12-16 by `unified-roll-bonuses`: D12 to D15 are implemented (`lib/roll-bonuses.ts`, `lib/roll-bonuses-matrix.test.ts`); the owner's review in the app is task 8.2 of that change.

## Roll bonuses: two sweeps before implementing (2026-12-16)

Seven independent readers, at the owner's request: four in a first sweep (producers and displays in code; every bonus source in card, equipment, and Beastform text; the SRD's roll definitions; an adversarial review of the plan), three in a second (refuting the code claims by running the real functions; a blind classification of the 76 Spellcast Rolls and 39 Damage Rolls; a matrix of every source against every roll). Their probes were scratch files and are not in the repository. One case was re-read here before recording: Overwhelming Aura's probe output and the code it names.

Folded into `unified-roll-bonuses` (design, "Context"): the attack declaration replaces the derivation first proposed for D14, which two readers showed wrong (Wall of Flame, Telekinesis, Ice Spike, Encore); card-raised Proficiency not reaching card rolls; the stack overflow in stat resolution with Overwhelming Aura on; added dice counted as a damage roll (Chokehold, Spellcharge, Twilight Toll); a Beastform's bonus to damage rolls; the three Experience faults; Body Basher and Cruel Precision; the breakdown and card preview. Owner decisions for it: `openspec/changes/unified-roll-bonuses/decisiones.md`.

Recorded, outside that change:

| ID | Where | Difference | State |
| --- | --- | --- | --- |
| D16 | Elementalist (two actions), Manipulate Magic, Adept, Channel Raw Power | Their `rollModifier` can never attach to a roll made in the app: `action-control.tsx:79-86` builds a trigger only for `kind: "roll"`; the runtime would link a `traitRoll` trigger if given the completed roll. Elementalist and Manipulate Magic give an "action roll" bonus declared for `trait` rolls only | Run by one reader; not reproduced here |
| D17 | Loot relics (+1 to a trait) | Never applied: loot takes no slot and `deriveEquipmentModifiers` skips an unequipped item. `player-character-projection.test.ts:36` asserts it | Run by one reader; may be deliberate |
| D18 | Beastform Trample, Demolish | Damage "using your Proficiency" with no declared roll; the rule in AGENTS.md covers card features | Read |
| D19 | Midnight Spirit | Declares a minimum of one die; SRD: "If your Spellcast trait is +0 or lower, you don't roll anything". AGENTS.md reviews a minimum for Thorn Skin and Banish only | Read |
| D20 | Night Terror, Thorn Skin | No damage type declared; both are Spells | Read |
| D21 | Seraph Spirit Weapon | Attack profile declares the Spellcast trait and magic damage; the text states neither. No component reads attack profiles | Read |

## Advantage and disadvantage: every text that grants or imposes it (2026-12-17, task 3.6)

Read from the generated English content (`resources/cards/content/en/`), the Beastform content, the equipment resources, and the SRD's conditions. 34 card features, the advantages every Beastform lists, 3 Beastform features, 4 pieces of equipment, and 2 conditions name advantage or disadvantage. Nothing in the app applies it today: the dice interface has no control for it, and the only trace is the notice under the Vampire's empty Feed tokens.

The rule the control follows (SRD, "Advantage & Disadvantage"): one d6 added to, or subtracted from, the total of an action or reaction roll; advantage and disadvantage in the same pool cancel one for one, so both are never rolled together; a die an ally rolls with Help an Ally is theirs and stacks.

The review asks one question of each text: is the roll one this character makes, and does the Sheet hold what decides it?

### A. A state the Sheet holds decides it: the roll can arrive prepared

| Card | Text | State the Sheet holds | Rolls it reaches |
| --- | --- | --- | --- |
| Vampire, Feed | Action and reaction rolls with disadvantage while the card has no tokens | Feed tokens at 0 | Every Duality Roll (owner, 2026-12-16) |
| Galapa, Retract | Disadvantage on action rolls while in the shell | The Retracted switch | Every Duality Roll; the Sheet cannot tell a reaction roll apart, as with Wild Surge |
| Shadowhunter | Attack rolls with advantage while in low light or darkness | Its "Low Light or Darkness" switch, which already adds +1 Evasion | Attack Rolls and Spellcast Rolls (Attack) |
| Elemental Incarnation, Air | Advantage on Agility Rolls while hovering | The Channeling mode on Air | Rolls made with Agility |
| Goblin, Surefooted | Ignores disadvantage on Agility Rolls | Owning the card | Rolls made with Agility: a disadvantage from this group does not arrive |

Open in this group: whether "Agility Rolls" is only the Agility button or also an attack made with Agility.

### B. The card's own button is pressed for one roll: the press can set it on the roll being prepared

Each has a button today that applies the cost and leaves the advantage as text. Like an Experience pressed on the Sheet, the press could join the roll being prepared; with no roll open it stays guidance.

| Card | Text | Button today |
| --- | --- | --- |
| Reckless | Mark a Stress to gain advantage on an attack | 1 Stress |
| Boost | Mark a Stress; advantage on the attack, d10 added to the damage | 1 Stress |
| Elf, Quick Reactions | Mark a Stress to gain advantage on a reaction roll | 1 Stress |
| Deft Deceiver | Spend a Hope to gain advantage on a roll to deceive | 1 Hope |
| Strategic Approach | Spend a token to choose one of three options; one is the attack with advantage | Spends a token; the option is not recorded |

### C. The reason is a fact of the scene or of the story: the player sets it at the roll

No state of the Sheet says the roll is "to intimidate" or "to climb". The dice interface's own control is the only place.

- Ancestries: Infernis (Dread Visage), Simiah (Natural Climber).
- Communities: Highborne, Loreborne, Ridgeborne, Slyborne, Underborne, Wildborne.
- Domain Cards: Pick and Pull, Voice of Reason, Veil of Night (attacks through the darkness), Uncanny Disguise and Mass Disguise (Presence Rolls to avoid scrutiny; the disguise tokens do not say what the roll is for), Inevitable (after a failed action roll; a roll's outcome never sets anything).
- Subclass: Ethereal Visage (while flying; the Sheet holds no flight).
- Beastforms: the advantages each form lists (Agile Scout: deceive, locate, sneak). The Sheet holds the form and already shows them, so the dice interface can name them as a reminder; it cannot know the roll is one of them.
- Equipment: Skeleton Key (opening a locked door), Meridian Cutlass's Dueling (no other creature within Close range of the target), Corrector Sprite (once per Short Rest on an attack roll; loot holds no use mark).

### D. The roll belongs to someone else: nothing to prepare

- Rolls against the character: Orc (Sturdy), Invisibility, Eclipse, Tempest, Goad Them On, Runetan Floating Armor's Shifting, and the conditions Hidden (rolls against a Hidden creature have disadvantage) and Vulnerable (rolls targeting them have advantage). They are the GM's rolls.
- Rolls of allies: Battle Cry, Bird's-Eye View (Winged Beast, Great Winged Beast).

### E. A die the character rolls for an ally, of another size

Help an Ally is the helper's own die, added to the ally's total. Household Friend's Companion (d8), Wordsmith's Epic Poetry (d10), and Primal Origin's Enchanted Aid (d8, helping a Spellcast Roll) change its size; Tactician lets the ally add one of the helper's Experiences. It is a single die the generic dice controls already roll; it is not the advantage of a roll the Sheet prepares.

### What the list decides

- The control belongs to the dice interface and starts neutral: none, advantage, or disadvantage, one d6. Every case in C needs it, and it is the only thing most cases need.
- Five declarations can set it before the roll opens (A). They are conditions on state the Sheet holds, so they are declared like a roll bonus is: by the kind of roll, never by the card.
- Five buttons can set it on the roll being prepared (B).
- A prepared advantage and a prepared disadvantage cancel; the player can always change what arrived.
- D and E need nothing.

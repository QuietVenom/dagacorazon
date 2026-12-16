# Findings register

Verified 2026-12-15 by three read-only agents told to refute each claim, against `resources/cards/definitions/`, the SRD under `content/daggerheart-srd/v1.0/`, the runtime, `AGENTS.md`, and the specs in force. The nine defects were then re-read by the orchestrator in the definitions and components. Nothing was run in the app.

Sources of the claims: the scout reports of stages 2 to 10 and the lists given to the owner at stages 7 to 10.

| Verdict | Count |
| --- | --- |
| Defect | 9 |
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

Noticed by a verifier, outside the scouts' notes; O26 and O27 re-read in the definitions:

| ID | Card | Difference |
| --- | --- | --- |
| O26 | Splintering Strike | The 1 Hope button also spends the once-per-long-rest use; the SRD limits only the success effect |
| O27 | Signature Move | "On a success, clear a Stress" has no control; Swift Step and Gore and Glory have one |
| O28 | Rune Ward | No "Spend 1 Hope" control for the ward's holder (who may be an ally) |
| O29 | Sensory Projection | The use is tied to starting the projection, not to the roll |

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
| 11 | Ranger Companion (`lib/ranger-companion.ts:549`, `:628`) | A command to attack is typed `rollType: "attack"` with the Spellcast modifier; the SRD names a Spellcast Roll for commanding the companion (`ranger.md:138-141`) | No |
| 11 | Ranger Companion (`lib/ranger-companion.ts:375`) | The range scale for Vicious stops at Far and omits Very Far; the SRD gives no scale | No |
| 11 | Ranger Companion (`lib/ranger-companion.ts:62-69`) | Maximum of 3 for Intelligent, Vicious, Resilient, and Aware; the SRD states no limit on repeating an option (`ranger.md:159-178`) | No |
| 11 | Ranger Companion (`lib/ranger-companion.ts:230`, `:365`, `:399`) | Base Stress of 3 written in code; the scout did not find a base count in `ranger.md` | No |
| 11 | Companion options in the level-up interface (`components/player-character-builder/level-up-copy.ts:354-419`) | Not a mechanic, interface copy: the Portuguese says `à sua escolha` after the companion (reads as its choice), `confortá-lo` (agrees with a male reader), `Ponto de vida` in lowercase, and `dados de dano` where the guide says `dado`; reported by the Portuguese validator | No |

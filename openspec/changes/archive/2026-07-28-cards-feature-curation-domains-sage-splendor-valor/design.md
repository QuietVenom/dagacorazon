## Context

The Domain curation foundation and the Arcana/Blade/Bone and Codex/Grace/Midnight increments established exact per-domain manifests, sourced Spellcast/Feature/Damage Rolls, reusable player-owned state, and a strict tabletop-aid boundary. Sage, Splendor, and Valor still contain only selected reviewed overrides: 4 of 21 Sage features, 5 of 21 Splendor features, and 4 of 21 Valor features. Their remaining generated definitions inherit legacy fallback classifications that do not count as an audit.

The canonical sources are:

- `content/daggerheart-srd/v1.0/appendix/domain-cards/sage.md`
- `content/daggerheart-srd/v1.0/appendix/domain-cards/splendor.md`
- `content/daggerheart-srd/v1.0/appendix/domain-cards/valor.md`

Each domain contributes 21 canonical features, for 63 features in this final domain increment.

## Goals / Non-Goals

**Goals:**

- Give all 63 canonical features an exact manifest entry and explicit `structured`, `partial`, or intentional `manual` classification.
- Reuse generic rolls, resources, usages, lifecycle, trackers, step dice, toggles, modes, conditions, and placement-aware modifiers.
- Preserve whether each canonical Damage Roll uses Proficiency, a derived count, or an explicit fixed expression.
- Add only the generic runtime primitives required by deterministic current-character behavior.
- Keep every active mark correctable and every cost, usage, or result-sensitive action explicitly confirmed.
- Mark each domain audited independently after exact coverage and focused verification.

**Non-Goals:**

- No target or adversary identities, external HP/Stress/Difficulty/conditions, movement, position, summoned entities, or GM Fear state.
- No mutation of allies, their resources, their cards, or their rolls.
- No automatic success/failure, Hope/Fear, damage, condition, target, defeat, or narrative interpretation from a roll.
- No duplicate Trait Rolls, Reaction Rolls, ordinary weapon attacks, or generic mixed-dice workflows.
- No automatic incoming-damage severity reduction or authoritative typed-damage workflow.
- No card-specific implementation branches when a shared declarative primitive applies.

## Decisions

### 1. Exact manifests remain the unit of completion

Each parsed feature receives one manifest entry. The existing Sage-Touched, Splendor-Touched, and Valor-Touched definitions remain generated through the shared Touched builder but count as exact entries in their domain manifests. `sage`, `splendor`, and `valor` enter `AUDITED_DOMAIN_KEYS` independently only after parsed and reviewed identifiers are equal and every intentional manual entry has a nonempty rationale.

Alternative considered: accept existing partial overrides as audited coverage. Rejected because unmatched fallback classifications contain no reviewed automation-boundary decision.

### 2. Damage expressions preserve their canonical source

A Damage Roll whose SRD expression says `dX using your Proficiency` resolves its dice count from current Proficiency, such as Corrosive Projectile's `Pd6+4`, Towering Stalk's `Pd8`, and Bolt Beacon's `Pd8+2`. Explicit expressions such as Vicious Entangle's `1d8+1`, Ground Pound's `4d10+8`, and Tempest's `2d20+8`, `3d10+10`, and `5d6+9` remain fixed and do not gain Proficiency implicitly.

Voice of Reason requires a scoped Proficiency adjustment rather than a flat roll-result bonus or global Proficiency mutation. When all Stress slots are marked, Damage Rolls that evaluate a Proficiency-derived dice count treat Proficiency as one higher. Feature Rolls, spellcast-derived capacities, Banish, and other non-Damage uses of Proficiency remain unchanged.

Alternative considered: add +1 to every Damage Roll total. Rejected because that is not equivalent to +1 Proficiency and loses the canonical damage die.

### 3. Generic derived context covers ownership, equipment absence, and full resources

The numeric reference contract gains `ownedDomainCount(domain)`, which counts canonical cards of that domain owned across Loadout and Vault. Fane of The Wilds uses it only to set Current Tokens after a completed Long Rest. Its token pool has no maximum because later critical successes can increase it; critical gains and Spellcast bonuses remain explicit manual token corrections and spending.

The condition contract gains `armorUnequipped`, derived from canonical Equipment state. Bare Bones applies automatically while no Armor is equipped and stops immediately when Armor is equipped; it has no persisted `No Armor Equipped` toggle.

The condition contract also gains a resource-capacity predicate that compares current and resolved maximum values. Voice of Reason uses `resourceAtCapacity("stress")`; it does not hard-code a Stress maximum.

Alternative considered: card-name checks for Fane, Bare Bones, and Voice of Reason. Rejected because equivalent future features must use the same evaluated expressions and conditions.

### 4. Persistent reminders never claim narrative authority

Conjure Swarm's beetles, Force of Nature, Smite, Life Ward, Shield Aura, Hold The Line, and Full Surge use shared correctable toggles. A toggle records only the player's belief that the effect is active. It never proves success, stores a target, applies a condition, or resolves an adversary or ally consequence.

Costs and owned resource operations stay explicit:

- Tekaira Armored Beetles exposes separate `Mark 1 Stress`, `Spend 1 Hope`, and `Beetles Active` controls; severity reduction and whether the beetles remain are manual.
- Force of Nature exposes `Transform`, separate `Mark 1 Stress`, and, while transformed, `Spend 1 Hope` and `Clear 1 Armor Slot`. The +10 after a successful attack or Spellcast Roll, Restrained immunity, creature defeat, and forced reversion remain manual.
- Smite exposes a correctable `Charged` toggle, Spend 3 Hope, and a correctable once-per-rest usage mark. Doubling the successful weapon Damage Roll and treating it as magic remain manual.
- Life Ward exposes Spend 3 Hope and `Ward Active`, which also clears on Long Rest; it stores no ally identity.
- Shield Aura exposes Mark 1 Stress and `Shield Aura Active`; it stores no target and ends by player correction.
- Hold The Line exposes Spend 1 Hope and `Holding The Line`; adversary movement, Restrained, Fear, and ending conditions remain manual.
- Full Surge atomically marks 3 Stress, activates its correctable mode, and consumes its Long Rest use. The active toggle projects +2 to all six traits, clears at the next Short or Long Rest, and remains independently correctable; only a Long Rest refreshes the use.

Alternative considered: infer these states from rolls, damage, movement, target state, or Hope availability. Rejected because those facts are incomplete or non-authoritative on the current sheet.

### 5. Incoming-damage and roll-result consequences stop at approved aids

Conjure Swarm, Zone of Protection, Shield Aura, Shrug It Off, and Unyielding Armor do not automatically reduce incoming damage or severity. Their approved toggles, costs, trackers, and Feature Rolls remain useful aids while the player applies the SRD result.

Unbreakable exposes only its `1d6` Feature Roll. It does not require the final Hit Point to be recorded, clear Hit Points from the result, or move itself to the Vault. Shrug It Off similarly exposes its Stress cost and `1d6` Feature Roll without interpreting the face or moving the card. Resurrection retains the already-approved result-neutral boundary.

Alternative considered: process each qualifying result and move cards automatically. Rejected because rolls can be accidental and the current sheet does not authoritatively know the complete trigger or table resolution.

### 6. Sage curation matrix

| Feature | Planned representation |
| --- | --- |
| Gifted Tracker | `partial`: selected Spend N Hope; questions, tracked creatures, and contextual Evasion remain official text. |
| Nature’s Tongue | `partial`: Spend 1 Hope for its Spellcast bonus; the Instinct Roll and natural-world response remain shared/narrative. |
| Vicious Entangle | `partial`: sourced Spellcast Roll, fixed `1d8+1` physical Damage Roll, and separate Spend 1 Hope; targets and Restrained remain external. |
| Conjure Swarm | `partial`: correctable Beetles toggle with separate Mark 1 Stress and Spend 1 Hope; Fire Flies exposes Spellcast Roll, Spend 1 Hope, and fixed `2d8+3` magic Damage Roll. |
| Natural Familiar | `partial`: retain repeatable Spend 1 Hope, Mark 1 Stress, and Spellcast Roll without familiar state or situational added-damage automation. |
| Corrosive Projectile | `partial`: Spellcast Roll, Proficiency-scaled `Pd6+4` magic Damage Roll, and selected Mark N Stress with minimum 2; target, Corroded, stacking, and Difficulty remain external. |
| Towering Stalk | `partial`: correctable once-per-rest conjure use plus separate Mark 1 Stress, Spellcast Roll, and Proficiency-scaled `Pd8` physical Damage Roll; no stalk entity. |
| Death Grip | `partial`: Spellcast Roll and independent fixed `3d6+2` physical Damage Roll for the applicable option; movement, targets, Reaction Roll, Stress, and Restrained remain external. |
| Healing Field | `partial`: correctable once-per-Long-Rest use with current-character alternatives to clear 1 Hit Point or spend 2 Hope and clear 2 Hit Points; ally healing remains text. |
| Thorn Skin | `partial`: retain reviewed once-per-rest usage, Spend 1 Hope, Spellcast-derived bounded tokens, selected spending, and `Nd6` Feature Roll. |
| Wild Fortress | `partial`: Spellcast Roll (13), Spend 2 Hope, and a correctable 0–3 tracker for the dome's explicitly card-tracked Hit Points; no structure entity or attack resolution. |
| Conjured Steeds | `partial`: selected Spend N Hope only; steeds, riders, movement, and situational modifiers remain text. |
| Forager | `partial`: sourced `1d6` Feature Roll; result choice, inventory, consumable effects, and party capacity remain manual. |
| Sage-Touched | `partial`: retain four-card activation and correctable once-per-rest usage; natural environment, contextual Spellcast bonus, and doubled shared Trait Roll remain player-applied guidance. |
| Wild Surge | `partial`: retain reviewed once-per-Long-Rest usage, Mark 1 Stress, and correctable 0–6 counter cleared by the next rest without automatic roll or overflow Stress mutations. |
| Forest Sprites | `partial`: Spellcast Roll (13) and selected Spend N Hope; sprites, positions, ally attacks, Armor Slots, and disappearance remain external. |
| Rejuvenation Barrier | `partial`: Spellcast Roll (15), correctable once-per-rest use, and `1d4` Feature Roll; healing, barrier, movement, and resistance remain manual/external. |
| Fane of The Wilds | `partial`: unbounded nonnegative Current Tokens reset on Long Rest to `ownedDomainCount(Sage)`, with explicit token correction and spending; critical gains and Spellcast bonus application remain manual. |
| Plant Dominion | `partial`: Spellcast Roll (18) and correctable once-per-Long-Rest use; terrain and plant changes remain narrative. |
| Force of Nature | `partial`: correctable Transform toggle, separate Mark 1 Stress, and active-only Spend 1 Hope and Clear 1 Armor Slot controls; +10 successful-roll damage, defeat, Restrained, and reversion remain manual. |
| Tempest | `partial`: one Spellcast Roll and three separately labeled fixed magic Damage Rolls: Blizzard `2d20+8`, Hurricane `3d10+10`, and Sandstorm `5d6+9`; targets, conditions, movement, and GM Fear remain external. |

### 7. Splendor curation matrix

| Feature | Planned representation |
| --- | --- |
| Bolt Beacon | `partial`: Spellcast Roll, Spend 1 Hope, and Proficiency-scaled `Pd8+2` magic Damage Roll; target and Vulnerable remain external. |
| Mending Touch | `partial`: Spend 2 Hope and an independently correctable enhanced once-per-Long-Rest use; target healing and revelations remain table-managed. |
| Reassurance | `partial`: correctable once-per-rest use only; ally reroll and timing remain external. |
| Final Words | `partial`: Spellcast Roll (13) only; corpse, questions, outcome, and destruction remain narrative. |
| Healing Hands | `partial`: Spellcast Roll (13) and separate Mark 1 Stress; target healing, success/failure amount, and per-target restriction remain external. |
| Second Wind | `partial`: correctable once-per-rest use with current-character alternatives to clear 3 Stress or 1 Hit Point; qualifying attack and ally recovery remain manual. |
| Voice of Reason | `partial`: automatic +1 Damage-Roll Proficiency while `resourceAtCapacity("stress")`; contextual advantage remains official guidance. |
| Divination | `partial`: atomic Spend 3 Hope with correctable once-per-Long-Rest use; question and answer remain narrative. |
| Life Ward | `partial`: Spend 3 Hope plus correctable `Ward Active` reminder cleared on Long Rest; no ally identity or Death Move mutation. |
| Shape Material | `partial`: Spend 1 Hope only; material, dimensions, and resulting object remain narrative. |
| Smite | `partial`: Spend 3 Hope, correctable once-per-rest use, and correctable `Charged` reminder; successful attack, doubled damage, and magic conversion remain manual. |
| Restoration | `partial`: correctable tokens initialized and capped by `max(1, highest Spellcast trait)` after Long Rest plus selected token spending; targets, healing, conditions, and ailments remain external. |
| Zone of Protection | `partial`: retain Spellcast Roll (16), correctable once-per-Long-Rest use, and correctable d6 step die from 1 through 6; damage reduction and ally state remain external. |
| Healing Strike | `partial`: Spend 2 Hope only; qualifying damage and ally Hit Point recovery remain external. |
| Splendor-Touched | `partial`: retain four-card activation, +3 Severe threshold, and the confirmed current-character incoming-mark alternative without mutating targets. |
| Shield Aura | `partial`: Mark 1 Stress and correctable `Shield Aura Active` reminder; target identity, Armor Slot, severity, and ending remain external. |
| Stunning Sunlight | `partial`: Spellcast Roll, selected Spend N Hope, and separately labeled fixed `3d20+3` and `4d20+5` magic Damage Rolls; reactions, targets, Stunned, and damage application remain external. |
| Overwhelming Aura | `partial`: retain Spellcast Roll (15), Spend 2 Hope, correctable active toggle, and deterministic Presence replacement until Long Rest; adversary Stress remains external. |
| Salvation Beam | `partial`: Spellcast Roll (16) and selected Mark N Stress; targets and distributed healing remain external. |
| Invigoration | `partial`: retain selected Spend N Hope and matching `Nd6` Feature Roll without restoring another feature automatically. |
| Resurrection | `partial`: retain Spellcast Roll (20) and `1d6` Feature Roll without result processing, cooldown, target mutation, or automatic Vault movement. |

### 8. Valor curation matrix

| Feature | Planned representation |
| --- | --- |
| Bare Bones | `structured`: automatic Armor Score `3 + Strength` and tier thresholds under `armorUnequipped`, with no manual toggle. |
| Forceful Push | `partial`: Spend 1 Hope only; primary-weapon attack, situational d6, movement, and Vulnerable remain shared/manual. |
| I Am Your Shield | `partial`: Mark 1 Stress only; redirection, target, damage, and Armor Slot decisions remain table-managed. |
| Body Basher | `manual`: successful Melee weapon context and Strength damage bonus remain visible guidance handled by shared attacks. |
| Bold Presence | `partial`: Spend 1 Hope for the shared Presence Roll and a separate correctable once-per-rest use for condition avoidance; condition and narrative qualification remain manual. |
| Critical Inspiration | `partial`: correctable once-per-rest use only; critical confirmation and ally recovery remain external. |
| Lean On Me | `partial`: correctable once-per-Long-Rest use and Clear 2 own Stress; qualifying ally failure and ally recovery remain external. |
| Goad Them On | `manual`: the Presence Roll uses shared Trait controls and every target consequence is adversary/table state. |
| Support Tank | `partial`: Spend 2 Hope only; ally roll selection and reroll remain external. |
| Armorer | `partial`: automatic +1 Armor Score under `armorEquipped`; ally Armor recovery during rest remains external. |
| Rousing Strike | `partial`: correctable once-per-rest use, current-character Clear 1 Hit Point alternative, and `1d4` Feature Roll for manual Stress clearing; critical and ally recovery remain external. |
| Inevitable | `manual`: next-roll advantage is contextual and remains complete official guidance. |
| Rise Up | `partial`: automatic Severe threshold bonus equal to Proficiency and separate Clear 1 Stress control; qualifying damage remains player-confirmed. |
| Shrug It Off | `partial`: Mark 1 Stress and sourced `1d6` Feature Roll without automatic severity reduction, result interpretation, or Vault movement. |
| Valor-Touched | `partial`: retain four-card activation, +1 Armor Score, and current-character Armor Slot recovery under explicit confirmation. |
| Full Surge | `structured`: correctable once-per-Long-Rest use and active toggle; activation marks 3 Stress and projects +2 to all six traits until the next Short or Long Rest. |
| Ground Pound | `partial`: retain separate Spend 2 Hope and fixed `4d10+8` physical Damage Roll without a duplicate Strength Roll or Reaction Roll. |
| Hold The Line | `partial`: Spend 1 Hope and correctable `Holding The Line` reminder; movement, adversaries, Restrained, Fear, and ending remain external. |
| Lead By Example | `partial`: Mark 1 Stress only; adversary linkage and the next PC's recovery remain external. |
| Unbreakable | `partial`: sourced `1d6` Feature Roll only; no final-HP precondition, automatic HP clearing, result processing, or Vault movement. |
| Unyielding Armor | `partial`: Proficiency-scaled `Pd6` Feature Roll only; Armor Slot prevention and severity reduction remain player-applied. |

## Risks / Trade-offs

- [Scoped Proficiency is accidentally applied globally] → Evaluate the new adjustment only while resolving Damage Roll expressions that explicitly reference Proficiency, and add regressions for Feature Rolls and derived capacities.
- [Owned-domain counting includes cards not actually owned] → Derive from canonical character card instances across Loadout and Vault, reject duplicates through existing ownership validation, and test movements without changing the count.
- [Reminder toggles appear authoritative] → Label them as correctable reminders/modes, preserve complete official text, and never store target or outcome data.
- [Fixed and Proficiency-scaled damage expressions drift during curation] → Assert generated expressions for every approved Damage Roll and compare representative fixed and Proficiency-derived cards.
- [Full Surge mode and usage lifecycle become coupled] → Clear the active toggle on either rest while refreshing the use only on Long Rest; keep both states independently correctable.
- [The final manifest audit masks fallback content] → Require exact canonical identifier equality and nonempty rationales before adding each domain to the audited set.

## Migration Plan

1. Extend shared declarative contracts, validation, and runtime evaluation for the three generic primitives.
2. Complete and test each domain manifest independently, then regenerate its definition file.
3. Add the domains to the audited set only after exact manifest equality.
4. Update generic UI controls and focused regressions for the newly declared states and conditions.
5. Run the complete card verification suite and responsive review before marking the README increment complete.

Generated card definitions are reproducible from the canonical SRD and manifests. Rollback consists of reverting this change's schema/runtime/UI/manifest edits and regenerating definitions; no external data migration is required.

## Open Questions

None. The reviewed complex cards and automation boundaries were confirmed before proposal creation.

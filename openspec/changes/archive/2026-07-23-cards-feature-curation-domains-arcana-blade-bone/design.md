## Context

The archived Domain foundation introduced one manifest per domain, exact coverage validation, sourced Spellcast/Feature/Damage Rolls, shared state primitives, and the tabletop-aid automation boundary. `AUDITED_DOMAIN_KEYS` is intentionally empty: Arcana currently has one reviewed manifest entry (Confusing Aura), Blade and Bone have none, and their Touched behavior is still generated outside the exact manifest entries. The canonical sources for this increment are `content/daggerheart-srd/v1.0/appendix/domain-cards/arcana.md`, `blade.md`, and `bone.md`.

The three domains exercise complementary paths:

- Arcana: 21 Spell/Ability features with spell attacks, dynamic damage, token pools, rests/sessions, and persistent reminders.
- Blade: 21 Ability features with weapon-result transforms, resource decisions, persistent active statistics, and many deliberately contextual combat benefits.
- Bone: 21 Ability features with trait-derived passives, Long Rest tokens, auxiliary dice, resource alternatives, and ordinary Trait/weapon procedures that must remain on shared controls.

## Goals / Non-Goals

**Goals:**

- Give all 63 features an explicit SRD-backed manifest entry and deliberate `structured`, `partial`, or `manual` classification.
- Reuse generic resource, usage, token, mode, toggle, roll, lifecycle, modifier, and roll-transform contracts.
- Automate deterministic current-character state while preserving player correction and explicit confirmation.
- Represent acquisition-time permanent Vault cards with reusable ownership and choice primitives whose declared benefits continue to affect the owning character.
- Mark Arcana, Blade, and Bone audited independently, so one domain cannot hide missing coverage in another.
- Exercise focused tests after each domain and the complete verification/visual matrix once for the combined increment.

**Non-Goals:**

- No adversary identities, HP, Stress, Difficulty, conditions, movement, or reaction resolution.
- No automatic processing of roll results, success, failure, criticals, Hope/Fear, damage thresholds, or defeated enemies.
- No duplicate ordinary Trait Rolls, equipped-weapon attacks, or generic mixed-dice workflows.
- No automatic contextual advantage/disadvantage or one-action/short-duration numerical bonus.
- No cross-character mutation; ally effects remain official text or unresolved guidance.
- No general card acquisition, level-up, or progression workflow beyond the reusable permanent-Vault disposition and confirmed choice state required by curated cards.

## Decisions

### 1. Exact manifests are the unit of completion

Each of the 63 canonical features receives one manifest entry, including the three Touched cards. A shared Touched builder may eliminate duplicated structure, but each domain manifest remains the authoritative exact index. A domain key enters `AUDITED_DOMAIN_KEYS` only after the parsed feature set equals the manifest set and every manual entry has a nonempty rationale.

Alternative considered: retain Touched overrides outside the manifests. Rejected because the main spec requires exact manifest coverage and split ownership would weaken the audit.

### 2. Classification describes the represented player-owned slice

`structured` means the complete relevant current-character behavior is represented, even when the GM still resolves an external consequence. `partial` means costs, rolls, uses, state, or persistent statistics are represented while contextual/table outcomes remain text. `manual` is intentional when the feature has no reliable current-character operation or belongs to a deferred system.

### 3. Arcana curation matrix

| Feature | Planned representation |
| --- | --- |
| Rune Ward | `partial`: correctable charged reminder reset on the next rest plus a sourced `1d8` Ward Feature Roll; the holder spends Hope on their own sheet and an 8 is interpreted manually. |
| Unleash Chaos | `partial`: session-start tokens capped/reset from the highest available Spellcast trait, session-end clear, sourced Spellcast Roll, selected token spend into `Nd10` magic Damage Roll, and Mark 1 Stress refill to capacity. |
| Wall Walk | `partial`: Spend 1 Hope only; recipient, climbing, and duration remain text. |
| Cinder Grasp | `partial`: sourced Spellcast attack and `1d20+3` magic Damage Roll; On Fire and subsequent `2d6` external damage remain text. |
| Floating Eye | `partial`: Spend 1 Hope only; orb identity, position, sight, damage, and duration remain text. |
| Counterspell | `partial`: expose only the spell's sourced Spellcast Roll. Interrupting the effect, avoiding consequences, determining success, and moving the card to the Vault remain official text and are never inferred from the roll. |
| Flight | `partial`: Spellcast Roll (15), explicit activation that fills correctable tokens to `max(1, resolved Agility)`, and token spending; flying/action context and descent remain text. |
| Blink Out | `partial`: Spellcast Roll (12) and a separate bounded Hope amount with minimum 1; destinations and passengers are not stored. |
| Preservation Blast | `partial`: sourced Spellcast attack and magic Damage Roll whose d8 count uses the reviewed non-roll Spellcast-trait value; forced movement remains text. |
| Chain Lightning | `partial`: atomic Mark 2 Stress plus Spellcast Roll, then independent `2d8+4` magic Damage Roll; targets, reactions, and chain propagation remain text. |
| Premonition | `partial`: correctable once-per-Long-Rest usage only; rescinding the move and GM consequences remains narrative. |
| Rift Walker | `partial`: Spellcast Roll (15) plus a correctable `none/marked/rift-open` reminder; locations, passage, and closure remain text. |
| Telekinesis | `partial`: separate movement Spellcast Roll and throw Spellcast attack with `d12+4` physical damage using Proficiency; lifted/second targets and position remain external. |
| Arcana-Touched | `structured`: existing four-card Loadout activation, +1 Spellcast Rolls, and correctable once-per-rest Hope/Fear swap use, moved under the Arcana manifest. |
| Cloaking Blast | `partial`: confirmed Spend 1 Hope plus correctable Cloaked reminder; other-spell success and visibility conditions remain text. |
| Arcane Reflection | `partial`: selected Hope spend atomically requests the same number of d6 as a Feature Roll; reflection and result interpretation remain text. |
| Confusing Aura | `partial`: retain the reviewed shared layer, Stress, Feature Roll, Spellcast Roll, usage, and correction behavior. |
| Earthquake | `partial`: Spellcast Roll (16), correctable once-per-rest use, and independent `3d10+8` physical Damage Roll; targets, reactions, terrain, structures, Vulnerable, and half damage remain text. |
| Sensory Projection | `partial`: Spellcast Roll (15), once-per-rest usage, and correctable active reminder; remote place and termination facts remain text. |
| Adjust Reality | `partial`: Spend 5 Hope only; changing another roll remains explicit table resolution. |
| Falling Sky | `partial`: sourced Spellcast attack and selected Stress amount that requests the corresponding `Nd20+2N` magic Damage Roll; targets and applied damage remain external. |

### 4. Blade curation matrix

| Feature | Planned representation |
| --- | --- |
| Get Back Up | `partial`: confirmed Mark 1 Stress; damage severity remains on the future integrated damage surface. |
| Not Good Enough | `structured`: explicit reroll of selected 1s/2s from the character's completed Damage Roll with immutable provenance and no automatic invocation. |
| Whirlwind | `partial`: Spend 1 Hope only; additional attacks, targets, and half damage use shared/table controls. |
| A Soldier's Bond | `partial`: correctable once-per-Long-Rest usage, owner Gain 3 Hope, and unresolved ally guidance after player confirmation. |
| Reckless | `partial`: Mark 1 Stress only; advantage on the contextual attack remains text. |
| Scramble | `partial`: correctable once-per-rest usage; attack avoidance and movement remain text. |
| Versatile Fighter | `partial`: Mark 1 Stress for the maximum-damage-die option; weapon trait override and selected die handling remain on future Equipment/gameplay controls. |
| Deadly Focus | `partial`: correctable once-per-rest use/reminder only; target identity and temporary Proficiency application remain text under the limited-time bonus boundary. |
| Fortified Armor | `structured`: equipment-aware +2 Major and Severe thresholds only while armor is equipped. |
| Champion's Edge | `partial`: explicit critical-window Hope/resource choices for self HP and Armor correction plus narrative target guidance; no automatic critical detection or adversary mutation. |
| Vitality | `structured`: reusable `vaultPermanent` disposition plus an atomic exactly-two selection among Stress slot, Hit Point slot, and damage-threshold benefits; confirmed selections project globally while the owned card remains in the Vault. |
| Battle-Hardened | `partial`: atomic once-per-Long-Rest Spend 1 Hope and Clear 1 HP; Death Move timing is player-confirmed. |
| Rage Up | `partial`: Mark 1 Stress action available for the player to invoke up to twice; the one-attack damage bonus remains text and is not automatically attached. |
| Blade-Touched | `structured`: existing four-card Loadout activation, +2 attack rolls, and +4 Severe threshold moved under the Blade manifest. |
| Glancing Blow | `partial`: Mark 1 Stress; failed attack, weapon selection, half-Proficiency damage, and external damage stay on shared/table surfaces. |
| Battle Cry | `partial`: correctable once-per-Long-Rest usage; ally Hope, Stress, and advantage remain text. |
| Frenzy | `partial`: a correctable Frenzied `modeToggle` immediately projects +10 Damage Rolls, +8 Severe threshold, and an Armor Slot restriction while on, then removes all three while off. Its correctable once-per-Long-Rest usage mark remains separate; sight-based ending remains a player decision. |
| Gore and Glory | `partial`: explicit Gain 1 Hope or Clear 1 Stress alternatives; critical/defeat triggers are confirmed and never inferred. |
| Reaper's Strike | `partial`: atomic once-per-Long-Rest Spend 1 Hope/use; weapon attack, GM answer, target, and five external HP remain text. |
| Battle Monster | `partial`: Mark 4 Stress only; replacing external damage with adversary HP marks remains text. |
| Onslaught | `partial`: Mark 1 Stress for the reactive clause; minimum adversary damage, ally/target context, Reaction Roll, and external HP remain text. |

### 5. Bone curation matrix

| Feature | Planned representation |
| --- | --- |
| Deft Maneuvers | `partial`: atomic once-per-rest Mark 1 Stress/use; movement and contextual +1 attack remain text. |
| I See It Coming | `partial`: atomic Mark 1 Stress plus `1d4` Feature Roll; temporary attack-specific Evasion result remains table guidance. |
| Untouchable | `structured`: automatic `whileEquipped` Evasion bonus equal to half resolved Agility, rounded up by the SRD rule; no toggle or persisted active state. |
| Ferocity | `partial`: Spend 2 Hope only; adversary HP count and attack-specific temporary Evasion remain text. |
| Strategic Approach | `partial`: correctable tokens reset after Long Rest to `max(1, resolved Knowledge)` and explicit spend; advantage, ally Stress, and added d8 remain text/guidance. |
| Brace | `partial`: atomic Mark 1 Stress plus Mark 1 additional Armor Slot after player confirmation; incoming damage remains external context. |
| Tactician | `manual`: Help an Ally Experience and Tag Team d20 Hope Die use existing multiplayer/generic dice procedures. |
| Boost | `partial`: Mark 1 Stress only; movement, advantage, and added d10 remain contextual text. |
| Redirect | `partial`: sourced `Nd6` Feature Roll using Proficiency plus a separate Mark 1 Stress action; no roll-result processing or redirected target. |
| Know Thy Enemy | `partial`: separate Spend 1 Hope and Mark 1 Stress controls; Instinct Roll, GM information, target data, and GM Fear mutation remain external. |
| Signature Move | `partial`: correctable once-per-rest usage; mixed d20 Hope Die and successful Stress clear use generic dice/resource controls. |
| Rapid Riposte | `partial`: Mark 1 Stress only; failed attack and weapon damage remain shared/table procedures. |
| Recovery | `partial`: Spend 1 Hope for the ally option; downtime choice and ally state remain text. |
| Bone-Touched | `structured`: existing four-card Loadout activation, +1 Agility, and once-per-rest Spend 3 Hope use moved under the Bone manifest. |
| Cruel Precision | `manual`: per-hit choice of Finesse or Agility is a contextual Damage Roll bonus with no persistent state. |
| Breaking Blow | `partial`: Mark 1 Stress only; next-target linkage and `2d12` extra damage remain text. |
| Wrangle | `partial`: Spend 1 Hope only; Agility Roll uses the shared Trait control and targets/movement remain external. |
| On The Brink | `manual`: Minor-damage suppression belongs to the future authoritative damage-resolution surface. |
| Splintering Strike | `partial`: atomic once-per-Long-Rest Spend 1 Hope/use; weapon attacks, distribution, and per-target extra damage dice remain shared/table procedures. |
| Deathrun | `partial`: Spend 3 Hope only; path, attacks, target order, weapon damage, and progressive die removal remain shared/table procedures. |
| Swift Step | `partial`: explicit Clear 1 Stress when possible or Gain 1 Hope only when no Stress can be cleared; failed-attack trigger is player-confirmed. |

### 6. Shared extensions remain semantic, not card-named

- Add a declarative eligible-face restriction to `rerollSelected` so Not Good Enough can accept only selected results of 1 or 2. The runtime validates the immutable completed roll; the UI filters/disables invalid dice.
- Evaluate action/lifecycle trait references from resolved character statistics, including active card modifiers. Resolve derived passive values such as Untouchable after direct trait modifiers so Bone-Touched's +1 Agility contributes without recursive self-application.
- Add a reusable `whileEquipped` card condition sourced exclusively from canonical Loadout/Vault placement. Declared passive modifiers apply automatically while the card is equipped in the active domain Loadout and stop automatically while it is in the Vault; the condition introduces no toggle, mode, usage, or duplicated persisted state.
- Add a reusable equipped-armor condition for Fortified Armor rather than checking its card ID.
- Add a reusable Boolean `modeToggle` whose declared modifiers and resource restrictions are conditioned directly on its active value. It SHALL update derived statistics and operation eligibility immediately in either direction without persisting duplicate totals.
- Keep a mode toggle independent from any usage tracker unless a feature explicitly declares an atomic operation. For Frenzy, the toggle controls whether the mode's effects are active and the Long Rest usage mark records whether the activation has been spent; turning the toggle off does not restore the use, and correcting either mark does not silently change the other.
- Use the generic mode-conditioned player-resource restriction for Frenzy's Armor Slots rather than a card-name check. Armor Slot operations become available immediately after Frenzied is turned off.
- Add a reusable `vaultPermanent` disposition that forces an owned card to remain in the Vault, excludes it from normal recall/loadout movement, and still permits only its explicitly declared permanent effects to participate in global statistic resolution.
- Add a reusable bounded multi-selection state with canonical option IDs, distinct-option validation, and an atomic confirmation operation. Vitality declares exactly two of `stress-slot`, `hit-point-slot`, and `damage-thresholds`; only a complete confirmed selection is persisted and applied. A correction loads the current selection into an editable draft and atomically replaces it with another valid pair.
- Condition permanent modifiers on the confirmed selected option rather than a card-name branch: `stress-slot` adds one maximum Stress slot, `hit-point-slot` adds one maximum Hit Point slot, and `damage-thresholds` adds +2 to both Major and Severe damage thresholds. Derived totals are recalculated and never duplicated in card state.
- Reuse existing action inputs and numeric expressions for token-based/dynamic damage. No special Unleash Chaos or Falling Sky runtime branch is allowed.

Alternative considered: leave these cases manual to avoid runtime work. Rejected because they represent deterministic player-owned behavior and would force later cards to duplicate the same missing primitives.

The normal inactive-Vault read-only rule still applies to ordinary card marks. A `vaultPermanent` card is the narrow exception: its confirmed permanent-choice control remains available for explicit correction, but the card cannot be recalled or moved into the active Loadout. This prevents an accidental selection from permanently damaging the character while preserving the SRD's permanent Vault placement.

The canonical SRD inventory currently identifies Master of The Craft (Grace) as another acquisition-time permanent-benefit card that SHALL reuse the permanent-Vault disposition when Grace is curated. Its mutually exclusive “two Experiences at +2” or “one Experience at +3” configuration requires the same generic confirmed-choice family with Experience references, not a Vitality branch. Resurrection (Splendor) is intentionally not equivalent: its Vault movement is conditional on a Feature Roll result, and the agreed result-neutral boundary leaves that outcome and movement in official text rather than declaring the card permanently Vaulted at ownership time.

### 7. Rule windows stay independent and rolls remain result-neutral

Costs that authorize an immediate roll can be atomic, such as Chain Lightning's Mark 2 Stress plus Spellcast Roll or I See It Coming's Mark 1 Stress plus d4. Costs/effects after an intervening success, GM decision, or target selection stay separate. A Feature Roll never automatically applies its face; Rune Ward, Arcane Reflection, Confusing Aura, I See It Coming, and Redirect leave result interpretation to the player/table.

Counterspell exposes only its sourced Spellcast Roll even though the SRD describes the action as a reaction roll using the Spellcast trait. The manifest declares the roll purpose; the runtime does not add a separate Reaction Roll, success control, or Vault-movement action.

### 8. Verification proceeds by domain checkpoint

After each domain manifest is complete, run exact coverage/catalog validation plus focused runtime and UI tests and add only that key to `AUDITED_DOMAIN_KEYS`. After all three pass, regenerate artifacts and run persistence, full tests, TypeScript, lint, build, and a responsive visual tour with representative state-heavy and manual cards from each domain.

## Risks / Trade-offs

- [Risk] Sixty-three entries can hide an accidental omission. → Exact parsed-ID equality and independent domain keys make omissions fatal.
- [Risk] Resolved-trait-derived modifiers can create dependency cycles. → Support only an explicit acyclic direct-trait-to-derived-stat evaluation path and reject self/cyclic references.
- [Risk] Generic action buttons may look more authoritative than the tabletop state warrants. → Keep official text and automation badges visible; use explicit confirmation language and never infer triggers.
- [Risk] Frenzy's armor restriction can strand an accidental activation. → The active toggle and usage remain independently correctable; disabling applies only while the toggle is on.
- [Risk] A permanent choice can be left incomplete or changed accidentally. → Persist and apply only an atomically confirmed pair of distinct canonical options, provide an explicit correction path, and reject a third option or incomplete confirmation without changing current benefits.
- [Risk] A Vault card could be ignored by active-card modifier evaluation or recalled accidentally. → Resolve only declared `vaultPermanent` effects from owned Vault cards and reject normal recall/loadout movement at the runtime boundary.
- [Risk] A combined change may become large. → Complete and test one manifest at a time and preserve independent audit checkpoints inside the same change.

## Migration Plan

1. Extend and test shared validation/runtime/UI primitives, including `vaultPermanent` ownership and atomic bounded multi-selection, before using them in manifests.
2. Complete Arcana, regenerate its definitions, and add the Arcana audit key after exact coverage passes.
3. Complete Blade and Bone independently with the same checkpoint, migrating Vitality to the generic permanent-Vault choice contract and inventorying exact semantic matches for later grouped increments.
4. Regenerate all card artifacts, update the README backlog to replace the three TODOs with one completed grouped increment, and run the complete verification matrix.
5. Rollback removes the three audit keys and manifest entries together with any unused shared primitive; generated artifacts are restored by regeneration.

## Open Questions

No blocking rule question remains for proposal. During apply, any SRD wording that cannot be represented without expanding the agreed automation boundary defaults to intentional `manual` or `partial` and is surfaced before adding a new primitive.

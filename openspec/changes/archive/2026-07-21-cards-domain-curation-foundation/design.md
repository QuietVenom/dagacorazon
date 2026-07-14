## Context

The generated catalog contains 189 Domain Cards and 209 features. Only the nine Touched features and eleven prototype features have explicit overrides; every other Domain feature silently receives `manual` coverage. The prototypes exposed the right reusable concepts—resources, usage, tokens, dice pools, step dice, toggles, and rolls—but fourteen executable mechanics are currently unreachable because no action references them. Some definitions also duplicate rolls that belong to existing or planned Character Sheet controls.

The English SRD remains canonical. The Character Sheet is a correctable tabletop aid: it owns the current character's resources and card marks, but it does not own target selection, adversaries, allies, positioning, conditions, GM decisions, or the truth of a roll outcome. The nine domains will be curated in separate changes, all extending one `domain-card-features` capability.

## Goals / Non-Goals

**Goals:**

- Establish an explicit, generator-validated curation registry for Domain features without auditing all nine domains in one change.
- Represent distinct Spellcast, Feature, and Damage Rolls at the individual spell-feature level, including spells nested in Grimoires.
- Delegate ordinary Trait Rolls and weapon attacks to their shared Character Sheet controls.
- Reuse one runtime and one UI path for equivalent resource, usage, token, dice, mode, roll, and lifecycle mechanics.
- Reject unreachable executable declarations and remove prototype-only helpers or hard-coded feature attack branches where a shared definition can represent them.
- Preserve separate SRD decision windows and explicit player confirmation.

**Non-Goals:**

- Curating all 209 Domain features in this foundation increment.
- Creating adversary, ally, summon, construct, familiar, position, or condition records.
- Automatically deciding whether a roll succeeds, selecting a target, applying damage, or triggering a feature from Hope/Fear or another die result.
- Automating advantage, disadvantage, temporary `+X` guidance, movement, reaction rolls made by another participant, or situational extra dice already supported by generic dice controls.
- Implementing the future clickable Trait controls themselves.
- Completing character creation, downtime moves, or the final game-mechanics Character Sheet.
- Broadly resetting or re-clamping local transient form choices after unrelated persisted card-state changes, and full browser interaction/keyboard coverage across the final Character Sheet flow; these belong to the integrated gameplay sheet. A confirmed token spend still resets its own selector as part of the current interaction.

## Decisions

### 1. One capability, one foundation, nine domain increments

Create `domain-card-features` now and have Arcana, Blade, Bone, Codex, Grace, Midnight, Sage, Splendor, and Valor each add delta requirements to it. The foundation also modifies the existing runtime and UI capabilities. A separate permanent capability per domain would scatter the same contract and make shared behavior harder to change.

Each domain gets one curation manifest keyed by canonical `cardId#featureId`. The manifest owns coverage, manual rationale, state, mechanics, actions, and optional sourced roll/attack metadata. A domain is added to the complete-audit set only when its manifest exactly matches the features parsed from the SRD. Until then, its unreviewed entries remain visible as legacy manual content; they cannot be mistaken for audited entries.

Alternative considered: keep all overrides in the monolithic generator. Rejected because coverage and implementation would continue to be duplicated and the nine reviews would collide in one large map.

### 2. Spell controls are feature-owned; Trait and weapon controls are shared

Add a data-driven, optional attack/roll definition to the feature contract. A Spell card's main feature and each parsed Grimoire spell can independently source:

- a Spellcast Roll, meaning the spell's Duality Roll with an explicitly selected available Spellcast trait and a static Difficulty when the SRD supplies one;
- a Feature Roll, meaning auxiliary dice defined by the feature rather than an Action or Damage Roll;
- an attack-style Spellcast Roll against a target's Difficulty;
- a Damage Roll with the canonical expression and type when the same spell deals damage.

The resolver calculates the visible Spellcast modifier from the character and preserves card, feature, action, and roll provenance. The UI renders these controls inside the spell feature, like a weapon's attack and damage controls, but completion does not establish a hit or apply damage.

An instruction to make an Agility, Strength, Finesse, Instinct, Presence, or Knowledge Roll creates no card roll action. The rules text and Difficulty remain visible, and the future global Trait control is the only roll entry point. Likewise, a reference to a primary or secondary weapon attack uses Equipment controls. Unique fixed feature damage—Ground Pound's `4d10+8`, for example—may remain sourced by the card because no ordinary Trait, weapon, or Spellcast control represents that expression. A canonical Feature Roll may also be sourced when its result is itself part of a card-specific procedure, such as Banish's highest d20 becoming a correctable Difficulty; this does not justify buttons for ordinary situational extra dice.

When multiclass Foundation Cards provide different Spellcast traits, the SRD lets the player choose which trait applies to each Spellcast Roll. The model therefore preserves the available choices and never selects the first card implicitly for a roll. The SRD does not resolve which trait supplies a non-roll number, so this project explicitly adjudicates those references in the player's favor by using the highest available Spellcast trait value. For the reviewed ambiguous cases, Thorn Skin clamps its activation to at least 1 token and Banish clamps its required Feature Roll to at least `1d20`. These are documented product adjudications, not text attributed to the SRD, and their minimums are not generalized to unaudited cards.

Alternative considered: model every mentioned roll as a generic card action. Rejected because it duplicates Character Sheet affordances and encourages card-specific workflows for contextual rules.

### 3. Spell attacks are definitions, not hard-coded runtime IDs

Replace hard-coded card-ID branches for derived feature attacks with declarative feature attack profiles. One resolver supports spell attacks and existing legitimate alternate attacks. Compatibility wrappers with no production consumer are removed after callers and tests move to the shared resolver.

Not every Spellcast Roll is an attack profile. A spell that only opens a portal, creates a wall, or asks the GM a question receives a sourced Spellcast action without invented attack or damage data. A spell with multiple modes can expose separate actions/profiles under the same feature; each Grimoire entry is already a distinct feature.

### 4. Costs, rolls, and later effects preserve rule windows

An action is atomic only within one player decision window. If the SRD spends a resource before a roll and permits a special damage roll only after later table resolution, those become separate actions. Ground Pound therefore exposes `Spend 2 Hope` and `Roll 4d10+8 damage` independently; its Strength Roll is global and the GM's Reaction Roll and full/half damage remain rules text.

Roll completion never invokes the next action automatically. A later action can reference an immutable completed result only when the player explicitly invokes it and the runtime validates provenance.

Alternative considered: one convenience button for the entire feature. Rejected because it spends resources or consumes usage before the player reaches the relevant rule window and falsely resolves table-owned decisions.

### 5. Equivalent marks reuse typed shared state

Keep the semantic state kinds separate:

- `tokens` for indistinguishable counters;
- `dicePool` for a count of same-size dice rolled later;
- `storedResults` for exact rolled faces such as Prayer Dice;
- `stepDie` for one die whose current face advances;
- `usage`, `toggle`, `mode`, and `selectedValue` for their existing distinct purposes;
- `textNote` for bounded opaque player reminders that never become rules data.

All use `mutateCardState`, shared lifecycle processing, and the generic `CardStateControl`. The UI resolves and displays minimum, maximum, capacity, and current value, and disables only operations the runtime would reject. A specialized component is justified only by a genuinely different interaction, not by a card name.

Alternative considered: collapse all numeric state into tokens. Rejected because it loses the rules meaning required to roll a pool, retain exact faces, or advance a die.

### 6. Validation forbids dangling executable mechanics

Every executable resource, roll, state, roll transformation, card movement, trigger mutation, or external-instruction mechanic must be referenced by at least one action or by an explicitly supported lifecycle/derived path. Passive `statModifier` and `usageLimitBonus` mechanics may remain actionless. Validation reports the exact card, feature, and mechanic.

The generic action UI must not fabricate placeholder attack outcomes, ranges, damage, or target context to make an action appear executable. Actions requiring unresolved context remain disabled with an explanation or are initiated from the authoritative roll/event surface.

### 7. Reviewed complex examples use minimal shared controls

The reviewed examples establish reusable behavior without turning the card layer into the final game engine:

- Sigil of Retribution uses a token counter capped by character Level. It has no card-specific dice roller and does not clear tokens automatically.
- Thorn Skin exposes a visible, correctable once-per-rest check and a confirmed Spend 1 Hope activation that fills Current Tokens to the higher of 1 or the highest available Spellcast trait value. Current Tokens remains directly correctable with bounded `−/+` controls after activation so a mistaken click cannot remove access to the feature. The player selects Tokens Spent up to Current Tokens; confirming the spend decrements Current Tokens, resets that transient selection to 0, and stages a sourced `Nd6` Feature Roll without spending twice. A completed Short or Long Rest clears its persisted use and tokens. Broader transient-input reset and re-clamping after unrelated persisted-state changes are deferred to the integrated gameplay Character Sheet. Damage reduction and reflected damage remain narrative/table-managed.
- Wild Surge exposes once-per-Long-Rest usage, a confirmed Mark 1 Stress action, and a manually correctable numeric counter from 0 through 6. A completed Short or Long Rest clears the counter, following the SRD's “take a rest” expiration. It does not add the bonus to rolls or automatically mark initial/overflow Stress.
- Disintegration Wave exposes its Spellcast Roll, a transient target-count input, a matching confirmed Stress action, and its once-per-Long-Rest mark. It stores no targets or adversary outcome.
- Safe Haven exposes Spend 2 Hope and a correctable `Resting` reminder toggle. Downtime integration is deferred.
- Banish exposes a Spellcast Roll, a Feature Roll whose d20 count is the higher of `1` or the highest available Spellcast trait value, a correctable Difficulty initialized from the highest feature die, a correctable `Banished` reminder, and once-per-rest usage. The feature stores no adversary identity and Fear-based Difficulty decreases remain explicit player corrections.

### 8. Additional reviewed patterns remain reusable and shallow

- Uncanny Disguise marks 1 Stress and fills correctable tokens to the higher of 1 or the highest available Spellcast trait value. Invisibility first exposes Spellcast Roll (10), then a confirmed Mark 1 Stress action fills the same shared token pattern. Neither card stores the disguised or invisible target or automates advantage.
- Restoration resets its correctable tokens after each Long Rest to the higher of 1 or the highest available Spellcast trait value. Token spending is tracked, while clearing external Hit Points, Stress, conditions, or ailments remains table-managed.
- Spellcharge uses the same derived capacity and correctable token control. Spending N tokens produces visible guidance to add `Nd6` to an existing Damage Roll; it does not create a separate Feature Roll or infer tokens from incoming magic damage.
- Confusing Aura exposes Spellcast Roll (14), once-per-Long-Rest usage, correctable active layers, a confirmed variable Stress-to-layers action, and an `Nd6` Feature Roll. The player corrects or clears layers; the card never decides whether an attack failed or damage applies.
- Invigoration atomically spends selected Hope and requests the matching `Nd6` Feature Roll. A result containing a 6 remains visible evidence; the player restores the applicable usage check manually, including on an ally's sheet.
- Copycat marks once-per-Long-Rest usage, accepts a transient copied-card Level from 1 through 8, spends Hope equal to half that Level rounded up, and stores only a bounded player-entered name note. It does not inspect another player's Loadout or copy executable mechanics.
- Resurrection exposes only Spellcast Roll (20) and its subsequent `1d6` Feature Roll. Permanent Vault movement, resurrection outcome, and the one-week failure restriction remain official text applied by the table.
- Natural Familiar exposes repeatable Spend 1 Hope, Mark 1 Stress, and Spellcast Roll controls. The optional extra Hope for flight uses the same resource action; no familiar entity, active mode, position, command result, or situational damage automation is created.
- Create Construct exposes Spend 1 Hope, the Spellcast Roll used to command it, and its fixed `2d10+3` Physical Damage Roll. The construct remains narrative: no active toggle, entity record, Evasion, traits, Hit Points, position, command resolution, or autonomous behavior is stored or simulated.

### 9. Feature Rolls provide dice, not result-processing workflows

A Feature Roll is a sourced dice surface by default. The sheet does not add a pending mode, a follow-up resolution action, a hard narrative-trigger gate, or an automatic player-resource mutation merely to interpret its result. The player reads the official text and applies the result with the shared correctable sheet controls. A separately approved persistent intermediate value can still be offered explicitly and correctably, as with Banish's reusable Difficulty.

Honed Expertise therefore exposes only its `1d6` Feature Roll. Bonded exposes only one d6 per currently unmarked Companion Stress slot; it does not require the owner's last Hit Point to already be marked and does not mark Companion Stress or clear a Hit Point from the result. Rally exposes one level/card-upgraded Rally Die with a correctable once-per-session use; granting dice to allies, choosing where to add the result, and clearing Stress remain official narrative instructions rather than roll transforms or result consumers.

## Risks / Trade-offs

- [Risk] A general spell attack profile could become an oversized rules engine. → Limit it to sourced roll and damage presentation; keep success, targets, conditions, and consequences external.
- [Risk] Strict reachability validation will fail existing prototypes immediately. → Migrate or remove every flagged declaration in the same change and add focused regression fixtures.
- [Risk] Modular manifests could duplicate shared constructors. → Keep constructors and schema helpers central; manifests contain only reviewed data.
- [Risk] Splitting actions is less convenient than one macro. → Favor correct timing and explicit confirmation; colocate related controls within the same feature.
- [Risk] Uncurated domains still use legacy manual fallback during the nine-increment migration. → Visibly distinguish audited domains in generation/tests and require exact completeness before each domain enters the complete-audit set.

## Migration Plan

1. Introduce the feature-level sourced spell/attack definition and validator rules.
2. Move existing explicit Domain overrides into per-domain manifests without changing their intended coverage.
3. Fix or remove all dangling prototype mechanics and migrate legitimate feature attacks away from hard-coded resolver branches.
4. Update the shared runtime/UI paths and tests, then regenerate the catalog.
5. Update the Domain README backlog to list foundation plus nine independent increments.
6. Land each domain audit separately; rollback of an increment removes only that domain from the complete-audit set and restores its prior generated definitions.

## Open Questions

No foundation-blocking question remains for the reviewed examples. Additional ambiguous cards will be reviewed before their domain increment.

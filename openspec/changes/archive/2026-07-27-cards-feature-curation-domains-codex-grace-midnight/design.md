## Context

The Domain curation foundation and the Arcana/Blade/Bone increment established exact per-domain manifests, sourced Spellcast/Feature/Damage Rolls, reusable state and lifecycle primitives, permanent-Vault choices, correctable modes, and a strict tabletop-aid boundary. Codex, Grace, and Midnight still contain only selected reviewed overrides: 7 of 41 Codex features, 3 of 21 Grace features, and 2 of 21 Midnight features. Their remaining generated definitions inherit legacy fallback classifications that do not count as an audit.

The canonical sources are:

- `content/daggerheart-srd/v1.0/appendix/domain-cards/codex.md`
- `content/daggerheart-srd/v1.0/appendix/domain-cards/grace.md`
- `content/daggerheart-srd/v1.0/appendix/domain-cards/midnight.md`

Codex contributes 41 features because each spell in a Grimoire is an independent feature. Grace and Midnight contribute 21 each, for 83 features in this increment.

## Goals / Non-Goals

**Goals:**

- Give all 83 canonical features an exact manifest entry and explicit `structured`, `partial`, or intentional `manual` classification.
- Reuse generic rolls, resources, usages, lifecycle, trackers, modes, placement policies, attack profiles, and transformations.
- Preserve every Spellcast and Damage Roll at the spell-feature level, including individual Grimoire spells.
- Add only the generic primitives required by SRD behavior that is deterministic and owned by the current character.
- Keep every active mark correctable and every cost or result-sensitive action explicitly confirmed.
- Mark each domain audited independently after exact coverage and focused verification.

**Non-Goals:**

- No target or adversary identities, external HP/Stress/Difficulty/conditions, movement, position, summoned entities, or GM Fear pool.
- No mutation of allies, their cards, their resources, or their rolls.
- No automatic success/failure, Hope/Fear, damage, condition, target, or narrative interpretation from a roll.
- No duplicate Trait Rolls, Reaction Rolls, ordinary weapon attacks, or generic mixed-dice workflows.
- No automation of contextual advantage/disadvantage, one-action bonuses, discounts, reputation, senses, visibility, or GM countdowns.
- No character creation, card acquisition, Experience creation or selection, Experience modifier projection, or final integrated damage-workflow redesign.

## Decisions

### 1. Exact manifests remain the unit of completion

Each parsed feature receives one manifest entry. The three existing Touched definitions remain generated through the shared Touched builder but count as exact entries in their domain manifests. `codex`, `grace`, and `midnight` enter `AUDITED_DOMAIN_KEYS` independently only after parsed and reviewed identifiers are equal and every intentional manual entry has a nonempty rationale.

Alternative considered: treat a Grimoire as one reviewed feature. Rejected because its individual spells have distinct rolls, costs, damage, usages, and rule windows and are already parsed as separate feature IDs.

### 2. Codex curation matrix

| Feature | Planned representation |
| --- | --- |
| Power Push | `partial`: sourced Spellcast attack and Proficiency-scaled `d10+2` magic Damage Roll; knockback and target stay in text. |
| Tava's Armor | `partial`: Spend 1 Hope only; target, temporary Armor Score, replacement casting, and rest expiration remain table state. |
| Ice Spike | `partial`: Spellcast Roll (12) and Proficiency-scaled `d6` physical Damage Roll; summoned spike and target remain text. |
| Slumber | `partial`: sourced Spellcast Roll only; Asleep and GM clearing remain external. |
| Arcane Barrage | `partial`: one selected-Hope action spends the chosen available Hope, marks the correctable once-per-rest use, and requests the same number of d6 as a magic Damage Roll. It does not duplicate a second Spend Hope control. |
| Telepathy | `partial`: one generic Spend 1 Hope control only; target and communication channel remain text. |
| Wild Flame | `partial`: sourced Spellcast attack and `2d6` magic Damage Roll; up-to-three targets and their Stress remain external. |
| Magic Hand | `manual`: the conjured hand is a narrative object with no player-owned cost, roll, or persistent statistic. |
| Mysterious Mist | `partial`: Spellcast Roll (13) only; fog area, visibility, and duration remain text. |
| Adjust Appearance | `manual`: appearance is narrative and has no explicit player-owned cost, roll, or tracker. |
| Parallela | `partial`: Spend 2 Hope only; held target, next attack, and additional target remain text. |
| Illusion | `partial`: Spellcast Roll (14) only; image, location, scrutiny, and duration remain text. |
| Runic Lock | `partial`: Spellcast Roll (15) and a separate correctable once-per-rest usage confirmation after success. |
| Arcane Door | `partial`: Spellcast Roll (13) and separate Spend 1 Hope; portal origin, destination, passage, and closure remain text. |
| Reveal | `partial`: sourced Spellcast Roll only; hidden magic and revealed facts remain external. |
| Levitation | `partial`: sourced Spellcast Roll only; target, position, and movement remain external. |
| Recant | `partial`: Spend 1 Hope only; no card-owned Reaction Roll, target, memory, or result. |
| Rune Circle | `partial`: Mark 1 Stress and an independent `2d12+4` magic Damage Roll; area, adversaries, movement, and repeated damage remain text. |
| Mystic Tether | `partial`: sourced Spellcast Roll only; Restrained, Stress, grounding, and target remain external. |
| Fireball | `partial`: sourced Spellcast attack and Proficiency-scaled `d20+5` magic Damage Roll; reactions, area targets, and half damage remain text. |
| Repudiate | `partial`: expose only its sourced Spellcast Roll plus a separate correctable once-per-rest use; interruption and avoided consequences are not inferred. |
| Create Construct | `partial`: retain Spend 1 Hope, command Spellcast Roll, and fixed `2d10+3` physical Damage Roll without a construct entity or copied profile. |
| Arcane Deflection | `partial`: atomic Spend 1 Hope and correctable once-per-Long-Rest use; attack damage negation remains table resolution. |
| Time Lock | `partial`: sourced Spellcast Roll for the maintain window; object identity and frozen state remain text. |
| Wall of Flame | `partial`: Spellcast Roll (15) and `4d10+3` magic Damage Roll; wall geometry, creatures, and passage remain external. |
| Manifest Wall | `partial`: Spellcast Roll (15), then separate Spend 1 Hope and once-per-rest use; wall and shunting remain text. |
| Teleport | `partial`: Spellcast Roll (16) plus an independently correctable once-per-Long-Rest use. Familiarity, its modifier, destination, success, failure, and arrival remain player/GM resolution from the complete SRD text. |
| Banish | `partial`: retain the reviewed Spellcast Roll, at-least-`1d20` Feature Roll, correctable Difficulty/Banished reminders, and once-per-rest use without adversary identity. |
| Sigil of Retribution | `partial`: retain only the correctable d8 token tracker capped by character Level; GM Fear, marked target, trigger, roll, and clearing stay at the table. |
| Pass Through | `partial`: Spellcast Roll (13) and separate once-per-rest use; creatures, wall/door, and passage remain text. |
| Plane Gate | `partial`: Spellcast Roll (14) and separate once-per-Long-Rest use; destination, gateway, and duration remain text. |
| Codex-Touched | `structured`: retain four-card activation, Mark 1 Stress to add Proficiency to a Spellcast Roll, and free once-per-rest Vault replacement under the exact manifest. |
| Memory Delve | `partial`: sourced Spellcast Roll only; target, question, memories, and GM answer remain external. |
| Shared Clarity | `partial`: atomic Spend 1 Hope and once-per-Long-Rest use; creatures and later Stress distribution remain text. |
| Safe Haven | `partial`: retain Spend 2 Hope and the correctable `Resting` reminder; doorway, occupants, and downtime move remain narrative/future work. |
| Transform | `partial`: exactly one Spellcast Roll (15); object form and damage-ending condition remain player/table narration. |
| Eternal Enervation | `partial`: exactly one independently sourced Spellcast Roll with no fixed Difficulty plus a correctable once-per-Long-Rest use; target and permanent Vulnerable condition remain external. Book of Ronin therefore exposes two Spellcast controls total, one for each distinct spell, never duplicate controls inside either spell. |
| Disintegration Wave | `partial`: Spellcast Roll (18), transient selected target count, matching Stress cost, and once-per-Long-Rest use without storing targets or deaths. |
| Timejammer | `partial`: Spellcast Roll (18) only; affected creatures, time state, and ending action remain text. |
| Magic Immunity | `partial`: Spend 5 Hope activates a correctable magic-immunity declaration until the next rest. The current sheet displays the active immunity and warning but defers authoritative typed-damage rejection to the future integrated damage workflow. |
| Transcendent Union | `partial`: atomic Spend 5 Hope and once-per-Long-Rest use; connected creatures and resource redistribution remain external. |

### 3. Grace curation matrix

| Feature | Planned representation |
| --- | --- |
| Deft Deceiver | `partial`: Spend 1 Hope only; advantage and narrative qualification remain text. |
| Enrapture | `partial`: sourced Spellcast Roll plus separate once-per-rest Mark 1 Stress/use; target attention and target Stress remain external. |
| Inspirational Words | `partial`: Long Rest tokens reset to nonnegative resolved Presence and remain correctable; spending one token leaves the selected ally benefit in text. |
| Tell No Lies | `partial`: sourced Spellcast Roll only; target truth, refusal, Stress, awareness, and range remain external. |
| Troublemaker | `partial`: retain shared Presence Roll text, Proficiency-scaled d4 Feature Roll, and once-per-rest use without processing the highest face. |
| Hypnotic Shimmer | `partial`: sourced Spellcast Roll and separate once-per-rest use; targets, Stunned, Stress, and reactions remain external. |
| Invisibility | `partial`: retain Spellcast Roll (10), separate Mark 1 Stress activation, and correctable tokens capped/reset by `max(1, highest Spellcast trait)`. |
| Soothing Speech | `partial`: explicit Clear 2 own Hit Points after the player confirms the downtime window; ally healing and Tend to Wounds remain text. |
| Through Your Eyes | `manual`: target senses and duration are narrative/external with no player-owned resource or roll. |
| Thought Delver | `partial`: separate Spend 1 Hope and sourced Spellcast Roll; target thoughts, Fear awareness, and GM discretion remain text. |
| Words of Discord | `partial`: Spellcast Roll (13) only; target Stress, forced attack, history, and future penalty remain external. |
| Never Upstaged | `partial`: explicit Mark 1 Stress, `currentTokens` corrected within the temporary project cap of 25, and `spendTokens` bounded by the current pool. The selected value previews `+5` per token; confirming Spend subtracts that amount and resets `spendTokens` to zero without inferring an attack or target. |
| Share The Burden | `partial`: selected amount atomically marks that much own Stress and gains the same Hope with once-per-rest usage; no ally Stress is mutated. |
| Endless Charisma | `partial`: Spend 1 Hope and reroll the chosen Hope or Fear Die from an explicitly selected completed qualifying Action Roll with immutable provenance. |
| Grace-Touched | `partial`: retain four-card activation and self Stress-to-Armor replacement; target HP-to-Stress remains visible guidance. |
| Astral Projection | `partial`: atomic Mark 1 Stress and once-per-Long-Rest use; projection, location, senses, effects, and damage remain text. |
| Mass Enrapture | `partial`: sourced Spellcast Roll and separate Mark 1 Stress action; targets and Enraptured state remain external. |
| Copycat | `partial`: retain Level input, rounded Hope cost, Long Rest use, and bounded opaque note without inspecting or copying another card. |
| Master of The Craft | `partial`: apply permanent-Vault disposition and preserve the complete canonical choice text. `TODO(character-sheet-advanced-experience-benefits)`: expose the character's Experiences for correctable one-at-`+3` or two-at-`+2` selection from the Vault and derive the global modifiers once advanced Character Sheet construction owns stable Experience configuration. |
| Encore | `partial`: sourced Spellcast Roll only; ally damage, copied amount, target, and Fear-result Vault movement remain table resolution. |
| Notorious | `partial`: retain does-not-count and cannot-be-vaulted policy, project its sourced text and Mark 1 Stress control into ownership-active Features instead of Domain Effects, and derive that presentation without copying feature data into the character record. The contextual +10, reputation, food, and prices remain text. |

### 4. Midnight curation matrix

| Feature | Planned representation |
| --- | --- |
| Pick and Pull | `manual`: contextual advantage only. |
| Rain of Blades | `partial`: Spend 1 Hope, sourced Spellcast attack, and Proficiency-scaled `d8+2` magic Damage Roll; targets and Vulnerable extra die remain guidance. |
| Uncanny Disguise | `partial`: retain Mark 1 Stress and correctable tokens initialized/capped by `max(1, highest Spellcast trait)` without disguise identity. |
| Midnight Spirit | `partial`: Spend 1 Hope, sourced Spellcast attack, and `Nd6` magic Damage Roll where `N = max(1, highest Spellcast trait)`; spirit entity, movement, carrying, and target remain text. |
| Shadowbind | `partial`: sourced Spellcast Roll only; targets and Restrained remain external. |
| Chokehold | `partial`: Mark 1 Stress plus an independently callable `2d6` physical Damage Roll; position, Vulnerable, recipient of the extra damage, and application remain text. |
| Veil of Night | `partial`: Spellcast Roll (13) only; darkness, Hidden, advantage, and duration remain text. |
| Stealth Expertise | `partial`: self use atomically marks 1 Stress and swaps a selected completed Fear Duality result to Hope; ally use marks 1 own Stress and leaves the ally result external. |
| Glyph of Nightfall | `partial`: sourced Spellcast Roll and separate Spend 1 Hope; target glyph and Difficulty remain external. |
| Hush | `partial`: sourced Spellcast Roll and separate Spend 1 Hope; target, Silenced area, movement, GM clear, and damage ending remain text. |
| Phantom Retreat | `partial`: first Spend 1 Hope sets a correctable charged reminder that clears at the next rest; a second Spend 1 Hope clears it without storing either position. |
| Dark Whispers | `partial`: separate normal Mark 1 Stress and sourced Spellcast Roll controls, with no special or atomic Spellcast action; channel, target, questions, and GM answers remain text. |
| Mass Disguise | `partial`: Mark 1 Stress only; creature appearances and GM Countdown remain external. |
| Midnight-Touched | `partial`: retain four-card activation and one explicit Mark 1 Stress control. Fear replacement, Fear Die damage addition, qualifying roll, success, and GM effect remain complete narrative guidance. |
| Vanishing Dodge | `partial`: Spend 1 Hope only; incoming attack, Hidden, teleport destination, and ending roll remain external. |
| Shadowhunter | `manual`: low light/darkness, attack advantage, and its conditional Evasion bonus are scene-dependent and receive no toggle or automatic modifier. |
| Spellcharge | `partial`: `currentTokens` are correctable and capped by `max(1, highest Spellcast trait)`; `spendTokens` cannot exceed the current pool. One confirmed `Spend Tokens & Damage Roll` action subtracts the selected tokens, requests `Nd6` Damage Roll, and resets the selection to zero. Incoming damage, successful attack, target, and damage application remain player/table decisions. |
| Night Terror | `partial`: correctable once-per-Long-Rest use plus an independent selected dice count from 1 through the canonical GM Fear maximum of 12 and a sourced `Nd6` Damage Roll. Targets, Reaction Rolls, Horrified, stolen Fear, and damage application remain table procedures. |
| Twilight Toll | `partial`: correctable nonnegative `currentTokens` with no invented SRD capacity and explicit clear for a new target/rest; `spendTokens` cannot exceed the current pool. One confirmed `Spend Tokens & Damage Roll` action subtracts the selection, requests `Nd12` Damage Roll, and resets the selection to zero without storing a target. |
| Eclipse | `partial`: Spellcast Roll (16) and separate once-per-Long-Rest use; darkness, visibility, advantage/disadvantage, target Stress, GM Fear, and damage ending remain text. |
| Specter of The Dark | `partial`: Mark 1 Stress activates a correctable Spectral physical-immunity declaration. The sheet displays the warning; the player clears it after the narrative ending, and future authoritative typed-damage rejection remains deferred. Floating, passage, visibility, targets, and ending trigger remain text. |

### 5. New shared primitives remain semantic

Selected quantities that pay an owned resource use a reusable resource-aware numeric bound. Spend Hope actions may reference current Hope, and Mark Stress actions may reference remaining Stress capacity. The runtime remains authoritative and rejects invalid resource changes atomically; the UI does not invent a fixed gameplay maximum.

Twilight Toll uses the existing optional-cap token state with stricter safe-nonnegative-integer validation. Never Upstaged uses the same tracker family but intentionally applies the project-approved temporary maximum of 25. In either case, increment, decrement, clear, and spend remain correctable and underflow is rejected.

Spellcharge and Twilight Toll share one generic selected-token Damage Roll composition: `currentTokens`, a transient `spendTokens` input bounded by the current tracker, a state spend, and a dynamic Damage Roll whose dice count equals the selected amount. A successful command resets the transient selection; it does not create a persistent pending-roll state. Never Upstaged reuses the selection and spend behavior but previews a numeric `+5` per token instead of creating dice.

Notorious requires generic presentation metadata that projects a non-vaultable, non-counting owned Domain Card into the always-active Features collection while retaining canonical card provenance and runtime actions. The projection is derived and is not copied into `character.features`.

Magic Immunity and Specter of The Dark use one generic typed-immunity declaration conditioned on a correctable toggle. The current increment exposes the type, active state, lifecycle, and warning. `TODO(character-sheet-typed-damage-immunity)`: when the advanced Character Sheet introduces an authoritative typed-damage command, consult active declarations before applying matching damage. Until that command exists, generic resource marks cannot be blocked because they do not identify damage type or even guarantee that the mark represents damage.

Master of The Craft uses existing permanent-Vault placement now. `TODO(character-sheet-advanced-experience-benefits)` owns the future reusable Experience-target selection and global modifier projection after advanced Character Sheet construction establishes stable Experience configuration. This increment does not add provisional Experience-target state that would need to be migrated later.

### 6. Costs, rolls, and later outcomes keep their SRD windows

Shared controls are not duplicated merely because several features use the same operation. Each feature exposes at most one control for each distinct rule operation it owns. Each Grimoire spell retains independent provenance: Book of Ronin therefore has one Spellcast Roll (15) for Transform and one separate Spellcast Roll with no fixed Difficulty for Eternal Enervation, never duplicate controls within either feature.

Costs and rolls remain ordinary reusable controls unless a reviewed feature explicitly needs one confirmed command. Dark Whispers exposes separate Mark Stress and Spellcast controls. Arcane Door, Glyph of Nightfall, and Hush likewise expose their normal resource and Spellcast controls without making the resource button depend on a recorded roll result. The player follows the complete SRD rule window.

Selected token spending and its dynamic Damage Roll are one confirmed action for Spellcharge and Twilight Toll because the selected quantity defines the roll and no useful persistent intermediate state exists. Arcane Barrage similarly spends the selected Hope and requests the matching Damage Roll once. Other Damage Rolls remain independently callable where the rule or table procedure calls for them.

Every completed roll remains result-neutral. Repudiate, Runic Lock, Manifest Wall, Teleport, Eternal Enervation, Encore, Eclipse, and similar features expose correction-safe usage separately when the table determines the rule window. No result automatically consumes a use, moves a card, applies a condition, or changes another entity.

### 7. Verification uses domain checkpoints

After each manifest is complete, exact coverage, catalog validation, focused runtime/persistence/UI tests, and generated-definition freshness run before its key enters `AUDITED_DOMAIN_KEYS`. The combined increment then runs `cards:check`, the full test suite, TypeScript, lint, production build, and responsive visual review with representative Grimoire, permanent-Vault, tracker, reroll, and mode cards.

## Risks / Trade-offs

- [Risk] Forty-one Codex features can hide missing or cross-wired Grimoire actions. → Assert exact feature IDs and inspect spell-level roll provenance in focused tests.
- [Risk] A dynamic selected amount could exceed an owned resource or token pool. → Resolve current resource/tracker bounds at execution time and reject the entire spend-and-roll command on overflow or underflow.
- [Risk] A tracker without an SRD maximum could grow pathologically. → Validate safe nonnegative integers and single-step corrections without presenting the implementation safety guard as a gameplay cap.
- [Risk] Implementing Master of The Craft against provisional Experiences would couple cards to incomplete character creation. → Store only permanent-Vault disposition now and retain an explicit advanced-sheet TODO for stable Experience targets and derived modifiers.
- [Risk] Damage immunity could imply a damage pipeline that does not exist. → Expose a typed active declaration and warning now, then defer enforcement to the documented authoritative typed-damage workflow.
- [Risk] Ownership-projected cards could duplicate persisted features. → Derive Notorious in the Features presentation directly from owned card provenance and never copy it into the character feature array.
- [Risk] Correctable modes can disagree with narrative state. → Treat the player-controlled mode as the explicit declaration and preserve complete ending conditions in official text.
- [Risk] Many partial features could look “unfinished.” → Keep coverage badges and rationales clear: partial means the relevant owned slice is represented, not that the sheet simulates the table.

## Migration Plan

1. Extend and validate shared contracts with backward-compatible optional fields/primitives.
2. Add focused runtime and component tests for each new generic behavior.
3. Curate and audit Codex, then Grace, then Midnight, regenerating each definition file.
4. Existing valid card records receive defaults for newly declared state and presentation metadata; no destructive migration, Experience-target state, or duplicated derived totals is introduced.
5. If a domain checkpoint fails, remove only that domain from the audited set and regenerate; the other audited domains remain valid.

## Open Questions

None. The established automation boundary and the reviewed SRD text determine the proposed representations; any implementation-time SRD discrepancy must stop that individual feature for review rather than invent a rule.

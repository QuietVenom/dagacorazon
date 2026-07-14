## Context

The generated catalog contains 18 always-active Ancestry Cards with two features each and nine always-active Community Cards with one feature each. Their canonical English text is complete in Daggerheart SRD 1.0 at `content/daggerheart-srd/v1.0/core-materials/ancestries.md` and `content/daggerheart-srd/v1.0/core-materials/communities.md`; `pnpm cards:check` confirms the generated content still matches those sources. All 45 definitions currently fall through to the generator's unreviewed `manual` default.

The runtime already provides bounded resources, usage states refreshed by `rest`, `longRest`, or `session`, Level-bounded token state, lifecycle events, active-card stat modifiers, explicit linked roll transforms, immutable persistence, and correctable generic controls. The design therefore curates the families with existing primitives and small aware resolvers rather than modeling table fiction. The Character Sheet is a tabletop aid: the player explicitly marks costs, uses, modes, and tokens; the GM and player resolve narrative and external consequences.

## Goals / Non-Goals

**Goals:**

- Audit all 36 Ancestry and nine Community features against the local canonical SRD with generator-enforced coverage and manual rationales.
- Project deterministic player-owned statistics and declared attack profiles from always-active Ancestry Cards.
- Provide explicit atomic Hope/Stress controls and correctable uses, modes, and tokens where they reduce bookkeeping.
- Reuse Short Rest, Long Rest, session-start, and session-end lifecycle controls with the exact SRD refresh semantics.
- Preserve official rules text and source references for every manual or partially represented consequence.

**Non-Goals:**

- No automatic activation from Hope/Fear, attack, damage, or other dice outcomes.
- No automatic tokens for Seaborne, automatic use consumption for Orderborne, or feature-specific d20/Duality roller.
- No ally, adversary, target, position, movement, condition, inventory-item, GM decision, or external damage model.
- No automatic contextual advantage/disadvantage or situational extra-damage dice when the generic dice controls already let the player assemble the roll.
- No Mixed Ancestry composition workflow; the existing `top`/`bottom` metadata remains intact for that future increment.
- No translation work and no web-derived rules. Internal IDs and enums remain English.
- No persistence version bump; new state uses the existing card-instance record.

## Decisions

### 1. Use explicit allow-list audits for both families

Add `ANCESTRY_FEATURE_AUDIT` and `COMMUNITY_FEATURE_AUDIT` beside the existing Class and Subclass audits. Generation fails if an SRD card or feature is missing, renamed, duplicated, classified differently from the declaration, or intentionally manual without a rationale. The audit is keyed by canonical card and feature IDs, while rules text continues to come exclusively from the SRD.

This is preferred over keyword inference because phrases such as “when you roll with Fear” do not authorize state mutation, and words such as “once per rest” describe bookkeeping without implying a special dice workflow.

### 2. Treat `partial` as successful tabletop support

Coverage describes the player-owned portion represented by the sheet, not whether the full fiction is simulated:

- `structured`: all relevant state the sheet should own is deterministic and represented.
- `partial`: a useful owned cost, use, token, mode, modifier, or linked roll operation is represented; contextual or external consequences stay in the official text.
- `manual`: the rule is already handled by the player, generic dice controls, character creation, or table narration and adding state would duplicate or fabricate authority.

An action button commits only the confirmed player-owned operation. Every active-card state remains editable with runtime-bounded correction controls, including usage marks and Seaborne tokens.

### 3. Ancestry audit matrix

| Ancestry | Feature | Coverage | Sheet-owned representation |
| --- | --- | --- | --- |
| Clank | Purposeful Design | `manual` | Character-creation Experience choice and its permanent modifier remain in the core character editor; no duplicate card selection state. |
| Clank | Efficient | `manual` | Choosing a Long Rest move during a Short Rest is table-managed downtime; the sheet does not count downtime moves. |
| Drakona | Scales | `partial` | Explicitly marks 1 Stress; the player applies 1 fewer Hit Point from the official text. |
| Drakona | Elemental Breath | `structured` | Derived Instinct, Very Close, d8 magic attack using Proficiency; the chosen element and targets remain narrative. |
| Dwarf | Thick Skin | `partial` | Explicitly marks 2 Stress; the player omits the replaced Hit Point from the official text. |
| Dwarf | Increased Fortitude | `partial` | Explicitly spends 3 Hope; the player and GM apply the physical-damage halving. |
| Elf | Quick Reactions | `partial` | Explicitly mark 1 Stress; the player adds advantage with the generic dice controls. |
| Elf | Celestial Trance | `manual` | Additional downtime-move choice remains table-managed. |
| Faerie | Luckbender | `partial` | Correctable once-per-session use plus atomic 3 Hope cost; own or ally reroll is player-managed with generic dice controls. |
| Faerie | Wings | `partial` | Explicit 1 Stress control; flight and the one-attack +2 Evasion context remain with the player and GM. |
| Faun | Caprine Leap | `manual` | Movement permission and obstacle traversal are narrative. |
| Faun | Kick | `partial` | Explicit 1 Stress control; extra 2d6 and knockback remain player-managed. |
| Firbolg | Charge | `partial` | Explicit 1 Stress control; movement qualification, targets, and d12 damage remain player-managed. |
| Firbolg | Unshakable | `manual` | The player can roll the d6 generically and simply avoid the pending Stress on a 6. |
| Fungril | Fungril Network | `manual` | The generic roller covers the Instinct Roll (12); communication is narrative. |
| Fungril | Death Connection | `partial` | Explicit 1 Stress control; corpse recency, emotion, and memory are GM-facing fiction. |
| Galapa | Shell | `structured` | Add Proficiency to both damage thresholds with source provenance. |
| Galapa | Retract | `partial` | Correctable retracted mode and atomic 1 Stress entry; physical resistance, movement, and disadvantage remain visible guidance. |
| Giant | Endurance | `structured` | Add one Hit Point slot with source provenance. |
| Giant | Reach | `partial` | Upgrade resolved player attack profiles from Melee to Very Close; non-profile ability, spell, and narrative range remains readable guidance. |
| Goblin | Surefooted | `manual` | Ignoring contextual Agility disadvantage is handled in the generic dice pool. |
| Goblin | Danger Sense | `partial` | Correctable once-per-rest use plus atomic 1 Stress cost; the adversary reroll is never executed or stored. |
| Halfling | Luckbringer | `partial` | Explicit session start grants bounded Hope to the owner; party Hope remains table guidance and no ally records are created. |
| Halfling | Internal Compass | `manual` | The player rerolls the Hope Die with generic dice controls; no persistent state changes. |
| Human | High Stamina | `structured` | Add one Stress slot with source provenance. |
| Human | Adaptability | `partial` | Explicit 1 Stress control after player confirmation; the Experience qualification and reroll remain player-managed. |
| Infernis | Fearless | `partial` | Explicit 2 Stress cost and optional linked owner Duality result transform; GM Fear and narrative resolution remain external. |
| Infernis | Dread Visage | `manual` | Hostility and intimidation advantage are contextual dice choices. |
| Katari | Feline Instincts | `partial` | Explicit 2 Hope cost; the player may reroll the Hope Die through existing generic/linked roll controls. |
| Katari | Retracting Claws | `manual` | The generic Agility Roll is sufficient and Vulnerable belongs to an external target. |
| Orc | Sturdy | `manual` | Adversary attack disadvantage is GM-owned and the visible HP count already communicates applicability. |
| Orc | Tusks | `partial` | Explicit 1 Hope cost; successful attack context and extra d6 remain player-managed. |
| Ribbet | Amphibious | `manual` | Breathing and movement permissions are narrative. |
| Ribbet | Long Tongue | `partial` | Derived Finesse, Close, d12 physical attack using Proficiency with atomic 1 Stress per confirmed use; grabbing remains narrative. |
| Simiah | Natural Climber | `manual` | Balancing and climbing advantage are contextual dice choices. |
| Simiah | Nimble | `structured` | Add +1 Evasion with source provenance. |

The resulting Ancestry distribution is 5 `structured`, 18 `partial`, and 13 intentional `manual` features.

### 4. Community audit matrix

| Community | Feature | Coverage | Sheet-owned representation |
| --- | --- | --- | --- |
| Highborne | Privilege | `manual` | Social context and advantage remain player/GM adjudication. |
| Loreborne | Well-Read | `manual` | Subject relevance and advantage remain player/GM adjudication. |
| Orderborne | Dedicated | `partial` | Correctable once-per-rest use; sayings stay in official text and the player assembles d20 Hope plus d12 Fear with generic dice controls. |
| Ridgeborne | Steady | `manual` | Terrain, environment, survival relevance, and advantage are contextual. |
| Seaborne | Know the Tide | `partial` | Level-bounded editable tokens, explicit spend/decrement, and session-end clear; Fear rolls never add tokens automatically. |
| Slyborne | Scoundrel | `manual` | Criminal context, lies, hiding, and advantage are narrative. |
| Underborne | Low-Light Living | `manual` | Lighting, activity, and advantage are table facts. |
| Wanderborne | Nomadic Pack | `partial` | Correctable once-per-session use plus atomic 1 Hope cost; the mundane item and inventory consequence remain player/GM fiction. |
| Wildborne | Lightfoot | `manual` | Silent movement and contextual advantage remain narrative. |

The resulting Community distribution is 3 `partial` and 6 intentional `manual` features. No Community feature needs full `structured` coverage because each useful mechanical tracker remains attached to a contextual table outcome.

### 5. Reuse existing lifecycle and correction semantics

- `refresh: "rest"` resets on completed Short Rest or Long Rest: Danger Sense and Dedicated.
- `refresh: "session"` resets through explicit session start: Luckbender and Nomadic Pack.
- Know the Tide tokens clear on explicit session end and have `maximum: level`.
- Retract is a player-correctable mode; entering it can mark Stress atomically, and the player can exit/correct it without waiting for an inferred event. Its damage and movement consequences remain in the official text because the sheet has no authoritative damage-mode engine.
- Usage and token controls stay editable after action consumption. Action validation owns bounds; components only render the available correction commands.

Roll completion never calls these transitions. This explicitly rejects automatic Know the Tide tokens after Fear and automatic activation/consumption based on a qualifying roll.

### 6. Extend attack projection narrowly, not the dice roller

Generalize the existing derived-card-attack projection enough to return multiple sourced profiles and add Elemental Breath and Long Tongue. Apply Giant Reach only to resolved player-owned attack profiles whose range is authoritatively known. Do not create an adversary target, roll the attack automatically, or store the chosen breath element because the element does not change its d8 magic profile.

Orderborne's d20 Hope Die, Halfling and Katari rerolls, Firbolg's d6, and situational extra-damage dice do not justify new roller screens. Existing mixed/custom dice controls plus official text are the intended tabletop interface. A linked roll transform may be reused only where it already fits cleanly and remains explicitly player-confirmed; it is not required for coverage.

### 7. Persistence remains canonical and version-stable

Generated definitions keep canonical source references and official text outside the character record. Existing instance state persists only mutable usages, tokens, and modes. Stat modifiers and derived attacks are recomputed from active definitions after hydration. Bounds are revalidated against the current Level, so lowering a Seaborne token maximum never corrupts the record and further increments/spends remain safe.

## Risks / Trade-offs

- [A `manual` classification can look like missing work] → Record a per-feature rationale and state explicitly that generic dice or table narration already provides the correct interaction.
- [Players can correct marks contrary to the fiction] → This is the intended tabletop trust model; runtime bounds prevent invalid numeric state, while the table owns honest application.
- [Session-start Luckbringer affects only the owner] → Label the unresolved party benefit clearly and never fabricate ally state.
- [Giant Reach cannot rewrite every prose range] → Apply it to authoritative resolved attack profiles and keep the complete rule visible for other uses.
- [Damage alternatives could turn the sheet into a second damage engine] → Apply only the confirmed Hope/Stress operation and leave Hit Point reduction and damage halving to the official text and table.
- [Level decreases can leave excess Seaborne tokens] → Clamp or reject future mutations safely without destructive hidden rewrites; expose correction controls and test hydration at changed Level.

## Migration Plan

1. Add generator audit tables and curated overrides, then regenerate Ancestry and Community definitions.
2. Add deterministic modifiers, derived attacks, confirmed resource actions, usages, modes, and token lifecycle behavior using existing runtime primitives and narrow aware resolvers.
3. Verify generic active-card state controls expose correction paths and add only the minimal labels/actions needed for the curated definitions.
4. Run generation checks, unit/component/persistence tests, full lint/type/build verification, and mobile/desktop keyboard QA.
5. Mark both README TODOs done and identify Domain curation as next. Rollback consists of reverting the generated definitions, runtime additions, and docs together; persisted schema remains compatible.

## Open Questions

None. The user explicitly confirmed the tabletop-aid trust model, manual token acquisition, editable use marks, generic dice handling, and the no-narrative/no-adversary boundary.

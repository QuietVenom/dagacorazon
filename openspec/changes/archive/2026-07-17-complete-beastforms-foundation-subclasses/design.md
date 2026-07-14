## Context

The card catalog contains 353 features and already separates canonical mechanics from English SRD content. Class Card curation added typed state, lifecycle, immutable roll transforms, partial external instructions, persistence, and generic mobile controls, but Druid intentionally stopped at a two-value Beastform mode because no auxiliary definitions existed.

The SRD defines 24 Beastform categories. Most have fixed tier, trait, Evasion, attack, advantages, and features; Legendary/Mythic Beast and Hybrid forms compose canonical pieces from lower-tier forms. Beastform also changes which attacks and card actions are available. These rules are not cards themselves, so forcing them into the `CardDefinition` union would blur ownership, activation, and Loadout rules.

Foundation Subclasses form a bounded second block: 18 cards and 27 features, close to the 24 Class features curated in the preceding change. They exercise permanent capacity modifiers, exclusive modes, per-option uses, roll additions and transformations, session dice, event expirations, and partial external consequences. Companion and Prepared depend on intentionally deferred systems.

Constraints:

- English SRD content is canonical; visible localization remains out of scope.
- Persist IDs and mutable selections only, never copied official definitions.
- Only character-owned state is mutated automatically.
- Dice results are not authoritative game events: a roll with Hope or Fear never grants resources or activates features without explicit player or GM confirmation.
- Resource buttons use global atomic bounds: unavailable Hope cannot be spent and Stress, Hit Points, or Armor Slots cannot be marked beyond resolved capacity.
- The Character Sheet has no adversary aggregate or online-table authority. It never stores an adversary target or mutates adversary Hit Points, Stress, Difficulty, conditions, position, attacks, or damage; the player reports results and the GM resolves them outside the sheet.
- Existing card actions remain atomic and runtime-authoritative.
- No rules-text parsing at runtime and no new external dependency.
- `resources/cards/README.md` is updated only after implementation and quality gates succeed.

## Goals / Non-Goals

**Goals:**

- Generate and validate all 24 Beastform definitions and English content.
- Resolve standard, Evolved, and Hybrid selections deterministically from canonical IDs.
- Project Beastform statistics, attack data, restrictions, and curated player-owned features without mutating base character or Equipment definitions.
- Curate all 27 Foundation features with explicit automation coverage and manual rationale where applicable.
- Reuse current card mechanics and UI controls, extending them only for official rules that cannot be represented today.
- Preserve and migrate persisted character data safely.
- Finish with regression, build, visual verification, and README backlog updates.

**Non-Goals:**

- Ranger Companion definitions, sheet, attacks, Stress, or leveling.
- Specialization or Mastery Subclass features.
- Initial character creation, Prepared acquisition, level-up acquisition UI, or Mixed Ancestry.
- Ally, adversary, scene, position, or GM-state models.
- Spanish or Brazilian Portuguese official card content.
- Homebrew Beastforms, cards, mechanics, import/export, or editor work.
- Fully automatic recognition of narrative circumstances that the Character Sheet cannot observe.

## Decisions

### Generate a separate Beastform auxiliary catalog

Add generated `resources/cards/definitions/beastforms.json` and `resources/cards/content/en/beastforms.json` plus a small typed catalog module. Definitions hold canonical mechanical keys and source references; content holds names, examples, advantages, and official rules text. `cards:generate` and `cards:check` own both outputs.

This keeps Beastforms out of `CardDefinition`, avoiding fake activation modes, ownership, Loadout locations, and Recall policies. Hand-maintained runtime objects were rejected because they would bypass the existing deterministic generation and validation boundary.

### Use one dedicated Beastform selection state

Replace the Druid's placeholder `mode` with a declared Beastform selection state containing only:

- active Beastform definition ID;
- source form IDs for Evolved or Hybrid forms;
- selected canonical advantage and feature IDs for Hybrid forms;
- optional Evolution trait.

The resolved attack and modifiers are derived from catalogs each time. A dedicated state shape is simpler and safer than introducing arbitrary JSON state or a generalized cross-catalog query language. If a future auxiliary system demonstrates the same shape, the contract can be generalized then.

### Resolve composed forms through one pure projection

Implement a pure resolver that validates tier, source forms, distinct selections, selection ownership, and required counts, then returns one effective profile. Standard forms return their definition directly; Evolved forms apply declared bonuses to one source; Hybrid forms combine only the selected advantages and features plus their own base profile and cost.

All derived modifiers and attacks carry Beastform definition and feature provenance. The resolver does not mutate character, Equipment, or catalog data.

### Represent Beastform attack and restrictions as derived runtime state

An active form exposes one alternate attack profile using its range, trait, damage expression/type, and the character's Proficiency. The Character Sheet presents that profile in place of weapon attack controls while transformed. Equipment remains equipped and unchanged.

Action availability receives derived restrictions: equipped weapon attacks and Domain features that cast spells are rejected before costs or uses; non-spell Domain features, Class/Subclass/Ancestry/Community features, existing Armor Slots, and spells already active remain intact. A boolean `spell` card subtype alone is insufficient because Codex Grimoires contain multiple features, so restriction checks use canonical card/feature metadata rather than visible text.

### Add a minimal pure character-event pass

Add a runtime entry point for supported resolved character-owned events and call it from the existing Character Sheet state boundary after the owning mutation resolves. This increment needs completed incoming damage severity, reaching maximum marked Hit Points, resolved roll outcome/type, resource changes, and existing lifecycle events.

The pass evaluates declared conditions and expirations exactly once and returns updated cards plus sourced partial instructions. It is not a general event bus and does not observe table, position, allies, adversaries, or narrative state.

### Curate Foundation features through explicit generator overrides

Follow the Class curation pattern: every Foundation feature receives an explicit override. Structured mechanics mutate or derive character-owned state; partial mechanics execute owned costs/state and emit typed external instructions; manual features require a deliberate rationale.

Foundation-specific boundaries:

- Companion stays partial until Ranger Companion exists.
- Prepared stays partial until acquisition/progression UI exists.
- Path Forward and Well-Connected stay manual because they are narrative; Face Your Fear stays manual because its player-confirmed extra damage does not change a canonical player statistic.
- Elementalist stores its canonical element in mutable card state so an existing character can use the feature without adding a creation wizard.
- Ally/adversary effects from songs, healing, Revenge, Spirit Weapon, and similar features remain partial.
- Qualifying roll text may gate an explicit action, but a completed or accidental roll never executes that action by itself.
- Situational extra dice remain visible rules guidance unless their result is deliberately linked to authoritative Character Sheet state; card-specific dice buttons are not added solely because rules text mentions a die.

### Separate Beastform profile projection from contextual feature management

The active Beastform's canonical trait bonus, Evasion bonus, attack profile, thresholds, resistance, and other deterministic player-owned modifiers are derived automatically. Hybrid source IDs plus selected advantage and feature IDs are persisted and their complete rules text is displayed on the active form.

Selected advantages and contextual features remain player-managed when they depend on movement, an attack qualification, a GM answer, another creature, an adversary condition, or external damage. Their explicit Hope, Stress, Armor Slot, usage, or player-owned mode may be represented by a confirmed control, but the control does not claim to resolve the external consequence. For example, Mythic Hybrid always projects `Strength +3`, `Evasion +2`, and its `Strength Melee d12+10 physical` attack; Bird's-Eye View, Vicious Maul, Venomous Strike, and Fleet remain visible selected rules whose situational application is managed by the player.

Card mechanics do not emit executable adversary targets. If official text says an adversary marks Hit Points or Stress, becomes Vulnerable or Poisoned, rerolls, moves, or receives damage, that text remains visible and the player communicates the result to the GM. This preserves GM authority to interpret or change the consequence for the current fiction.

### Extend existing controls before adding specialized UI

Modes, values, stored dice, usages, actions, alternatives, and external instructions continue through `CharacterCardsPanel`. Only Beastform needs a specialized selector and active profile because tier filtering and Evolved/Hybrid composition cannot be expressed by the current scalar controls.

The selector is rendered within the Druid Class feature, is keyboard operable, previews total cost and resolved stats, and remains single-column at narrow widths. The active profile includes an explicit leave action and accessible reasons on restricted controls.

### Migrate persisted card state instead of duplicating definitions

The record continues to persist only canonical IDs and mutable values. If the new Beastform state shape requires a record-version bump, add a deterministic migration from the current version. A legacy active/none Beastform mode cannot identify a form, so migration clears only that unresolved placeholder while preserving the character, cards, resources, usages, Equipment, and Evolution state that remains valid.

Unknown or invalid Beastform references remain recoverable validation errors and are never replaced with fabricated definitions.

## Risks / Trade-offs

- [Beastform unique features expand the mechanic surface] → Curate each feature, structure only player-owned effects, and keep positional/external effects partial instead of adding target models.
- [Hybrid composition is combinatorial] → Persist selections and resolve them from canonical source definitions; never generate every possible Hybrid permutation.
- [Foundation curation touches many trigger types] → Reuse immutable roll/event provenance and add only contexts demanded by the 27 reviewed features.
- [Automatic exits could run twice] → Process completed events through one pure post-mutation boundary and identify applied source/event pairs.
- [Domain spell blocking can be too broad] → Validate canonical feature metadata and test Grimoires and non-spell Domain abilities explicitly.
- [Existing saves contain the placeholder Beastform mode] → Provide a versioned migration that clears only an unresolvable active placeholder and preserves unrelated state.
- [The combined increment is larger than one family] → Keep implementation ordered: catalog and projection first, then Foundation curation, then UI/QA; do not pull Companion or later tiers into scope.

## Migration Plan

1. Add Beastform types, generator output, validation, and catalog tests without changing runtime behavior.
2. Add selection resolution and persistence migration with round-trip tests.
3. Replace Druid placeholder entry/projection and add derived attacks, restrictions, and exits.
4. Curate Foundation overrides class by class, extending mechanics only when a reviewed feature requires them.
5. Add specialized Beastform UI and reuse generic Foundation controls.
6. Regenerate catalogs and run all regression and quality gates.
7. After every task and gate passes, update `resources/cards/README.md` counts, completed increments, and remaining backlog.

Rollback is the inverse application-code/catalog change plus restoration of the prior record reader. Persisted canonical Beastform IDs are additive; rollback must preserve raw unsupported records rather than overwrite them.

## Open Questions

None blocking. Ranger Companion, Prepared acquisition, unconnected target state, localization, and Homebrew are explicitly deferred and represented by partial/manual boundaries rather than unresolved design decisions.

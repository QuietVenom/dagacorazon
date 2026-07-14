## Context

The repository currently has four useful but separate pieces: a 279-card generated catalog, schema v2 mechanics and validation, a pure card runtime with Codex-Touched as its executable vertical slice, and a mobile-first Character Sheet driven by preview data. The runtime has minimal Loadout/Vault and usage refresh support, but its trigger context only covers unresolved rolls, its resource mechanic only supports spending Hope and marking Stress, and the sheet neither loads nor persists card instances.

The English SRD remains canonical. Mechanical IDs, enum values, traits, domains, and persisted keys remain English; visible content uses the requested locale with English fallback. The implementation must remain usable without a backend and must not duplicate official definitions in saved character data.

## Goals / Non-Goals

**Goals:**

- Deliver one playable end-to-end card flow in the Character Sheet.
- Complete all nine Touched cards with the smallest typed contract that expresses their official rules.
- Complete the normal Domain Card ownership, Loadout, Vault, Recall, level-up placement, exception, and rest behavior required by that flow.
- Persist canonical references and mutable state through the existing local-storage boundary.
- Keep rules resolution pure, testable, localized, and independent from React.

**Non-Goals:**

- Curating all 353 catalog features.
- Building a generic rules engine, event bus, workflow system, or adversary state model.
- Beastforms, Ranger Companion, class tables, Mixed Ancestry, homebrew editing, or versioned import/export.
- Completing official Spanish or Brazilian Portuguese card translations.
- Replacing the local persistence bridge with a database.

## Decisions

### 1. Keep one canonical character record and derive the view

Persist a versioned character record containing character-owned values and card instances. A card instance contains only an instance ID, `definitionId`, location, and state map. Catalog content, mechanics, and modifiers are joined during hydration and resolution.

The existing `PlayerCharacterSheet` can remain the resolved view used by stat and equipment functions during the transition, but official ancestry, community, class, subclass, and feature content must be projected from definition IDs rather than persisted as copied text.

**Why:** This enforces the persistence requirement, prevents stale translations and duplicated modifiers, and gives React one resolved input model.

**Alternative considered:** Persist the current sheet object with resolved card content. Rejected because it duplicates official definitions and makes language changes and catalog corrections unsafe.

### 2. Extend the runtime with a small discriminated trigger union

Add only the trigger contexts required by Touched behavior: Duality Roll, trait roll before rolling, successful attack, incoming successful attack, pending resource change, completed damage marks, and pending GM Fear gain. Each context exposes typed fields such as `hopeDie`, `fearDie`, `trait`, or `amount`.

Numeric expressions gain explicit trigger references for the few numeric fields required by these contexts. Arbitrary string paths and a general expression language are not introduced.

**Why:** Discriminated unions keep validation exhaustive and tests readable while avoiding an event framework.

**Alternative considered:** A generic event name plus `Record<string, unknown>`. Rejected because invalid homebrew and runtime states would only fail during execution.

### 3. Return typed trigger mutations instead of owning external systems

`executeCardAction` remains pure and returns the next character, next cards, roll or damage modifiers, and an optional typed trigger mutation. Self resources are applied directly. Attack outcome changes and target-resource substitutions are returned to the caller because this change does not introduce adversary ownership.

The entire command is validated before its result is returned. Resource costs, selected alternatives, usage consumption, and result mutations are atomic from the caller's perspective.

**Why:** Bone, Arcana, Midnight, Splendor, and Grace need to change a pending result, but the Character Sheet must not fabricate an encounter model.

**Alternative considered:** Mutate arbitrary target records from the card runtime. Rejected because targets are not part of character state and the ownership boundary would be unclear.

### 4. Model alternatives directly on actions

An action may define common steps plus a small list of named alternatives, each with its own steps. Execution input provides one alternative ID when alternatives exist. This covers Sage trait choice and Splendor resource choice without modes, nested actions, or conditional scripting.

**Why:** Alternatives are definition data, validate statically, and map directly to accessible radio controls in the UI.

**Alternative considered:** Create separate actions for every choice. Rejected because usage, trigger, and shared behavior would be duplicated and could drift.

### 5. Generalize the existing resource mechanic narrowly

The resource mechanic supports the character resources required by Touched cards: Hope, Stress, Hit Points, and Armor Slots, with the valid operations spend, mark, gain, and clear. Validation enforces valid resource-operation pairs, bounds, and whether a change is a cost, direct effect, or trigger replacement.

**Why:** These are existing Character Sheet resources and avoid one mechanic type per resource.

**Alternative considered:** A universal JSON Patch mechanic. Rejected because it bypasses rules validation and couples definitions to storage layout.

### 6. Express Loadout exceptions as definition policy

Domain Card definitions receive optional Loadout policy flags with normal defaults: count toward the limit and allow Vault placement. Notorious overrides both defaults. Counting, collection validation, Recall, rest rearrangement, and level-up acquisition all consult the same policy helpers.

The presence of a card instance in the character record means the character owns it; no second ownership collection is introduced.

**Why:** One policy source prevents limits and movement rules from diverging, and only one official card currently needs the exception.

### 7. Use explicit commands for lifecycle boundaries

Use distinct operations for rest start, Short Rest completion, and Long Rest completion. Rest start opens free rearrangement; completion applies refresh transitions. These are direct runtime functions or commands, not published global events.

**Why:** The SRD assigns movement and refresh to different moments. Explicit names are simpler and harder to call incorrectly than an ambiguous `rest` event.

### 8. Add a Character Sheet card container and focused presentational components

A client-side character container owns the persisted record and invokes pure domain functions. It projects the resolved sheet and passes focused props to the existing sheet plus small card components for Loadout, Vault, card details/actions, alternatives, state controls, and rest controls.

The UI does not reproduce rule eligibility logic. It may request an availability description for presentation, but submission always calls the runtime as the authority. Existing collapsible, touch-target, color, and localization patterns are reused.

**Why:** This prevents the already large sheet component from becoming the rules engine while avoiding a new state-management dependency.

**Alternative considered:** Add card state and rules directly to `player-character-sheet.tsx`. Rejected because it would mix persistence, orchestration, rules, and presentation in one component.

### 9. Keep catalog schema v2 for this pre-persistence additive extension

The definition envelope and existing mechanics remain compatible within this repository; generator, validator, runtime, and generated definitions change atomically. The persisted character record receives its own initial version. Catalog schema versioning will be revisited when homebrew import/export creates external compatibility requirements.

**Why:** A version bump currently adds migration ceremony without an external consumer, while the persisted format needs an independent lifecycle.

## Risks / Trade-offs

- **Typed triggers grow as more cards are curated** → Add variants only when an official rule requires them; do not anticipate all 353 features.
- **Grace and Bone depend on player-confirmed external context** → Return typed results and label unverified external resolution as partial in the UI.
- **The current preview model contains copied feature text and a card-derived modifier** → Introduce the canonical record/projector before wiring cards to avoid double application.
- **Local storage can contain stale or invalid data** → Version records, validate on hydration, preserve invalid raw data, and show a recoverable error.
- **Rest and Recall commands can combine multiple changes** → Validate the complete proposed collection and resources before returning the next state.
- **The Character Sheet component is already large** → Add a container and focused card components; avoid unrelated visual refactoring.

## Migration Plan

1. Commit or otherwise preserve the current staged catalog/runtime/Character Sheet baseline before implementation.
2. Add contract variants, validator support, generator curation, and runtime tests for Touched cards without connecting UI.
3. Add Loadout policy and explicit Recall/rest/level-up commands with tests.
4. Add the versioned canonical character record, hydration/projector, and local persistence adapter; migrate preview data in code rather than user data.
5. Connect the Character Sheet container and card components, then remove duplicated official feature/modifier data from the preview flow.
6. Run card generation checks, unit/integration tests, lint, TypeScript, build, and mobile/desktop browser verification.

Rollback is code-only while no production persisted character-card record exists. Once local records are written, rollback must leave their storage key untouched so a later compatible version can recover them.

## Open Questions

- Whether the initial local character record should share the existing brew storage module or use a dedicated `dagacorazon.characters` key. The recommended default is a dedicated key because characters and brews have different lifecycles.
- Whether a user-confirmed incoming attack should mark Bone-Touched as structured or partial in UI. The recommended default is structured mechanics with an explicit “player-confirmed trigger” indicator; Grace remains partial where an external target is not owned by the sheet.

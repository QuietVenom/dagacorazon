## Context

The repository already has a definition-driven card catalog, a pure card runtime, versioned character persistence, one container that commits character mutations, and generic mobile-first card controls. The previous Foundation/Beastform change formalized an automation boundary after the 24 Class features had already been curated, so the Class definitions and tests need a full reconciliation rather than isolated patches.

Beastbound's Foundation feature currently remains `partial` and intentionally fabricates no companion state. The canonical local SRD defines Companion identity, Evasion 10, Experiences, attack, damage handling, Training, and lifecycle. The official Daggerheart Ranger Companion sheet additionally establishes three base Stress slots and three possible Resilient additions. Companion state belongs to the current player's sheet, but targets and narrative consequences do not.

## Goals / Non-Goals

**Goals:**

- Complete an explicit, test-backed boundary audit of all 24 Class features.
- Preserve useful player-owned state and linked roll behavior without making rolls authoritative game events.
- Add the smallest complete Ranger Companion aggregate required by the Beastbound Foundation rules.
- Reuse global resource, roll, lifecycle, source-provenance, persistence, and container boundaries.
- Keep Companion UI accessible and operable on mobile and desktop.

**Non-Goals:**

- Character creation, level-up acquisition UI, or automatic Subclass card acquisition.
- Curating the 24 Specialization or 24 Mastery features, including executable Expert Training, Battle-Bonded, Advanced Training, or Loyal Friend behavior.
- Modeling allies generally, adversaries, multiplayer synchronization, encounter damage, or GM state.
- Companion image upload, localization content, homebrew, or a generic pet framework.
- Adding dedicated dice workflows for situational extra damage that does not change persistent sheet state.

## Decisions

### 1. Model Companion as one optional player-owned aggregate

Add one optional Ranger Companion record to the versioned player character rather than encoding its identity, Experiences, attack description, Stress, and Training across Foundation card state keys. Gate it by the active Beastbound Companion Foundation card.

This gives the aggregate one validation and persistence boundary while the card remains the source that grants access. It avoids a generic entity system and avoids misclassifying the Companion as an external ally or adversary.

Alternative considered: represent every field as generic card state. Rejected because current state primitives are intended for compact official feature state, not player-authored names, Experience collections, attack configuration, and coordinated capacity validation.

### 2. Keep official Training definitions static and persist selections only

Create canonical English IDs and definitions for the eight Training options, including repeat limits and branch/target requirements. Persist option IDs and their mutable selections; derive Evasion, Hope capacity, Stress capacity, attack steps, Experience bonuses, and actions each time.

The base Training budget is `max(level - 1, 0)`. The future Specialization/Mastery change can add its official extra selections through its own sourced modifier; this change does not curate those cards early.

Alternative considered: persist already-calculated Companion totals. Rejected because it duplicates official definitions and makes catalog corrections or card removal unsafe.

### 3. Reuse pure domain functions and shared resource operations

Introduce focused Companion types, validation/resolution, and command functions alongside the existing character/card domain modules. Companion commands return the same kind of immutable character result consumed by the container and call the shared player resource helper for Hope, Hit Points, Stress, and Armor Slots.

Companion Stress has its own bounded helper because it is auxiliary state, but it follows the same atomic validation semantics. No class hierarchy, dependency injection, or second action engine is introduced.

Alternative considered: generalize the card runtime into an arbitrary entity engine. Rejected under KISS/YAGNI because only one owned auxiliary aggregate is required.

### 4. Audit Classes from official text to definition to runtime

Use a 24-feature reviewed coverage table and targeted generator/runtime/UI tests. Retain persistent player-owned mechanics such as Rally Dice, Prayer Dice, Unstoppable, Ranger's Focus mode, and Strange Patterns. Correct missing owned destinations and lifecycle windows. Remove executable behavior when its only outcome is adversary, ally, positioning, scene, or narrative state.

Completed rolls never mutate Class or Companion state by themselves. Features with qualifying roll text require an explicit action and linked source result. Situational extra damage remains visible guidance unless it changes persistent player state.

### 5. Use one specialized Companion panel with existing primitives

Render a collapsible Companion panel for eligible Beastbound characters. Reuse existing resource markers, action buttons, roll bridge, coverage labels, disabled reasons, and container persistence. Keep configuration and Training in the same section so the mobile flow follows profile, current state, actions, then advancement details.

The UI requests commands and renders resolved output; it does not calculate Training effects or resource bounds. It shows full official guidance for external consequences and reports attack/damage results to the player without creating a target record.

Alternative considered: render Companion entirely inside the generic feature card. Rejected because its profile, player-authored fields, Stress track, Experiences, and Training choices are a small sheet rather than a single feature control.

### 6. Version and migrate the character record

Bump the persisted character record version and explicitly migrate the previous supported version by adding no Companion. Hydration validates the aggregate and canonical Training IDs before projection. Unsupported or malformed payloads preserve the raw stored value and report the existing recoverable error boundary.

### 7. Map Companion recovery to the existing Long Rest lifecycle

Use the existing Long Rest lifecycle command as the application's authoritative boundary for returning an unavailable Companion and clearing one Stress. Downtime Stress synchronization is an explicit player-owned command carrying the amount actually cleared from the owner. This avoids adding a second overlapping rest state machine.

## Risks / Trade-offs

- [The Companion is player-owned but acts as a separate fictional creature] -> Keep only its sheet-owned values executable; positioning, targets, scene behavior, follow-up advantage, and external damage remain guidance.
- [Training limits depend on character progression not yet implemented] -> Derive the base allowance from current Level and validate selections; defer acquisition UX and extra Specialization/Mastery allowances.
- [Adding an aggregate changes persisted records] -> Add one explicit previous-version migration and round-trip/invalid-payload regression tests.
- [Class audit can expand into broad dice-roller work] -> Implement only owned stored-die destinations and linked transformations already supported by the roll bridge; keep situational extra dice manual.
- [Companion controls could overload the existing card panel] -> Use one collapsible specialized section and preserve generic controls for ordinary card actions.

## Migration Plan

1. Add canonical Companion definitions, types, resolver, and validation without changing saved records.
2. Add the new record version and migrate the previous version to `companion: null`.
3. Add pure Companion commands and Foundation integration, then wire the container and UI.
4. Regenerate Class definitions after the audit and run catalog, runtime, persistence, component, and visual regression checks.
5. Roll back by reverting the new version and code together; never overwrite an unsupported raw saved record during hydration.

## Open Questions

None. The local English SRD remains the canonical rules source; the official Ranger Companion sheet is used only to supply the visual sheet's omitted Stress-slot capacity and Training repeat limits.

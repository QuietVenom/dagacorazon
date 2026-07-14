## Context

The Character Sheet UI grew alongside the complete card-curation program. Its
runtime behavior is now stable, but the presentation layer concentrates several
independent responsibilities:

- `components/character-cards-panel.tsx` is 1,067 lines and combines card
  collections, card articles, action forms, state correction, lifecycle and
  Recall controls, Beastform, and Ranger Companion behind an approximately
  25-property component interface.
- `components/player-character-sheet.tsx` is 823 lines and combines identity,
  defenses, traits, health, resources, attacks, equipment, effects, and
  character details.
- `components/player-character-container.tsx` correctly owns browser-backed
  persistence and runtime command orchestration, but constructs the complete
  flat card-panel callback surface inline.
- `components/character-cards-panel.test.tsx` is 770 lines of server-rendered
  structural assertions. It protects broad markup coverage but cannot exercise
  focus, keyboard input, local form state, or actual user interaction.

The archived runtime refactor established stable public card-engine façades.
This UI refactor can therefore target those supported imports without moving or
copying game rules. The application uses a Next.js Client Component boundary
for the persisted interactive sheet; splitting files does not by itself make
that subtree server-rendered or reduce its JavaScript bundle.

## Goals / Non-Goals

**Goals:**

- Keep the current public Character Sheet component imports and composition
  contract compatible.
- Give card presentation, generic controls, special panels, sheet sections, and
  browser orchestration cohesive owners.
- Replace the card panel's flat prop list with focused explicit contracts and
  composition slots without introducing hidden global dependencies.
- Preserve one persisted character-state boundary and one authoritative runtime
  path for rules, bounds, availability, mutations, and derived values.
- Preserve the existing mobile-first layout, visual language, accessibility,
  mechanics, and player correction paths.
- Organize tests by player-visible capability and cover real DOM, focus, and
  keyboard interaction for shared controls.

**Non-Goals:**

- Adding, removing, or reinterpreting a card mechanic, action, state, lifecycle,
  roll, resource operation, or automation boundary.
- Changing card schemas, IDs, generated resources, persistence records,
  migrations, SRD content, or localization terminology.
- Redesigning the Character Sheet, changing its information hierarchy, or
  restyling it.
- Moving character state into React Context, a global store, or independent
  component persistence.
- Making interactive sheet components Server Components or adding speculative
  dynamic imports and loading states.
- Refactoring the global dice client boundary, Canvas, Workshop, or resource
  flows assigned to later roadmap initiatives.
- Solving deferred Character Creation or final gameplay-sheet TODOs that are
  unrelated to component structure.

## Decisions

### 1. Preserve public component façades

`components/character-cards-panel.tsx` and
`components/player-character-sheet.tsx` remain supported imports and continue
exporting `CharacterCardsPanel` and `PlayerCharacterSheet`. They become thin
composition façades over internal modules. `PlayerCharacterSheet` keeps its
controlled and uncontrolled modes and the existing `cardsContent` slot.

This mirrors the stable-facade approach used by the card runtime and permits
incremental extraction without forcing every page, test, or future Character
Creation consumer to know the internal directory layout.

**Alternative considered:** update consumers to import every extracted section
directly. Rejected because it exposes internal layout, increases migration
churn, and makes later cohesion improvements breaking changes.

### 2. Extract by player-visible responsibility, not arbitrary line limits

The intended card-panel boundaries are:

```text
character-cards facade
  ├─ panel and collection sections
  ├─ card article and feature presentation
  ├─ action control
  ├─ state control and shared state inputs
  ├─ lifecycle and Recall controls
  ├─ Beastform control
  └─ Ranger Companion panel
```

The intended Character Sheet boundaries are:

```text
player-character-sheet facade
  ├─ shared presentation primitives and copy
  ├─ identity header
  ├─ defenses and traits
  ├─ health and resources
  ├─ attacks
  ├─ effects and equipment
  └─ character details
```

Small controls that change together may stay grouped. Exact filenames may
adapt during implementation when real imports reveal a more cohesive boundary;
the objective is not one file per function or an arbitrary maximum line count.

### 3. Use focused models, commands, and composition slots

The container will assemble explicit card-panel contracts grouped by
responsibility, such as:

- immutable card-panel view data;
- notice, completed-roll, and external-instruction feedback;
- rest and lifecycle state;
- card action, state, Recall, and movement commands; and
- composed Beastform and Ranger Companion content or narrowly scoped special
  panel contracts.

The generic card collection and card article components receive only the data
and commands they render. Beastform and Ranger Companion do not expand every
generic card component's interface.

These groups are typed structures, not a generic controller object or service
locator. Callback names remain explicit so call sites and tests reveal which
mutations a component can request.

**Alternative considered:** React Context or a global Character Sheet store.
Rejected because it would hide dependencies, broaden the change, and create a
second state boundary alongside the repository-backed character record.

### 4. Keep persisted state and transient form state in their current domains

`PlayerCharacterContainer` remains the owner of repository hydration,
persistence, notices, completed roll events, rest planning, lifecycle commands,
and committed runtime results. Extracted components never write storage or
persist an independent card, Companion, Beastform, resource, or equipment
record.

Transient selections—amount inputs, action alternatives, Spellcast trait
selection, eligible dice, draft permanent choices, and similar unfinished
forms—remain local to the focused control that owns the form. Successful
commands continue to pass through the container and runtime before persisted
state changes.

The current deferred TODO concerning broader resetting or re-clamping after
unrelated persisted changes remains deferred; the refactor may move that TODO
to its new owner but must not silently invent gameplay behavior.

### 5. Depend on runtime façades for every rule decision

Extracted UI modules continue importing supported public card-runtime and type
façades. They may format labels and arrange controls, but they must not copy
availability checks, numeric-expression evaluation, state bounds, resource
capacity, lifecycle resets, derived modifiers, Companion training limits, or
Beastform rules.

Shared control components receive resolved display values and submit typed
commands. Submission is still revalidated by the runtime, preserving stale-UI
rejection and atomic mutations.

**Alternative considered:** move simple bounds and availability calculations
into UI hooks to make components self-contained. Rejected because apparently
simple rules already vary by character, cards, lifecycle window, and runtime
state and would eventually diverge.

### 6. Preserve an honest Next.js client boundary

The page may remain a Server Component, while the repository-backed
`PlayerCharacterContainer` remains the Client Component entrypoint. Interactive
sheet and card controls stay in that client graph. Pure extracted modules omit
`"use client"` when they do not directly use client-only APIs, but this is a
clarity boundary rather than a claim that they are removed from the client
bundle when imported by a Client Component.

No component is dynamically imported merely because it is large. Beastform or
Ranger Companion may be evaluated for lazy loading only after bundle
measurement demonstrates a material benefit and a stable loading experience;
that optimization is outside this change.

### 7. Add behavior-focused component testing without replacing all smoke tests

Add `@testing-library/react`, `@testing-library/user-event`, and `jsdom` as
development-only dependencies. Keep Vitest's default Node environment for
runtime and catalog tests, and opt interaction-focused component suites into
JSDOM.

Component coverage will be divided by capability:

- card collections, article metadata, Loadout, Vault, and Recall;
- generic actions, alternatives, Spellcast selection, roll identity, and
  recoverable disabled reasons;
- generic state correction, bounds, transient spends, and permanent choices;
- rest and session lifecycle controls;
- Beastform;
- Ranger Companion;
- Character Sheet identity, defenses, traits, health, and resources;
- attacks, effects, equipment, and controlled/uncontrolled updates.

Existing static-render tests may remain as lightweight presentation smoke tests,
but they cannot be the sole regression for an interactive control. Shared test
fixtures and command spies replace repeated 25-property test setup.

Keyboard tests operate semantic controls directly and verify focusable names,
selection, correction, confirmation, and visible disabled explanations. They
do not assert private hook state or mirror the extracted file structure.

### 8. Extract incrementally under visual and behavioral parity gates

The implementation will first capture the current public props, representative
markup, mobile/desktop screenshots, and complete test baseline. It will then
move one responsibility at a time, keeping the façade green after every phase.

Formatting and DOM nesting may change where extraction requires it, but
accessible names, player-visible content, section ordering, controls, and
responsive behavior remain equivalent. A final browser verification covers a
narrow mobile viewport and desktop for the complete Character Sheet, including
expanded card controls, Beastform, and Ranger Companion fixtures.

## Risks / Trade-offs

- **[Risk] Prop grouping hides dependencies instead of reducing them.**
  → Use small named interfaces by responsibility, avoid catch-all controller
  bags, and keep command names explicit at call sites.
- **[Risk] Extraction duplicates runtime calculations in presentation hooks.**
  → Import only public runtime façades for rules and review every derived value
  moved out of the original components.
- **[Risk] Local transient state resets or becomes associated with the wrong
  card after collection changes.**
  → Preserve stable instance/feature/action keys and add interaction regressions
  around re-render, confirmation, and selector reset behavior.
- **[Risk] Markup movement changes keyboard order or accessible names.**
  → Add User Event coverage before or alongside extraction and perform browser
  keyboard verification at mobile and desktop widths.
- **[Risk] The new test environment slows or destabilizes non-UI tests.**
  → Keep Node as the default environment and scope JSDOM to interaction suites.
- **[Risk] The refactor becomes a visual redesign or gameplay cleanup.**
  → Enforce explicit non-goals, compare representative screenshots, and defer
  unrelated mechanics and gameplay-sheet TODOs.
- **[Trade-off] Public façades retain compatibility code and some orchestration.**
  → This is intentional; consumer API redesign can be considered after
  Character Creation and the final gameplay sheet establish their needs.

## Migration Plan

1. Record current component props, test results, representative mobile/desktop
   states, and public import consumers.
2. Add the scoped DOM testing dependencies and shared component test fixtures;
   characterize critical action, state, lifecycle, Beastform, Companion, and
   Character Sheet interactions before moving their implementation.
3. Extract shared presentational primitives, copy, and focused Character Sheet
   sections behind the unchanged `PlayerCharacterSheet` façade.
4. Extract generic card state and action controls, then card articles,
   collections, lifecycle, and Recall behind the unchanged
   `CharacterCardsPanel` façade.
5. Extract Beastform and Ranger Companion panels and compose them through
   focused contracts rather than generic-panel callback expansion.
6. Refactor `PlayerCharacterContainer` assembly into explicit model and command
   groups while preserving its single persistence and roll-event boundary.
7. Split the broad test files by player-visible capability and retain façade
   integration tests.
8. Run static, DOM, mobile/desktop browser, TypeScript, lint, build, OpenSpec,
   card-generation, and diff verification; audit for duplicated rules, hidden
   persistence, deep internal imports, or unintended visual/mechanical changes.

Each extraction phase remains revertible because public component imports and
the persisted character record stay compatible. If a phase cannot preserve
behavior, revert that extraction without rolling back previously verified
boundaries.

## Open Questions

No blocking product decision remains. Internal filenames and the exact split
between composition slots and narrowly scoped special-panel contracts may
adapt during implementation, provided they preserve the boundaries above.

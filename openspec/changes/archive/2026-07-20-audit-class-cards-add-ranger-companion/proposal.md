## Why

The 24 Class Card features were curated before the current Character Sheet automation boundary was made explicit, leaving a few player-owned dice, confirmation windows, and external instructions inconsistent with the rules now used by Foundation and Beastform features. Beastbound's Foundation card also still points to a future Ranger Companion model, so a core player-owned mechanic cannot yet be tracked or used from the sheet.

## What Changes

- Re-audit all 24 Class Card features against the canonical SRD and the current automation boundary, preserving intentional player-owned state such as Rally Dice, Prayer Dice, Unstoppable, and Ranger's Focus while removing or downgrading automation that depends on unverified narrative, ally, or adversary state.
- Complete missing owned behavior found by the audit, including valid Rally Die destinations, self-owned Prayer Die outcomes, Long Rest-only Strange Patterns selection, explicit trigger confirmation, atomic resource handling, and accurate source provenance.
- Add a typed Ranger Companion auxiliary model with its official base Evasion, Stress capacity, attack profile, Experiences, Training options, availability, rest behavior, and player-owned actions.
- Connect Beastbound's Companion Foundation feature to that model without implementing character creation, online ally/adversary state, or the Specialization and Mastery curation backlog.
- Persist only the companion's player-authored identity and mutable selections/state; derive official Training definitions and mechanical effects from canonical definitions.
- Add an accessible, mobile-first Companion section that appears only for a character with the Beastbound Companion feature and clearly separates automatic values, confirmed actions, and narrative guidance.
- Update `resources/cards/README.md` only after implementation and verification, marking the two completed TODOs and preserving the remaining recommended order.

## Capabilities

### New Capabilities

- `ranger-companion-character-state`: Define canonical Ranger Companion definitions, mutable player-owned state, derived statistics, actions, lifecycle, validation, and ownership boundary.

### Modified Capabilities

- `class-card-features`: Reconcile every Class Card feature with the explicit-confirmation and player-owned-state boundary and close identified Class behavior gaps.
- `foundation-subclass-card-features`: Replace the placeholder Companion boundary with a validated connection to Ranger Companion state while keeping external consequences partial or manual.
- `character-card-feature-runtime`: Support the minimal typed companion commands and Class audit corrections through atomic pure operations without introducing adversary state or a parallel resource engine.
- `character-card-persistence`: Round-trip validated companion identity and mutable state by canonical references without copying official definitions or derived values.
- `character-card-sheet-ui`: Present Ranger Companion state and corrected Class controls accessibly on mobile and desktop through the existing character-state orchestration boundary.

## Impact

The change affects card catalog generation and validation, Class and Beastbound curated definitions, the pure card/character runtime, character record validation and migration, local persistence, the Character Sheet card UI, and their tests. It adds no network dependency, adversary model, multiplayer behavior, character-creation flow, localization content, homebrew tooling, or broad Specialization/Mastery curation.

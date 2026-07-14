## Why

The canonical ledger and initial Builder now preserve partial character choices, but players still cannot author Levels 2–10 or represent the SRD's Mixed Ancestry rules. These flows must remain flexible without discarding the rules that define a legal Daggerheart character: every attained Level can be revisited freely, while each newly confirmed choice must respect its Tier, Advancement budget, sequence, Domain, and acquisition-Level constraints.

## What Changes

- Add a freely navigable Level 2–10 progression workspace that edits any attained Level in any order and derives each Level's Tier achievement, two Advancement slots, normal Domain Card acquisition, and completion summary.
- Materialize Experience, Subclass, and Domain Card ownership through canonical transactions, including free correction of any prior Level, Loadout/Vault placement for acquired Domain Cards, and an optional outgoing Loadout card when space is needed.
- Enforce the SRD's hard progression rules when confirming a choice: exactly two Advancement points complete each Level; Proficiency and Multiclass each cost both points; per-Tier option marks and minimum Tiers apply; Mastery requires Specialization; Subclass Upgrade and Multiclass are mutually exclusive for that Tier; Multiclass is once per character; and Domain Cards must satisfy the applicable Domain and Level limit.
- Keep corrections non-destructive: incomplete Levels remain saved, completed Levels remain editable, and later choices made invalid by changing an earlier dependency remain assigned and visibly correctable instead of being silently deleted.
- Project every completed Advancement, including Experience bonuses, and correct Subclass sequencing so Tier 4 can still acquire Specialization before Mastery.
- Keep Multiclass visible as an official Advancement while deferring its detailed Class, Domain, and Foundation authoring flow to `player-character-multiclass`.
- Preserve all Spellcast sources derived from acquired Foundation Cards and define their eventual shared-dice interaction: each Spellcast Roll recommends the highest resolved trait, permits a different per-roll choice, requires explicit choice on a highest-value tie, and never persists a global or per-card preference.
- Add Mixed Ancestry authoring with a non-blocking player-written ancestry name and two different canonical source ancestries enforced at confirmation.
- Compose exactly the `top` feature from one source and the `bottom` feature from the other, including their actions, states, modifiers, lifecycle behavior, localized text, and source provenance without copying official definitions or content.
- **BREAKING**: advance the canonical record and card-instance representation to a new version that can persist a composed Mixed Ancestry instance; migrate valid version-4 records atomically and preserve unsupported raw data for recovery.
- Update the cards backlog so both TODOs become complete after implementation while Multiclass remains separate.

## Capabilities

### New Capabilities

- `player-character-level-progression`: Level 2–10 ledger authoring, unrestricted revisiting within SRD-valid choices, hard Advancement and acquisition validation, derived progress, canonical effects, and Domain Card placement.
- `player-character-mixed-ancestry`: Mixed Ancestry selection, source-feature composition, player-authored identity, runtime behavior, and presentation.

### Modified Capabilities

- `player-character-canonical-state`: represent composed ancestry ownership, preserve freely editable per-Level choices, enforce new-choice legality, and retain downstream invalidity caused by dependency corrections.
- `character-card-persistence`: migrate and round-trip the new canonical record and composed-card state without losing source provenance.
- `character-card-loadout`: acquire or replace progression-owned Domain Cards without Recall cost and preserve valid Loadout/Vault placement during correction.
- `character-card-feature-runtime`: resolve only the selected source features of a composed ancestry across actions, state, modifiers, attacks, and lifecycle behavior.
- `character-card-sheet-ui`: present a Mixed Ancestry as one card and expose progression navigation without blocking access to the Sheet.
- `player-character-initial-builder`: replace the single-Ancestry-only boundary with correctable single or Mixed Ancestry authoring and connect the Level Up workspace.

## Impact

- Affects the canonical record schema, structural migration and validation, projection and assessment, card-instance resolution, Loadout transactions, Builder routes and components, localized copy, tests, and `resources/cards/README.md`.
- Reuses the existing SRD-derived card catalog, `top`/`bottom` ancestry metadata, declarative Tier/Advancement catalog, character repository, and character-specific routes.
- Adds no database, authentication, external service, or third-party dependency.
- Does not implement the detailed Multiclass selection flow, final Inventory/Gold, or post-functionality Character Sheet regression suite.

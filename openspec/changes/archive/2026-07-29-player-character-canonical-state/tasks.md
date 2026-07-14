## 1. Canonical record contracts

- [x] 1.1 Replace the complete snapshot contract with canonical `schemaVersion: 3` `PlayerCharacterRecord` values that group identity, nullable initial selections, per-level progression, owned instances, mutable play state, and explicit manual adjustments.
- [x] 1.2 Define stable instance-reference slots for Class, Foundation, Heritage, Community, Traits, Tier 1 Equipment, initial Experiences, and initial Domain Cards without persisting duplicated definitions or derived `baseStats`.
- [x] 1.3 Define the discriminated progression Advancement contracts, including stable subchoices and derived one-slot or two-slot costs, without persisted completion flags or counters.
- [x] 1.4 Normalize the progression ledger to exactly one ascending entry for every Level from 2 through the current Level while preserving existing player selections when Level or earlier choices change.

## 2. Structural validation and canonical JSON

- [x] 2.1 Implement structural validation that accepts nullable and known-but-rules-invalid choices while rejecting malformed shapes, unsupported versions, duplicate IDs, dangling instance references, unknown definitions, invalid mutable card state, and out-of-range persisted marks.
- [x] 2.2 Return typed recoverable validation and unsupported-version errors without mutating the raw input or inventing missing choices.
- [x] 2.3 Implement locale-independent parse and serialize functions whose round trip preserves canonical selections, player text, instance state, and resource marks while excluding resolved content, assessment, counters, and UI state.
- [x] 2.4 Add JSON tests for partial, complete, rules-invalid, malformed, unknown-reference, duplicate-ID, dangling-reference, unsupported-version, and parse/serialize/parse cases.

## 3. Derived creation and progression assessment

- [x] 3.1 Implement stable requirement nodes and derived section, Level, and global counts with `complete`, `pending`, and `invalid` states; keep Background and Connections non-blocking.
- [x] 3.2 Assess the initial `+2, +1, +1, +0, +0, -1` Trait distribution, two `+2` Experiences, two eligible Level 1 Domain Cards, Tier 1 starting Equipment, and canonical Class-derived starting grants without treating suggested presets as restrictions.
- [x] 3.3 Derive Tier, initial universal values, Class values, automatic Proficiency increases, per-Level threshold increases, Tier Experiences, Trait-mark resets, two Advancement slots, and one normal Domain acquisition per attained Level.
- [x] 3.4 Validate each Advancement and Domain acquisition against its ledger Level, including slot costs, Tier availability, repeat limits, subclass-versus-multiclass exclusions, primary Class Domains, and the rounded-up half-Level Multiclass Domain limit.
- [x] 3.5 Preserve dependent later selections when an earlier Class, Domain, Foundation, or Level choice changes and emit stable dependency-linked invalid nodes instead of deleting or repairing them.
- [x] 3.6 Add focused assessment tests for direct Level 6 creation, Level 2/5/8 achievements, Trait marks by Tier, one- and two-slot Advancements, out-of-order completion, too-high Domain Cards, Multiclass half-Level limits, derived `5/7`-style counts, and invalid dependent choices.

## 4. Partial projection and Spellcast sources

- [x] 4.1 Replace persisted derived statistics with one centralized partial projection that derives authoritative Traits, Domains, capacities, Evasion, Proficiency, thresholds, Tier, card modifiers, and other available sheet values from canonical selections.
- [x] 4.2 Represent unavailable values explicitly and keep them distinct from authoritative numeric zero throughout resource, card, Equipment, attack, Beastform, and Ranger Companion adapters.
- [x] 4.3 Derive zero, one, or multiple Spellcast sources from acquired Foundation Cards without Foundation-order precedence or a persisted global Spellcast trait.
- [x] 4.4 Add granular per-operation readiness results so only mechanics missing their exact required inputs are unavailable and every failure supplies a machine-readable, localizable reason.
- [x] 4.5 Add projection tests for missing Class, missing Trait, explicit zero Trait, partial resources, non-spellcasters, one Spellcast Foundation, multiple Spellcast Foundations, and existing highest-Spellcast non-roll behavior.

## 5. Persistence and recovery behavior

- [x] 5.1 Update character storage to persist the current canonical record and distinguish absent storage from malformed, unsupported, or structurally invalid stored data.
- [x] 5.2 Use the reference record only when storage is truly empty; preserve invalid raw payloads, expose their typed recovery state, and prevent automatic fallback writes.
- [x] 5.3 Retire the previous snapshot and Companion-only schema migration without fabricating progression, while retaining recoverable unsupported-version handling.
- [x] 5.4 Extend storage tests for empty storage, valid partial records, invalid JSON, prior versions, future versions, unknown references, no-overwrite recovery, and canonical JSON round trips.

## 6. Reference record and prototype removal

- [x] 6.1 Create one deliberately partial Level 6 `PLAYER_CHARACTER_REFERENCE_RECORD` with `schemaVersion: 3`, explicit initial selections, ledger entries for Levels 2–6, and deliberate empty fields wherever canonical reference data is not yet available.
- [x] 6.2 Delete `PLAYER_CHARACTER_PREVIEW`, `PLAYER_CHARACTER_PREVIEW_RECORD`, `PLAYER_CHARACTER_PREVIEW_EQUIPMENT`, preview-only Equipment definitions, preview fallback copy, and every production or test import of those symbols.
- [x] 6.3 Replace broad preview fixtures with focused test builders under test support that declare only the identity, selections, definitions, and mutable state required by each test.
- [x] 6.4 Update `/personaje` and its metadata to load the single reference record only for empty storage and remove language that presents the page as a Level 8 prototype.

## 7. Character Sheet integration

- [x] 7.1 Before editing the route or Client Components, read the relevant installed Next.js guides in `node_modules/next/dist/docs/` and preserve the existing Server/Client boundary.
- [x] 7.2 Update the character-state container and Character Sheet props to consume the canonical record, derived assessment, partial projection, and recoverable storage state.
- [x] 7.3 Render structurally valid incomplete and rules-invalid characters without redirecting to a Builder, showing unavailable statistics distinctly from zero and keeping authoritative sections usable.
- [x] 7.4 Disable only dependent actions when context is unavailable, expose accessible visible reasons, and preserve official card rules and player-owned correction controls.
- [x] 7.5 Add interaction and accessibility tests for an incomplete Level 1 character, an advanced character with pending ledger entries, a rules-invalid later choice, missing Class values, explicit zero Traits, and independent available actions.

## 8. Documentation and backlog

- [x] 8.1 Update `resources/cards/README.md` so `player-character-canonical-state` is the current foundation and replace the obsolete global Spellcast selection TODO with Foundation-derived per-roll sources.
- [x] 8.2 Document the subsequent `character-creation-reference-data`, initial Builder, level progression, Mixed Ancestry, Multiclass, ownership UI, and final Builder-to-Sheet regression increments without claiming they are implemented here.
- [x] 8.3 Document the canonical JSON boundary, current-choice ledger semantics, derived completion model, partial Sheet access, and unsupported old-record recovery behavior near the record implementation.

## 9. Verification

- [x] 9.1 Run `pnpm cards:check` and the focused Vitest suites for player-character records, storage, projection, Sheet, card runtime, Equipment, Beastforms, and Ranger Companion state.
- [x] 9.2 Run `pnpm test`, `pnpm lint`, `pnpm exec tsc --noEmit`, and `pnpm build`.
- [x] 9.3 Verify `/personaje` visually on mobile and desktop with the reference record, an incomplete record, and a recoverable invalid-storage state.
- [x] 9.4 Run `openspec validate --all --strict`, `git diff --check`, and confirm no preview export or import remains in the repository.

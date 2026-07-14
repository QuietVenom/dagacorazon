## 1. SRD Audit and Generated Definitions

- [x] 1.1 Add generator-enforced audit tables covering exactly 36 Ancestry features and nine Community features, preserving canonical IDs/source references and rejecting missing, extra, or mismatched entries.
- [x] 1.2 Record nonempty rationales for all 13 intentional manual Ancestry features and all six intentional manual Community features, including generic-dice, character-creation, downtime, contextual-advantage, and narrative boundaries.
- [x] 1.3 Curate the five structured Ancestry definitions: Elemental Breath, Shell, Endurance, High Stamina, and Nimble.
- [x] 1.4 Curate the 18 partial Ancestry definitions with only their confirmed player-owned costs, uses, modes, modifiers, or attack profiles; emit no executable adversary, ally, target, position, condition, or external damage state.
- [x] 1.5 Curate Dedicated, Know the Tide, and Nomadic Pack as partial Community definitions, leaving the other six Community features intentional manual guidance.
- [x] 1.6 Regenerate `resources/cards/definitions/ancestries.json` and `communities.json`, and add catalog tests that assert the exact audit distributions and manual rationales.

## 2. Deterministic Ancestry Resolution

- [x] 2.1 Project Shell's Proficiency bonus to both thresholds, Endurance's Hit Point slot, High Stamina's Stress slot, and Nimble's Evasion bonus with source provenance and no persisted derived copies.
- [x] 2.2 Implement explicit Scales and Thick Skin cost controls using global Stress bounds, leaving Hit Point replacement in official guidance and never auto-activating from damage entry.
- [x] 2.3 Implement Increased Fortitude as an explicit atomic 3 Hope cost control, leaving physical-damage halving in official guidance and failing when Hope is unavailable.
- [x] 2.4 Generalize derived card attacks to expose Elemental Breath and Long Tongue alongside existing profiles, retaining canonical trait, range, Proficiency, damage die/type, and source provenance.
- [x] 2.5 Apply Giant Reach to authoritative resolved Melee attack profiles without rewriting Equipment or attempting to transform prose-only ranges.
- [x] 2.6 Add runtime regression tests for all deterministic modifiers, each incoming-damage alternative, both Ancestry attack profiles, Giant Reach, changed Proficiency, resource failure, and absence of external target state.

## 3. Player-Controlled Ancestry State and Costs

- [x] 3.1 Implement the correctable once-per-session Luckbender use with atomic 3 Hope cost and the correctable once-per-rest Danger Sense use with atomic 1 Stress cost, leaving all rerolls external or generic-player-managed.
- [x] 3.2 Implement Retract as a correctable owned mode with atomic 1 Stress entry, while physical resistance, movement, and action-roll disadvantage remain official guidance.
- [x] 3.3 Add confirmed cost-only actions for Quick Reactions, Wings, Kick, Charge, Death Connection, Adaptability, Fearless, Feline Instincts, and Tusks without enforcing their contextual preconditions.
- [x] 3.4 Reuse an existing linked roll transform for Fearless or Feline Instincts only if it fits without a feature-specific roller; otherwise keep the transform player-managed and verify coverage remains partial.
- [x] 3.5 Apply Luckbringer's bounded owner Hope only on explicit session start and return the party benefit as visible guidance without creating ally records.
- [x] 3.6 Add negative regression tests proving completed Hope/Fear, failed Experience, reaction, attack, and damage rolls never consume uses, mark costs, enter modes, or grant Ancestry resources automatically.

## 4. Community Trackers and Lifecycle

- [x] 4.1 Implement Know the Tide as an editable token tracker bounded by resolved Level with explicit increment, decrement, and spend operations and session-end cleanup.
- [x] 4.2 Ensure a Fear roll never increments Know the Tide automatically and spending tokens never rewrites an action roll; keep the +1-per-token application in official text.
- [x] 4.3 Implement Dedicated as a correctable once-per-rest use refreshed by either Short Rest or Long Rest, without adding a dedicated d20 Hope Die workflow.
- [x] 4.4 Implement Nomadic Pack as a correctable once-per-session use with atomic 1 Hope cost and no generated inventory item or GM-selected consequence.
- [x] 4.5 Support recoverable Know the Tide state when Level falls below stored tokens: reject increments while allowing decrement/spend corrections back into bounds.
- [x] 4.6 Add lifecycle and runtime tests for rest/session refresh, session-end token cleanup, accidental-use restoration, maximum Level bounds, insufficient Hope, and exploratory Fear rolls.

## 5. Character Sheet and Persistence

- [x] 5.1 Surface the curated Ancestry and Community actions through the existing generic card controls, reading the local Next.js docs before editing UI code and avoiding family-specific dice interfaces.
- [x] 5.2 Verify every active usage, token, and Retract mode remains player-correctable from the UI within runtime bounds after action consumption; do not make mechanic-managed state read-only.
- [x] 5.3 Display Elemental Breath, Long Tongue, Giant Reach, deterministic modifiers, and partial/manual coverage without horizontal overflow or implying that external consequences were resolved.
- [x] 5.4 Add component tests for Danger Sense correction and rest refresh, Know the Tide token editing/session cleanup, Dedicated correction, Nomadic Pack cost failure, Retract mode correction, and generic-dice guidance.
- [x] 5.5 Add persistence and hydration tests for all new usages, tokens, and modes, including changed Level bounds, while keeping the current character record version and re-deriving stats/attacks.

## 6. Verification and Documentation

- [x] 6.1 Run `pnpm cards:generate` and `pnpm cards:check`, fixing any generated catalog or audit drift.
- [x] 6.2 Run focused catalog, runtime, persistence, and Character Sheet tests, then the complete `pnpm test`, `pnpm lint`, TypeScript check, and production build.
- [x] 6.3 Verify representative Ancestry and Community flows at 390 px and 1440 px with keyboard controls: Danger Sense, Retract, Elemental Breath/Long Tongue, Know the Tide, Dedicated, Nomadic Pack, rest/session refresh, and correction paths.
- [x] 6.4 Run strict OpenSpec validation for the change and all main specs, and confirm no executable adversary or inferred roll-driven state appears in generated definitions.
- [x] 6.5 Update `resources/cards/README.md` to mark both Ancestry and Community curation TODOs complete, refresh coverage/runtime notes, and identify Domain Card curation as the next increment.

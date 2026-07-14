## Why

Domain Cards are the largest unaudited card family: 209 features across nine domains still rely mostly on a permissive manual fallback, while several prototype definitions declare mechanics that no action can execute. Before curating each domain independently, the catalog, runtime, and Character Sheet need one SRD-backed contract that distinguishes global Trait Rolls from spell-owned attack controls and reuses shared player-owned state without duplicating automation.

## What Changes

- Establish the shared `domain-card-features` capability that all nine domain increments will extend.
- Model a Spell card, or each spell inside a Grimoire, as its own sourced roll surface with distinct Spellcast, Feature, and Damage Rolls when present.
- Keep Agility, Strength, Finesse, Instinct, Presence, and Knowledge rolls on the Character Sheet's future shared Trait controls instead of duplicating them on cards.
- Keep player-owned costs, uses, tokens, dice, and modes explicit and correctable while leaving targets, movement, conditions, adversary state, GM decisions, and contextual or temporary bonuses in official rules guidance.
- Reject unreachable executable mechanics and consolidate Domain definitions around shared action, resource, state, lifecycle, attack-profile, and UI paths.
- Split costs and rolls into separate actions when the SRD places them at different decision windows; never infer activation from a roll result.
- Reuse bounded token, counter, and reminder controls for features such as Sigil of Retribution, Thorn Skin, Wild Surge, Safe Haven, Disintegration Wave, and Banish without creating target or adversary records.
- Record narrow player-favorable adjudications where the SRD leaves a required non-roll Spellcast-trait value unresolved: use the highest available Spellcast trait, guarantee Thorn Skin at least 1 token, and guarantee Banish at least `1d20`.
- Standardize the additional reviewed patterns for derived token capacities, token spending into existing damage guidance, player-entered reminder notes, and minimal roll-only spells without copying cross-character or external mechanics.
- Keep result-neutral Feature Rolls shallow: Honed Expertise supplies only `1d6`, Bonded supplies only its Companion-derived `Nd6`, and Rally supplies only its level/card-upgraded die plus a correctable once-per-session use.
- Prepare one authoritative curation manifest per domain so Arcana, Blade, Bone, Codex, Grace, Midnight, Sage, Splendor, and Valor can land as independent follow-up increments against the same capability.

## Capabilities

### New Capabilities

- `domain-card-features`: Shared SRD-backed curation, spell/grimoire attack modeling, automation boundaries, and per-domain audit contract for Domain Card features.

### Modified Capabilities

- `character-card-feature-runtime`: Require reachable executable mechanics, feature-level spell attack provenance, separate rule-window actions, and reuse of shared state/resource operations.
- `character-card-sheet-ui`: Present spell-owned Spellcast and damage controls, omit duplicate Trait Roll controls, expose bounded correctable card state, and avoid fabricated trigger context.

## Impact

- Affects Domain generation and validation in `scripts/generate-card-catalog.mjs` and the generated `resources/cards/definitions/domain-*.json` catalogs.
- Affects shared types and runtime behavior in `lib/card-types.ts`, `lib/card-validation.ts`, `lib/card-runtime.ts`, `lib/card-roll-bridge.ts`, and their tests.
- Affects generic card controls in `components/character-cards-panel.tsx` and component tests.
- Simplifies the existing Wizard, Ranger Companion, and Bard feature definitions without automating their narrative outcomes.
- Updates `resources/cards/README.md` to replace the single Domain TODO with the foundation plus nine independently trackable domain increments.
- No adversary model, automatic hit resolution, automatic external damage, or card-specific duplication of ordinary Trait/weapon controls is introduced.

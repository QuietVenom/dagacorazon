## 1. Canonical creation reference data

- [x] 1.1 Add stable canonical Equipment IDs to every English, Spanish, and Brazilian Portuguese resource and expose typed English-mechanics/localized-content lookup by ID.
- [x] 1.2 Extend `cards:check` and focused tests to reject duplicate IDs, cross-locale ID drift, unresolved definitions, and localized mechanical discrepancies.
- [x] 1.3 Add localized character-creation catalogs for the eighteen structured Class Item options and the nine optional Trait and Equipment presets.
- [x] 1.4 Fix multiline Class Item extraction, regenerate affected Class content, and test the complete Druid and Wizard text plus structured option ownership.
- [x] 1.5 Add declarative Tier, Tier-achievement, Advancement-cost, limit, availability, and exclusion definitions.
- [x] 1.6 Refactor initial and progression assessment to consume the reference catalogs and cover two-handed weapons, paired one-handed weapons, Class Item eligibility, Tier limits, and once-per-character Multiclass.

## 2. Version-4 character identity and persistence

- [x] 2.1 Advance `PlayerCharacterRecord` to schema version 4 with UUIDv7 `id` and non-editable nullable UUID `createdBy`, and update empty/reference record factories with canonical UUIDv7 identifiers.
- [x] 2.2 Add focused structural validation for UUIDv7 character IDs and nullable user UUIDs without changing the existing partial-build versus assessment boundary.
- [x] 2.3 Implement a pure version-3-to-version-4 migration that preserves all canonical selections and mutable state while adding only database-ready identity metadata.
- [x] 2.4 Make collection migration atomic, preserve malformed raw storage, and retain a one-time version-3 recovery backup before a successful rewrite.
- [x] 2.5 Extend the character repository with exact `getById`, `create`, and `save` behavior while preserving cross-tab subscription and recovery semantics.
- [x] 2.6 Add migration, collection rollback, import/export, UUID validation, and identity-metadata round-trip tests.

## 3. Pure initial Builder commands

- [x] 3.1 Add immutable commands for identity, target Level and ledger normalization, Traits, Equipment, potion, Class Item, and optional preset application.
- [x] 3.2 Add atomic Class, Foundation, single-Ancestry, and Community selection commands using UUIDv7 canonical card instances and always-active locations.
- [x] 3.3 Add two player-authored initial Experience slot commands that create, replace, or clear canonical `+2` Experiences without parsing their text.
- [x] 3.4 Add initial Domain Card commands that validate Class Domain access and Level 1, prevent duplicate definitions, preserve legal outgoing placement, and never charge Recall.
- [x] 3.5 Ensure every replacement removes only the instance owned by its exact creation slot, reuses same-definition instances, and preserves unrelated or later invalid choices.
- [x] 3.6 Add domain-command tests for first acquisition, same-definition reuse, correction, downstream invalidation, two cards from one Domain, and Loadout/Vault replacement.

## 4. Character-specific App Router integration

- [x] 4.1 Add server page shells for `/personaje/[characterId]` and `/personaje/[characterId]/crear` that await dynamic params, validate UUIDv7 syntax, resolve locale/metadata, and keep browser persistence in a focused Client Component.
- [x] 4.2 Add `/personaje/nuevo` to create and persist one empty version-4 record before replacing the URL with its character-specific Builder route.
- [x] 4.3 Convert `/personaje` into an entry resolver for an existing record or canonical reference experience without implementing a full character library.
- [x] 4.4 Make the Character Sheet load the exact routed record and add reciprocal `next/link` navigation between Sheet and Builder for the same UUID.
- [x] 4.5 Add explicit loading, missing-character, invalid-ID, empty-storage, and repository-recovery states without falling back to another character.
- [x] 4.6 Add route and container tests proving that two character IDs remain isolated and incomplete records can move freely between Builder and Sheet.

## 5. Initial Character Builder interface

- [x] 5.1 Build a responsive Builder shell with URL-addressable free section navigation, derived section/global assessment counts, visible save state, and a permanently available Character Sheet link.
- [x] 5.2 Implement Getting Started identity and Level controls with debounced or commit-based narrative saving and immediate ledger normalization.
- [x] 5.3 Implement searchable Class and Foundation selectors with official summaries, canonical compatibility filtering, and preserved invalid downstream choices.
- [x] 5.4 Implement independent single-Ancestry and Community selectors while clearly deferring Mixed Ancestry composition.
- [x] 5.5 Implement manual Trait assignment and one atomic optional Class preset action with complete, pending, and invalid feedback.
- [x] 5.6 Implement Tier 1 weapon, Armor, potion, and structured Class Item selectors with burden-aware guidance and optional Equipment preset application.
- [x] 5.7 Implement exactly two correctable player-authored Experience editors fixed at initial modifier `+2`.
- [x] 5.8 Implement two initial Domain Card selectors filtered to the primary Class Domains and Level 1 while allowing both cards from one Domain.
- [x] 5.9 Add English, Spanish, and Brazilian Portuguese Builder content and canonical Daggerheart term localization with English fallback.

## 6. Accessibility, responsive behavior, and regression coverage

- [x] 6.1 Add interaction tests for free navigation, immediate committed saves, reload persistence, preset correction, invalid-state preservation, and non-blocking Sheet access.
- [x] 6.2 Verify semantic field labels, keyboard-only selection, visible focus, announced validation/save changes, minimum 44-pixel touch targets, and no color-only status communication.
- [x] 6.3 Run desktop and mobile browser verification for every Builder section, partial/invalid/recovery states, long localized content, and absence of horizontal page scrolling.
- [x] 6.4 Run `openspec validate --all --strict`, `pnpm cards:check`, focused catalog/record/migration/assessment/runtime/UI tests, the full test suite, lint, TypeScript, and production build.
- [x] 6.5 Run `git diff --check` and review the final diff for duplicated definitions, speculative Inventory/Auth behavior, accidental card automation, and oversized Client Component boundaries.

## 7. Documentation and handoff

- [x] 7.1 Update `resources/cards/README.md` to mark `character-creation-reference-data` and `player-character-initial-builder` complete and preserve the remaining progression, Mixed Ancestry, and Multiclass TODO boundaries.
- [x] 7.2 Document the Equipment ID convention, schema-version-4 migration/recovery behavior, `createdBy` security boundary, Builder/Sheet routes, and deferred Inventory/Gold and portrait work.

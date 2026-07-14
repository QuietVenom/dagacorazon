## 1. Canonical eligibility and completion

- [x] 1.1 Add a tested selector for Beastbound Foundation eligibility (primary or valid multiclass) and a pure Companion readiness/progress derivation from the existing record, including whitespace-only, partial, corrected, and ineligible cases.
- [x] 1.2 Reconcile Builder navigation/assessment with `character-builder-domain-cards-and-guidance`: insert Companion after Domain Cards only when eligible, keep free navigation, and handle stale `?section=companion` links without deleting saved data.

## 2. Companion Builder experience

- [x] 2.1 Build a mobile-first Companion form bound to `PlayerCharacterRecord.companion` for animal name/kind, two +2 Experience names, attack description, and visible physical/magic damage type; show canonical Evasion 10, three Stress slots, d6/Melee attack, GM discretion, and concise source guidance.
- [x] 2.2 Save each meaningful edit through the existing Builder persistence path, retain partial drafts, and restore a dormant profile if Beastbound is reselected without touching Training or current Stress.
- [x] 2.3 Add EN/ES/PT labels, help, progress, and ineligible-link feedback using the Daggerheart localization glossary and preserving English stored values.

## 3. Character Sheet and other class extras

- [x] 3.1 Improve the existing Ranger Companion Sheet panel's discoverability, identity/optional avatar placeholder, and incomplete-profile edit path; reuse the same canonical record and existing runtime rather than adding another panel or mechanics engine.
- [x] 3.2 Add a lightweight Druid Builder pointer to the existing Sheet Beastform control, and confirm Bard Rally Die, Guardian Unstoppable Die, Seraph Prayer Dice, Wizard Strange Patterns, and other class features remain on their existing Sheet/card controls with no new required creation step.

## 4. Verification

- [x] 4.1 Add unit/component coverage for Beastbound/Wayfinder/class changes, automatic completion after all five text fields, incomplete drafts, Sheet↔Builder round-trip, and existing Companion Training/Stress preservation.
- [x] 4.2 Verify keyboard and screen-reader status, 44px touch targets, and no horizontal overflow at 390, 1024, and 1440 CSS pixels; run relevant tests, lint, TypeScript, build, and strict OpenSpec validation.

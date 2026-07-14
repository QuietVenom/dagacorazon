## 1. Canonical Trait Reference Data

- [x] 1.1 Add localized Trait labels, SRD action examples, and explanatory descriptions for English, Spanish, and Brazilian Portuguese using stable English Trait IDs.
- [x] 1.2 Extend character-creation catalog types, English fallback resolution, and validation for the exact six-Trait localized content shape.
- [x] 1.3 Audit the existing Trait recommendation for every canonical Class against an official or licensed authoritative online character guide. Record the source URL and access date for each Class, compare all six Trait values, correct any discrepancy in canonical reference data, and retain a reviewable nine-Class validation matrix. Validate every confirmed recommendation as exactly one `+2, +1, +1, +0, +0, -1` permutation.
- [x] 1.4 Add catalog tests for locale shape, English fallback, the exact verified recommendations for all nine Classes, missing Traits, duplicate modifiers, and unsupported values.

## 2. Informed Subclass Choice

- [x] 2.1 Replace the initial Subclass dropdown with exactly two Class-filtered Foundation choice surfaces sourced from the existing card catalog.
- [x] 2.2 Present each choice's tier-free name, playstyle description, Spellcast Trait when declared, and complete Foundation feature content with an accessible detail disclosure.
- [x] 2.3 Connect selection, replacement, same-definition reuse, pending state, and Class-change clearing to the existing canonical Foundation commands without duplicating card state.
- [x] 2.4 Keep Specialization and Mastery visibly informational in the Class guide and prevent the initial choice flow from materializing either tier.
- [x] 2.5 Verify keyboard interaction, selected-state semantics, 44 px targets, and stacked narrow-screen presentation without adding search or third-party artwork.

## 3. Guided Trait Assignment

- [x] 3.1 Add a tested view-model adapter between canonical six-Trait values and the manual `+2`, `+1`, `+1`, `-1` slots, including stable reconstruction of the unordered `+1` pair.
- [x] 3.2 Implement partial manual assignment with distinct Trait filtering, `+0` derivation for the final two Traits, immutable persistence, and no changes outside the Trait object.
- [x] 3.3 Present the localized six-Trait guidance and canonical distribution rules before the authoring controls.
- [x] 3.4 Implement the UI-only `Use suggested Traits` switch so enabling it atomically applies the selected Class recommendation and disables manual controls, while disabling it preserves values and unlocks correction.
- [x] 3.5 Preserve Traits when Class changes, expose the new recommendation only as an explicit opt-in, and provide an explicit correction/reset path for previously invalid stored distributions.
- [x] 3.6 Localize new Builder labels in English, Spanish, and Brazilian Portuguese while preserving canonical internal IDs and English rules fallback.
- [x] 3.7 Move Traits before Heritage in the Builder navigation and add a localized live six-value summary derived from the current canonical Trait record, including pending and derived `+0` values.

## 4. Regression and Flow Verification

- [x] 4.1 Add command and assessment regressions for complete, partial, suggested, custom, duplicate-prevention, Class-change, and legacy-invalid Trait states.
- [x] 4.2 Add Builder component tests for Ranger Beastbound/Wayfinder details, Foundation selection and replacement, suggestion locking/unlocking, manual completion, free navigation, and reload persistence.
- [x] 4.3 Visually verify Subclass and Trait flows at 390 px and representative laptop/desktop widths, including long official feature content and localized text.
- [x] 4.4 Run card and character-creation catalog checks, directed tests, the full test suite, lint, TypeScript/build validation, `openspec validate --all --strict`, and `git diff --check`.
- [x] 4.5 Add navigation-order and live-summary regressions, visually verify the updated Traits flow, and rerun focused and repository validation.

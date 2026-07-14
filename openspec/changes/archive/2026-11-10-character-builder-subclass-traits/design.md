## Context

The canonical model already supports the choices in this change: the selected initial Subclass is an always-active Foundation card instance, and the six initial Traits are explicit nullable values assessed against the multiset `+2, +1, +1, +0, +0, -1`. The card catalog contains 18 Foundation cards—two for each of the nine Classes—with stable Class and Subclass IDs, official playstyle descriptions, Spellcast Traits, and feature rules. The character-creation catalog already contains one valid suggested Trait distribution per Class.

The current Builder exposes those capabilities too tersely. Subclass is a dropdown that hides the meaningful differences between the two choices, and Traits are six independent value dropdowns plus a one-shot preset button. Demiplane demonstrates useful interaction ideas—two visible Subclass candidates, expandable detail, contextual rules, and a suggested-Traits switch—but it is not a data or design-system dependency. The English SRD and repository catalogs remain authoritative.

One source limitation must remain explicit: the SRD defines the six Trait meanings and the legal modifier distribution, but the Class-specific recommendations come from the official character guides and are already transcribed into `resources/character-creation/definitions.json`.

## Goals / Non-Goals

**Goals:**

- Let a player compare both legal Subclasses for the selected Class before owning one Foundation card.
- Show the official information needed for an initial Subclass decision without duplicating rules in Builder copy.
- Teach the six Traits and guide the player toward either the Class recommendation or a valid custom distribution.
- Prevent newly authored duplicate manual Trait assignments while preserving non-blocking recovery for partial or legacy-invalid records.
- Preserve immediate canonical persistence, free navigation, localization conventions, keyboard access, and mobile usability.

**Non-Goals:**

- Specifying or implementing starting weapons, starting Armor, starting inventory, Class Items, potions, or initial Domain Cards.
- Acquiring Specialization or Mastery during initial creation.
- Copying Demiplane's layout, artwork, search control, progress model, or proprietary assets.
- Adding a new canonical record version or persisting Builder-only display state.
- Translating the complete official card catalog in this change; existing English fallback remains valid for untranslated rules content.

## Decisions

### 1. Reuse Foundation cards as the Subclass decision source

The Builder will query `family: "subclass"`, the selected `classId`, and `tier: "foundation"`. It will render exactly the two resolved candidates supplied by the validated catalog. Each decision surface will show the Subclass name without the tier suffix, playstyle description, Spellcast Trait when declared, and all Foundation feature names and rules. An explicit detail disclosure may expand or collapse the full content, but search is unnecessary for a two-option set.

This keeps the selection and its explanation tied to the same canonical definition. Duplicating summaries in character-creation resources was rejected because it creates a second rules source and localization drift.

Specialization and Mastery may remain visible in the already available complete Class guide, but they will be labeled as later progression and will not be selectable here.

### 2. Keep Subclass commitment atomic and replaceable

Selecting a candidate will continue to call the existing Foundation-selection boundary, creating or replacing one always-active instance. Reconfirming the same definition must reuse the existing instance. Replacing a Subclass removes only the unreferenced initial Foundation instance. Changing the primary Class continues to clear the dependent initial Subclass.

The UI will expose selected, unselected, pending, and invalid states from canonical record plus assessment; it will not store a parallel selected-card state.

### 3. Add localized Trait guidance beside canonical mechanics

Character-creation localized content will gain entries keyed by the stable English identifiers `agility`, `strength`, `finesse`, `instinct`, `presence`, and `knowledge`. Each entry will contain a localized display name, the SRD action examples, and the explanatory description. Mechanics and stored IDs remain English and are not parsed from translated prose.

The selected Class's recommendation remains mechanical data in `definitions.json`. Catalog validation will require all nine Classes to provide exactly one permutation of the canonical distribution.

### 4. Model manual assignment as four meaningful modifier slots

Manual authoring will present four slots: `+2`, two distinct `+1` slots, and `-1`. Each slot selects one Trait, and a Trait already used by another slot is unavailable. Once all four slots are populated, the two unselected Traits derive `+0`, and the complete six-value object is committed atomically.

While the manual choice is partial, selected nonzero modifiers remain canonical and unassigned Traits remain `null`; assessment stays pending. Clearing or replacing a slot recomputes only the Trait selection object and never changes Class, Subclass, Equipment, or progression.

The two `+1` slots are mechanically unordered. Reconstruction from an existing valid record may use stable Trait-key order without persisting slot identity.

Compared with six unrestricted value dropdowns, this design mirrors the rule the player is actually satisfying and prevents new duplicate-trait combinations. Previously stored invalid distributions must remain visible through an error/recovery state and offer an explicit reset or correction path rather than being silently normalized.

### 5. Treat “Use suggested Traits” as an explicit UI mode, not record data

Turning the switch on applies the selected Class's six-value recommendation through the existing atomic preset command and disables manual controls for the current interaction. Turning it off retains those canonical values and unlocks the manual controls, giving the player a useful starting point rather than erasing work.

The switch state itself is not persisted. Reloading or revisiting the section restores an editable manual presentation from the canonical Trait values. This avoids a schema field whose only purpose is presentation and avoids falsely inferring player intent merely because a custom distribution happens to equal the recommendation.

Changing Class never silently rewrites existing Traits. The new Class recommendation is presented as a fresh opt-in action.

### 6. Keep the flow responsive and accessible without cloning the reference UI

Desktop presentation may use a compact decision column and a wider contextual-detail area, consistent with the existing Builder. Narrow viewports stack content without horizontal page scrolling. Candidate selection, detail disclosures, and the suggestion switch must be semantic, keyboard operable, visibly focused, and at least 44 CSS pixels in their actionable dimension. Status and validation changes must be announced without announcing an entire rules document.

Traits will appear immediately after Class and before Heritage in the Builder navigation. The Traits section will render one live, localized six-value summary from the canonical record near the authoring controls. It will show pending values explicitly, update after each manual or suggested assignment, and naturally expose the two derived `+0` values once the distribution is complete. This is derived presentation only and does not introduce parallel state.

## Risks / Trade-offs

- **[Risk] Foundation rules can be long, especially Beastbound's companion context.** → Show decision-critical Foundation content by default or disclosure while keeping the complete Class guide available; do not duplicate the Ranger Companion appendix into every option card.
- **[Risk] Existing invalid Trait records cannot always map cleanly to four manual slots.** → Preserve the record, show the assessment error, and provide an explicit reset/correction action instead of coercing it during render.
- **[Risk] UI-only suggested mode resets on reload.** → Canonical recommended values remain saved and editable; only the temporary lock state resets, which is preferable to persisting presentation intent.
- **[Risk] Localized Trait guidance could drift from canonical mechanics.** → Keep IDs and mechanics in definitions, validate locale shape, use the localization glossary, and fall back to English content.
- **[Risk] Demiplane behavior may imply rules not present in the SRD.** → Use it only for interaction ideas and test every mechanical requirement against repository SRD and catalogs.

## Migration Plan

No record migration is required. Existing Foundation IDs and Trait values remain valid. Add and validate localized Trait guidance, introduce the new presentation over the existing commands, and retain a recovery path for partial or invalid stored Traits. Rollback can restore the prior Builder components without changing stored records.

## Open Questions

None blocking this change. Starting Equipment, inventory, and Domain Card decision surfaces will be designed as separate follow-up changes.

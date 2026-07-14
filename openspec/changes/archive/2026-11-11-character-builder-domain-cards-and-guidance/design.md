## Context

`BuilderShell` owns section order. `DomainsSection` currently filters `getCards(..., { family: "domain", level: 1 })` through the selected Class's two canonical Domains, then renders two selects; `selectInitialDomainCard` already owns validation, persistence, and Loadout placement. The card catalog contains three Level 1 cards per Domain, all with canonical metadata and English feature `rulesText`, but no Spanish or Portuguese card-content documents. Equipment already has candidate/selected detail cards, yet only a short introduction explains its rules. The repository English SRD (`02-character-creation.md`, `core-materials/domains.md`, `equipment/weapons.md`, `equipment/armor.md`) is the authoritative rules source; the supplied Demiplane copy is a UX reference, not a second mechanics catalog.

## Goals / Non-Goals

**Goals:**

- Make Class → Traits → Equipment → Domain Cards the contiguous, prominent Builder path after Getting Started, without locking or moving the remaining sections out of reach.
- Let the player inspect complete Level 1 Domain Card rules, compare the two selected cards with a candidate, and clearly confirm or correct each choice.
- Keep lengthy Equipment and Domain explanations available through a clearly labelled, accessible floating “Rules & guidance” panel, while leaving concise actionable instructions inline.
- Maintain correct eligibility and ownership for all nine Classes and all three UI languages.

**Non-Goals:**

- No new Domain Card mechanics, translated official card text, character schema migration, Level Up rewrite, party-wide card-uniqueness rule, or external Demiplane integration.
- No bulk copying of the supplied Demiplane prose into the repository; mechanical guidance is sourced and paraphrased from the local SRD.

## Decisions

### Navigation

Change only the shared Builder section array: Getting Started; Class; Traits; Equipment; Domain Cards; then Heritage, Background, Experiences, Connections, Level Up in their previous relative order. Existing `section=` route IDs and freely navigable behavior remain unchanged. This is a product-specific presentation order, not a claim that the SRD's numbered creation steps have changed.

### Domain selection and comparison

Derive the two available Domains from the selected canonical Class card, not a second hand-written mapping. For each Class, the expected pair is: Bard Grace/Codex, Druid Sage/Arcana, Guardian Valor/Blade, Ranger Bone/Sage, Rogue Midnight/Grace, Seraph Splendor/Valor, Sorcerer Arcana/Midnight, Warrior Blade/Bone, Wizard Codex/Splendor. Catalog checks should verify that each pair exposes six distinct Level 1 cards (three per Domain), with complete card metadata and at least one nonempty official feature text.

Keep the existing two canonical acquisition slots and commands. Present the six eligible cards grouped/filterable by the selected Class's Domains. Inspecting a card is UI-only and shows its name, Domain, Level, type, Recall Cost, and all feature names/rules in readable paragraphs; it never saves, activates, or spends resources. A separate, explicit save/replace action commits the inspected card to a chosen slot. Show the saved card(s) and an unsaved candidate as clearly labelled separate states, matching the Equipment comparison lesson; do not duplicate “current choice” text. Disable or explain a duplicate definition across the two slots, while allowing two different cards from one Domain. Preserve the existing Class-change behavior: previously acquired cards remain available for correction and assessment identifies any now-ineligible card instead of silently deleting it.

### Rules and guidance panels

Use one small Builder-scoped dialog pattern for both sections, borrowing the visual language of `InfoModal` but avoiding a risky rewrite of Workshop's existing component. Label the trigger “Rules & guidance” (localized), not “Lore”: the content contains mechanics. The dialog is scrollable on mobile, opens at a sensible focus point, traps focus, closes by button/Escape, restores focus to its trigger, has an accessible title, and does not change Builder selections. Keep a short section-specific instruction visible even when the dialog is closed.

The Equipment guide follows the SRD's weapon, armor, and starting-inventory sequence. It explains Tier 1 choices and Spellcast access; Proficiency as damage-die count without multiplying flat bonuses; level-adjusted armor thresholds, Armor Score and one-slot-per-attack severity reduction; automatic torch/rope/supplies/one handful of gold; potion and Class Item choices; and optional GM-approved narrative items. Clarify that an extra secondary can be owned unequipped even when a two-handed primary occupies both hands, matching the just-archived behavior. Reference existing Equipment details instead of duplicating item-specific numbers in guide content.

The Domain guide explains the nine Domains, Class pairs, two distinct Level 1 cards from either or both available Domains, what card type/feature/Recall Cost mean, and later Level Up acquisition. Include a separate optional table-coordination note about shared Domains from the user's reference; it must not be a validation rule or require tracking other players. Build English/Spanish/Portuguese guide UI content from the English SRD and project glossary. Preserve canonical English IDs and mechanics. Until official localized card text exists, show the English card names/rules as an explicit fallback rather than invent translations.

## Risks / Trade-offs

- **Long rules content hides choices** → Place full guidance in the dialog and keep the eligible-card list plus selected-slot summary visible inline.
- **Modal keyboard or mobile regressions** → Test focus management, Escape/close, 390px scrolling/overflow, and 44px controls.
- **Candidate mistaken for a saved card** → Use distinct preview/saved labels and an explicit “Save/Replace” action; test before/after persistence and reload.
- **Locale implies card translations that do not exist** → Localize surrounding UI and guidance; visibly fall back to English official card text without changing stored IDs.
- **Class change leaves an ineligible prior card** → Preserve it for correction, but never present it as currently eligible or erase it silently.

## Migration Plan

No record migration. The section order and guide presentation can be deployed and reverted independently; existing character IDs, two initial Domain slots, acquired instances, and URLs remain stable.

## Open Questions

None blocking. The initial implementation may choose a compact list or card grid as long as the same inspect/confirm states, responsive behavior, and complete rules are preserved.

## Context

The v1.0 SRD's character-creation steps 6, 7, and 9 are the rules source. They say Background is narrative and its Class questions may be changed; two initial Experiences have `+2`, cannot grant spells or abilities, and can modify a relevant action or reaction roll after spending Hope; Connections are collaborative suggestions that players may reject. The SRD also allows name, pronouns, and description to be written at any time. The supplied Demiplane screens and prose are interaction/copy references, not a second rules authority.

Today the Builder has one description textarea, one background textarea below three Class questions, two bare Experience inputs, and one newline-split Connections textarea below three Class questions. `RulesGuide` already provides an accessible floating, scrollable rules panel for Equipment and Domains. The character record keeps `identity.description`, `creation.background`, `creation.connections`, and two canonical Experience IDs; the Sheet currently projects description as notes but not the other narrative writing.

Source audit for this proposal: all nine English Class question sets in `resources/character-creation/content/en.json` match their v1.0 SRD Class documents exactly (three Background and three Connection questions per Class); Spanish and Brazilian Portuguese each contain three entries per Class and section. The two supplied Experience-copy versions differ slightly in example wording and grouping (for example, “Fallen King” versus the SRD's “Fallen Monarch”); the SRD's example list and mechanics govern the guide.

## Goals / Non-Goals

**Goals:** Make all four writing steps understandable and comfortable on phone and desktop; allow individual optional answers to Class questions and custom prose; preserve every existing narrative entry across migration, reload, locale, and Class changes; present the authored narrative on the Sheet; keep the two mechanical starting Experiences unchanged.

**Non-Goals:** Enforce that a player answers every prompt, interpret prose into game rules, choose Connections for other PCs, invent a fixed Experience taxonomy, change Experience bonuses/roll controls, or reproduce Demiplane's whole layout.

## Decisions

1. **One lightweight writing pattern.** Description is guided by five optional short phrase prompts ("Clothes that are", "Eyes like", "Body that's", "The color of", "Attitude like") stored as bounded `identity.descriptionDetails`, each showing class-agnostic example ideas as persistent help text, followed by a generous labelled freeform textarea (`identity.description`) with a saved status. The example ideas come from the supplied reference screen, are not SRD content, and are never presets or validation. Background and Connections each show their three localized Class questions as numbered prompt cards with an optional multiline answer immediately beneath, plus a separate custom-writing area. An official question may be replaced with a player-authored question; writing in one card never fills another. Empty fields remain visibly optional. On mobile, cards stack; on wider screens, the questions and writing area use the existing Builder width without an oversized blank column. Reuse existing field, heading, and status primitives rather than a new form framework.

2. **Typed narrative additions, retaining legacy prose.** Keep `identity.description`, `creation.background`, and `creation.connections` intact as freeform/legacy text. Add typed prompt responses with stable `sourceClassDefinitionId`, `kind` (`background`/`connection`), `promptIndex` for official questions or a bounded custom question, and plain-text answer. Use a record-version migration to initialize the new collection without parsing old prose or changing its wording. The old Background text and Connection lines appear in the custom-writing area, remain editable, and project to the Sheet. A Class change swaps the visible suggestions but preserves existing responses under an “earlier prompts” group with their original Class provenance; players may edit or remove those entries explicitly. Prompt display text resolves from the localized catalog for official IDs and stores only player-authored overrides, so changing language does not freeze English question text in the record.

3. **Experience mechanics and guidance stay separate.** Continue using the two existing initial Experience IDs and atomic `+2` commands. Each slot has a clear number, `+2` badge, specific-name guidance, and save feedback; compact examples grouped by type are inspiration, not selectable presets or validation rules. The floating `RulesGuide` carries the SRD-backed definition, Hope cost, specificity and no-free-ability guidance, GM collaboration, tip, and the official v1.0 example categories. Broad or oddly worded names are not automatically rejected: the player and GM adjudicate suitability.

4. **Long explanation on demand.** Reuse `RulesGuide` for Background and Connections as well as Experiences. The main page shows a short summary beside the action and avoids the long inline paragraphs seen in the reference screens. The guides use reviewed en/es/pt-BR strings and glossary terms; English SRD v1.0 settles any discrepancy between the two supplied Experience text versions. The description guide may give noncanonical writing inspiration but must not present sample adjectives as SRD rules. The guide never writes character state.

5. **Sheet projection is read-only narrative.** Show description, background answers/custom prose, and connections in a legible Details area, with source prompts where useful. Preserve Experience entries in their existing mechanical area. Render all player-authored values as plain text, never parse or execute them, and do not create relationships to another character record.

## Risks / Trade-offs

- **Long existing entries might be lost or mis-split** → Retain legacy fields verbatim and show them as editable custom prose; migrate to empty prompt responses without inference.
- **Class change could make saved answers seem unrelated** → Keep source Class/position and display earlier responses separately, not under the newly selected Class's questions.
- **The SRD's concise text and supplied long copy differ in examples/wording** → Use SRD v1.0 for mechanics and canonical example list; use the supplied copy only for compatible explanatory language.
- **More textareas could become heavy on mobile** → Use compact prompt cards, progressive guide disclosure, visible labels, generous touch targets, and responsive single-column layout.
- **Autosave could discard fast edits during navigation** → Commit on blur or bounded debounce using the existing repository flow, and test reload and section switching.

## Migration Plan

Add the typed response collection (v9) and the guided Description phrases (v10) in new record versions, initialize both empty for existing records, and keep all three legacy fields and their Sheet display. Do not parse, reorder, or delete user prose. Existing version-upgrade and recovery paths must remain able to load older records; rollback can ignore the new collection while legacy prose remains present.

## Open Questions

None needed before implementation. The proposed answer model deliberately keeps prompt responses optional and leaves GM/player judgment outside validation.

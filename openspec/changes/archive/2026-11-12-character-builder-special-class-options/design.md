## Context

The English SRD (`content/daggerheart-srd/v1.0/core-materials/classes/ranger.md#Ranger Companion`) gives Beastbound a separate companion sheet: animal kind/name and optional picture, Evasion 10, two Experiences at +2, and a named standard attack with a d6 die, Melee range, and physical or magic damage. The project already stores `PlayerCharacterRecord.companion`, resolves that profile in `lib/ranger-companion.ts`, and renders an editable Sheet panel in `components/character-cards/ranger-companion-panel.tsx`. The Builder has no Companion section or progress node. Its separate domain-card change is planning the initial order Class → Traits → Equipment → Domain Cards.

SRD audit of all nine classes: Ranger Beastbound alone receives an auxiliary, player-authored companion profile during creation. Druid Beastform is an in-play transformation with an existing Sheet control, not a starting companion record. Bard Rally Die, Guardian Unstoppable Die, Seraph Prayer Dice, and Wizard Strange Patterns are class-feature state or session/rest decisions handled by card/Sheet controls; Rogue, Sorcerer, and Warrior likewise have no separate creation-time auxiliary profile. Other subclass features stay on their canonical cards.

## Goals / Non-Goals

**Goals:** Give eligible players a clear Companion creation step, continuously saved drafts, precise completion feedback, and an obvious route to the same companion on the Sheet. Keep the entry readable and usable on narrow screens, and make other existing special Sheet controls discoverable without fabricating Builder requirements.

**Non-Goals:** Rebuild Companion or Beastform mechanics; portrait upload/storage; GM approval workflow; create an adversary or autonomous animal; force completion before navigating; add Builder steps for every class feature or training/level-up option.

## Decisions

1. **Eligibility and placement.** Show `Companion` only when a currently owned/active Beastbound Foundation is present, including a valid multiclass acquisition. Place it after Domain Cards among the initial creation sections; do not change the planned Class → Traits → Equipment → Domain Cards sequence. Deep-linking to the section after eligibility is removed returns to Class with a localized explanation. Alternative—always show a disabled Companion step—adds noise for eight classes and Wayfinder.
2. **Single source of truth.** Bind the Builder to the existing `record.companion` and `createRangerCompanion()` initializer. Generate an empty draft at first meaningful edit; never copy companion data into `creation` or another Sheet-only structure. On temporary subclass/class change, keep the saved profile dormant and out of progress/runtime; reselecting Beastbound restores it. Alternative—clear the profile on class change—silently discards player-authored text.
3. **Automatic readiness, no check.** A Companion is complete when trimmed animal name and kind, both Experience names, and attack description are nonempty, and the stored damage type is valid. The SRD does not require the two Experience names to differ. Base Evasion, Stress, +2 Experience modifiers, die and range are derived, not separate fields. The picture is optional. A default physical damage type is visibly indicated and can be changed; its validity is enough for readiness. Show a compact `x/5` (name, kind, two Experiences, attack) or equivalent progress and field-level guidance; do not mark complete after the first keystroke in a single required field. Partial edits persist immediately, never block section navigation, and can be corrected from Builder or Sheet. Alternative—a manual completion checkbox—can drift from saved data.
4. **Sheet surface and special extras.** Reuse the existing Ranger Companion Sheet panel, improve its discoverability and incomplete-state cue, and add a small responsive identity/profile summary or placeholder avatar within it. No duplicate control set. Existing Druid Beastform Sheet control remains an in-play choice; a brief contextual pointer from the Druid Builder class content may direct players there. Bard, Guardian, Seraph, and Wizard receive no new creation step; their card-owned state remains on the Sheet. Alternative—new auxiliary forms for each—would duplicate runtime authority.
5. **Rules and localization.** Display concise guidance and base statistics from the canonical SRD, with source context and optional progressive disclosure for longer instructions. Labels and help text support EN/ES/PT using the local localization glossary; stable IDs and stored values stay English. No mechanics from the Demiplane screenshot override the SRD.

## Risks / Trade-offs

- [Companion record exists without Beastbound] → Preserve it as recoverable draft, but hide runtime actions and exclude it from completion until eligibility returns.
- [Auto-save on each keystroke can show transient partial state] → Assess readiness from the latest persisted record, trim for validation without mutating the user's text, and avoid blocking or red errors while drafting.
- [Existing Sheet panel is dense on mobile] → Keep a single-column layout, grouped identity/Experiences/attack, visible status, 44px controls, and no horizontal overflow.
- [Two active OpenSpec changes touch Builder navigation] → Implement/merge the domain-card order first or reconcile the shared shell before this change; keep this delta limited to the conditional insertion after Domain Cards.

## Migration Plan

No storage migration: existing `companion: null` remains valid, existing populated records hydrate unchanged, and dormant records retain their data. Deploy Builder UI/assessment and Sheet discoverability together. Rollback removes only the new Builder path and leaves canonical Companion records readable from the existing Sheet panel.

## Open Questions

None required for this scope. Portrait upload and richer companion illustrations can be proposed separately.

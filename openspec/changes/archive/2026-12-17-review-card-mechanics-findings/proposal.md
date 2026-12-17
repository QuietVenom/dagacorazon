## Why

While translating the cards (stages 2 to 10 of `localize-card-content-es-pt`), the scout agents noted places where a card's declaration seemed to differ from the SRD. Those notes were side observations: they were reported to the owner stage by stage, never verified, and four families' notes were never reported at all. The owner asked for all of them to be verified and attended before the localization program closes.

All of them were checked on 2026-12-15 against the definitions, the SRD, the runtime, and the specs in force (`findings.md`). Of 112 claims, 9 are defects, 25 are choices for the owner (plus 4 more the verifiers noticed), and 77 are either behaviour the project's rules require or claims that were wrong. The Transformations are checked by the owner and the orchestrator against the SRD 2.0 PDF, which is not in the repository. The verification read code and ran nothing, so the owner reviews the 9 one by one and decides, for each, whether and how to apply the change; the choices are put to the owner in one checklist.

## What Changes

Each of the following is proposed and applied only with the owner's verdict (`revision-9-casos.md`):

- **Share The Burden**: the Stress taken is bounded by the character's free Stress slots, not by the Hope that fits; the Hope gain stops at the maximum. Today the card cannot be used with full Hope.
- **Clarity of Nature**: the Stress the Druid clears on themself is bounded by their Instinct, not by a fixed 12.
- **Howling Rampage**: offers its Damage Roll (a d20 per tier, physical), as every rule that deals its own stated damage does.
- **Control names**: Regeneration and Wings of Light name "a creature", not "an ally"; Wild Surge's die is named apart from its use; Stunning Sunlight's two Damage Rolls are named by the Reaction Roll's outcome, not by a number of targets. English, Spanish, and Portuguese.
- **Vault Domain filter**: shows each Domain's name in the interface language.
- **Rules text on the Sheet**: lists, emphasis, and notes are rendered, not printed as Markdown source.
- **Owner decisions**: the choices in `decisiones-29.md` are answered by the owner; each answer is applied or recorded as "stays". Every answer, also "stays", is carried into the specs in force and `AGENTS.md` in this same change, so no two documents state a behaviour differently.
- **Guard**: the declared-rules test also fails for a feature whose text states its own damage and offers no roll.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `domain-card-features`: Share The Burden's bound; Wild Surge's and Stunning Sunlight's control names.
- `foundation-subclass-card-features`: Clarity of Nature's bound; Regeneration's and Wings of Light's control names.
- `player-character-transformations`: Howling Rampage's Damage Roll.
- `character-card-sheet-ui`: the Vault's Domain filter in the interface language; rendered rules text.

## Impact

- Curation manifests under `scripts/card-catalog/` and the generated `resources/cards/definitions/`; label keys in `resources/cards/content/es|pt-br/`.
- `components/character-cards/panel.tsx`, `components/character-cards/sheet-card.tsx`; tests that compare raw rules text.
- `lib/card-types/features.ts` if a selected value's maximum must take an expression; `lib/card-declared-rules.test.ts`.
- Renaming an action or state ID may touch stored records: checked before any rename.
- Owner decisions may add tasks; none is implemented before its answer.

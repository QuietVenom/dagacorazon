## Why

With the app in Spanish or Portuguese, every card still reads in English: `resources/cards/content/` only has `en/`, and the catalog always serves English. Card controls are English too, because their labels are built from internal IDs, and a few panels carry hardcoded English. Everything else (Adversaries, Environments, Equipment, Colossus, character-creation content, 1,044 UI strings) is already trilingual.

The pending work is about 33,000 words per language plus ~500 labels. Done in one pass it cannot be reviewed, and translated without context it goes wrong in the way earlier translations did: "magazine" became "revista" when the text meant a weapon's magazine ("cargador"). So this change is the **mother change** of a translation program. It does not translate cards. It fixes how translation is done and splits the work into stages that land one child change at a time.

## What Changes

- **Translation rules in game context.** Every string is translated as text of a fantasy tabletop RPG read by a player at the table. The rules cover sense disambiguation before translating, mechanical fidelity, register per language, names, precedent from already-translated resources, and a growing register of false friends. They live in the `daggerheart-localization` skill so every agent and every future session uses them.
- **Decision levels.** Four levels (D0–D3) say who decides what: the glossary, the translator, a recorded term decision, or the project owner. Owner decisions never stop the work: each processed batch ends with one temporary decisions document, written in Spanish, where similar doubts are grouped so they can be answered together.
- **Agent network.** Separate roles with separate contexts: fast read-only scouts that build a context pack, a Spanish translator and validator that settle the meaning, a Portuguese translator and validator that work from the English source with the validated Spanish as reference, deterministic checks, and the orchestrating session that arbitrates and escalates.
- **One source of mechanics.** Mechanics exist once, in `resources/cards/definitions/`, for every language. A language version holds only text and is linked to the definition by card ID and feature ID. This is how the catalog is already built; the program makes it a rule so no translated file can carry or change a mechanic.
- **Staged delivery.** A stage manifest ([stages.md](stages.md)) divides the inventory into twelve stages. Each stage is its own child OpenSpec change, created from this one, implemented, verified, and archived before the next content stage starts. This change tracks them and closes when the last one does.
- **Same loading as the rest of the localized content.** Translated card documents are static imports with English fallback per entry, exactly as `lib/character-creation-catalog.ts`, `lib/equipment-catalog.ts`, and `lib/resources.ts` already do. No lazy loading, no bundle work.
- **Review and licence handled by the rules.** The owner reviews Spanish only, through the decisions document. Portuguese is not reviewed by the owner: it follows the validated Spanish, as earlier translations in this repository did, and passes the same automatic gates. Translated card text ships under the same terms and attribution as the already-translated SRD resources.

## Capabilities

### New Capabilities
- `card-translation-program`: translation rules in fantasy TTRPG context, decision levels, agent roles and their separation, the stage manifest, the contract every child change follows, and the gates a stage must pass.

### Modified Capabilities
- None in this change. Product requirements (catalog language resolution, validation, localized control labels, translated content per family) are carried by the child changes listed in [stages.md](stages.md), under `card-content-localization` and `character-card-sheet-ui`.

## Impact

- Skill: `.codex/skills/daggerheart-localization/` gains the context rules, the false-friends register, the decision levels, and the role briefs; `SKILL.md` links to them.
- Agents: role definitions for scout, translator (es, pt-BR), and validator, usable as subagents.
- OpenSpec: this change stays open as the tracker; twelve child changes are created over time, one per stage.
- Code and data: none in this change. Stage 0 touches the catalog and validation; Stage 1 touches card UI labels; Stages 2–11 add `resources/cards/content/es/` and `pt-br/` family by family.
- Working agreement: stages of this program run with subagents by default. This is the standing request for it; other work keeps the rule of using subagents only when asked.

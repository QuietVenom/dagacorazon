## Why

Three loose ends remain after the Level Up work, and one bug surfaced while verifying it:

- **The Character Sheet crashes for a whole class.** A Seraph without assigned Traits cannot open the Sheet: Prayer Dice derives its capacity from the Spellcast trait, the value is unresolved, the card control throws while rendering and the route shows the framework's generic error page. Sixteen cards carry a value derived from a Trait or the Spellcast trait (the Seraph class card and fifteen Domain Cards); thirteen of them evaluate it while rendering a control, so the same crash is reachable from each of those. The Sheet is specified to stay usable for incomplete builds.
- **Level Up never had a design review.** Steps, counters and the Level control were added one request at a time. A Tier 4 Level is 6,200–7,800 px tall because each Advancement option is repeated for every Tier with the same description (24 cards for 9 options), the Level list stacks up to nine full-width rows above the content, and two different things are both labelled "Level".
- **Browser verification was incomplete.** The Multiclass character, the 12 Hit Point cap and the Portuguese flow were covered only by tests. They were checked in the browser while preparing this change and all three behave correctly; the remaining gap is regression coverage that keeps them that way through the redesign.
- **The class guide pages were never audited.** The class-sheet audit covered the level-up sections only. Suggested Traits, suggested equipment, class items and the Background and Connection questions were not compared with the catalog. The source PDF is gone, but the audit's working extraction of all 22 pages is still on disk (untracked), which is enough to do it now.

## What Changes

- Card controls whose value depends on an unresolved Trait render an explicit "assign Traits" state instead of throwing; the stored value stays visible and correctable, and nothing is invented. A card that fails to render is contained to that card, and the Sheet route gets its own recoverable error screen.
- Level Up lists each Advancement option once, with its description once and one choice per source Tier; the Level list becomes compact navigation; the current Level and the Level being edited get distinct labels; duplicated headings go away; Companion steps join the numbered sequence; Domain Card choices are grouped by Domain. No rule, record shape or command changes.
- Regression tests pin the verified browser behavior (Multiclass Companion steps, the 12 Hit Point cap message, the Portuguese flow), and the redesigned section is re-verified in the browser in all three languages at phone and desktop widths.
- The class guide pages of the nine core classes are audited from the retained extraction against the catalog and the SRD, the verified facts are added to the durable mapping, and `cards:check` compares them. Differences are reported, not applied.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `character-card-sheet-ui`: card controls degrade locally when a derived value is unresolved; render failures are contained.
- `player-character-level-progression`: Advancement options listed once with per-Tier choices, compact Level navigation, distinct Level labels, single headings, numbered Companion steps, grouped Domain Card choices.
- `class-sheet-source-audit`: the audit covers the class guide pages, from the retained extraction, under the existing acceptance bar.

## Impact

- `lib/card-runtime/evaluation.ts` and the card controls in `components/character-cards/` (`state-control.tsx`, `action-control.tsx`, the card panel), plus a route error file under `app/personaje/[characterId]/`.
- `components/player-character-builder/level-up-section.tsx` and its copy, `level-control.tsx`; component tests.
- `resources/character-creation/class-sheet-audit.json`, `scripts/card-catalog/class-sheet-audit-check.mjs`, an audit report in this change.
- Depends on the untracked working files under `content/daggerheart-character-sheets/.work/`; they stay untracked and can be deleted once the audit is recorded.
- Card names in Level Up stay in English in every language: card content has no Spanish or Portuguese resource yet. Out of scope here.

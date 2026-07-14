## Context

**Sheet crash.** `CardStateControl` calls `resolveCardStateBounds` during render; `CardActionControl` calls `resolveCardRollDiceCount` and `evaluateCardNumericExpression` for the displayed roll, external amounts and input ranges. `evaluateCardNumericExpression` throws `CardActionError("missing-character-context")` when a `trait` or `spellcastTrait` source is unavailable. The runtime already has `evaluateAvailableCardNumericExpression`, which returns `undefined` for exactly that error, but the render paths do not use it. Nothing between the control and the route catches the error.

Cards with a Trait-derived value: `class.seraph` (Prayer Dice capacity and refill); Unleash Chaos, Flight, Strategic Approach, Inspirational Words, Invisibility, Uncanny Disguise, Spellcharge, Thorn Skin, Restoration (token maximum or fill); Preservation Blast, Banish, Midnight Spirit (dice count); Untouchable, Bare Bones, Overwhelming Aura (passive modifiers, evaluated in projection rather than in a control; task 1.1 confirms they do not throw).

**Level Up review** (Level 8–9 of a Level 10 character, 1024 px and 375 px, Portuguese):

| Finding | Severity | Direction |
| --- | --- | --- |
| Each option is a separate card per Tier with the same description: 24 cards for 9 options in Tier 4; page 6,200–7,800 px | High | One entry per option, one choice per source Tier |
| The Level list stacks up to nine full-width rows above the open Level; on a phone the open Level starts about 700 px into the section | High | Compact wrapping Level navigation |
| "Level" labels both the character's current Level (the selector) and the Level being edited | Medium | Distinct labels |
| The slot tab and the heading under it repeat the same text | Low | One heading |
| Companion steps have no number while steps 1–4 do | Low | Continue the sequence |
| Domain Card selector is one flat list of up to 38 cards | Low | Group by Domain |
| Exhausted options look like available ones until the disabled button is noticed | Low | Subdued entry, reason kept |

What works and stays: the full-width "marks used across Tiers" summary, the right-hand summary of the chosen Advancement, the per-Level counters, the unavailable reasons, 44 px controls, no horizontal overflow at 375 px.

**Browser verification done during exploration.** Multiclass Seraph/Beastbound (Levels 5, 6, 8, Sheet), the 12 Hit Point cap (sixth Hit Point slot at Level 9 is refused with "Já está no máximo de 12"), and the complete Portuguese flow all behave as specified. `Loadout` is correct in Portuguese per the glossary.

**Guide pages.** `content/daggerheart-character-sheets/.work/` still holds both text-layer extractions, both recognition outputs and 300 dpi renders for all 22 pages. The SRD class documents state the same facts and remain the rules authority.

## Goals / Non-Goals

**Goals:**
- No Sheet render path throws for a structurally valid record.
- A Tier 4 Level reads as nine options, not twenty-four cards.
- Verified behavior is pinned by tests before the layout changes.
- Guide facts are verified to the same bar as the level-up facts.

**Non-Goals:**
- Changing any rule, record version or command.
- Translating card content.
- Restyling the Builder beyond Level Up.
- Homebrew additions on the Sheet.

## Decisions

**Resolve display values as "available or not" at the runtime boundary.** `resolveCardStateBounds` and a matching helper for displayed rolls return an explicit unresolved marker when the only failure is `missing-character-context`. Controls render the stored value, disable mutations that need the bound, keep decrement and clear, and show a localized reason linking to the Builder's Traits section. Confirmed actions keep rejecting in the runtime as today.
- *Alternative — catch in each component:* scatters the rule and invites swallowing unrelated errors.
- *Alternative — treat an unresolved Trait as 0:* invents a value; the Sheet must distinguish unavailable from zero.

**Add two containment layers.** A small error boundary around each card keeps one faulty card from removing the rest, and a route error file gives the Sheet a localized screen with retry and a link to the Builder. They are a safety net, not the fix. The Next.js error-file convention is read from `node_modules/next/dist/docs/` before writing it.

**One entry per Advancement option.** The entry shows the name and description once and one choice per source Tier that offers it, each with its used/allowed marks and its own unavailable reason. The source Tier stays an explicit choice because it is stored and matters for the additional Domain Card cap, Trait marks and the Subclass/Multiclass exclusion. The cross-Tier summary stays as it is.
- *Alternative — pick the Tier automatically:* hides a choice with rule consequences.

**Level navigation as compact chips.** One chip per attained Level with its Tier and counter, wrapping, one Level open at a time, still addressable by URL. The current-Level selector is labelled as the character's current Level.

**Pin before reshaping.** Component tests for the Multiclass Companion steps, the capacity message and a Portuguese render are added first, so the redesign is checked against them.

**Guide audit reuses the audit method on retained files.** Facts per class: six suggested Trait values, suggested primary weapon, secondary weapon and armor, class item options, Background questions and Connection questions. Each is a wording fact under the existing bar (two text-layer toolchains agree, recognition differences ruled on against the render, validators confirm against the image), then compared with the catalog and the SRD class document. The mapping stores canonical values, catalog IDs and match status, never the page text. Extraction, action and validation stay separated as the audit spec requires. A page whose retained files are missing or incomplete is recorded as not audited.

## Risks / Trade-offs

- The retained working files could be deleted before the audit → the audit task checks for them first and stops with a clear message; nothing is inferred.
- Regrouping options changes test selectors → tests target accessible names, updated with the layout.
- Per-card error boundaries can hide a real defect → the fallback names the card and the error is still logged.
- One change spans three areas → tasks are grouped so each group can be reviewed and verified on its own.

## Resolved Questions

- Exhausted options stay in catalog order, subdued, with their reason (confirmed by the user, 2026-11-14).
- The class guide audit uses subagents with extraction, action and validation separated, as in the level-up audit (confirmed by the user, 2026-11-14).

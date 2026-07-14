# Verification

- `pnpm test`: 90 files, 611 tests passed; catalog check verified 279 card definitions and 24 Beastforms.
- `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`, `git diff --check`: passed.
- `openspec validate level-up-guided-steps --strict`: passed.
- Isolated headless Chrome profile against the local app: Beastbound Ranger and Bard at 390, 1024, and 1440 px in en/es/pt-BR (18 combinations). No horizontal document overflow or browser page errors. Visually inspected the mobile full-page and desktop viewport captures.
- Changed Ranger Level from 1 through 10 using the Getting Started control; verified saved records at every Level. Opened every attained Level 2–10 on a phone-sized viewport.
- Entered a Level 2 Companion Experience, selected Resilient, reloaded, and checked the Character Sheet: the Experience and training persisted, with the Sheet retaining its `Training n/budget` label.
- Opened and closed Rules & guidance; component tests verify this never commits record changes in all three languages.
- Regression tests cover positional counts, Expert/Advanced Training placement, Experience allowance and correction, Intelligent protection, migration from version 11, nested hide/restore, and the Level-1 Class-reset boundary.

The record schema is now version 12. Version 11 upgrades by adding an empty hidden Companion Experience list without changing existing choices. No new runtime automation or adversary state was introduced.

## User review corrections

- Level rows can now collapse and reopen without changing the record.
- Advancement cards sit beside a sticky contextual editor on desktop; simple numeric choices commit immediately and selected/draft choices can be deselected. Slot summaries name the saved choice.
- The New Experience input preserves typing spaces and saves into the shared record. Materialized-value cleanup now retains the owned Transformation, fixing rejected Experience saves on transformed characters. Clearing a Tier Experience also clears its ledger reference.
- Companion training uses two columns and only shows Intelligent/Vicious configuration within the selected card.
- Added interaction regressions and checked production Chrome: collapse/reopen, new Experience availability, numeric selection/deselection and counters, right-hand controls, contextual training. Responsive 18-combination checks passed with no page errors or overflow.

Final correction checks: 614 tests in 90 files passed; lint, TypeScript, production build, strict OpenSpec validation, and diff whitespace checks passed.

Inline-selection review: 11 focused component tests, TypeScript, lint, and whitespace checks passed. Chrome confirmed the selected training card's gold border and Deselect button, successful inline deselection at a full budget, and exact desktop top alignment (both Advancement panels at y=464.5). Repeatable options retain Add another and targeted corrections within their cards; the detached removal list is gone.

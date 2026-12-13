# Stage manifest

Each stage is one child OpenSpec change. Sizes are English source words, per language; every content stage delivers both `es` and `pt-br`.

| # | Child change | Scope | Size | Depends on |
|---|---|---|---|---|
| M | *(this change)* | Rules, decision levels, role briefs, manifest | n/a | n/a |
| 0 | `localize-cards-foundation` | Catalog serves the requested language with English fallback; translation validation; coverage and conformance checks | code only | M |
| 1 | `localize-cards-control-labels` | Labels for 242 actions, 139 states, 28 options, 53 effects; ~40 hardcoded strings; English name as secondary text | ~500 labels | 0 |
| 2 | `localize-cards-transformations` | **Pilot.** 6 cards, 12 features | ~700 | 0 |
| 3 | `localize-cards-communities` | 9 cards, 9 features | ~1,500 | 2 |
| 4 | `localize-cards-ancestries` | 18 cards, 36 features | ~3,100 | 3 |
| 5 | `localize-cards-beastforms` | 24 forms, 44 features, 64 advantages, 64 examples | ~1,500 | 4 |
| 6 | `localize-cards-classes` | 9 cards: names, descriptions, 24 features, class items. Guides excluded | ~2,200 | 5 |
| 7 | `localize-cards-subclasses` | 54 cards, 75 features, batched by class | ~3,900 | 6 |
| 8 | `localize-cards-domains-arcana-blade-bone` | 63 cards | ~3,000 | 7 |
| 9 | `localize-cards-domains-codex-grace-midnight` | 63 cards (Codex has 41 grimoire features) | ~4,400 | 8 |
| 10 | `localize-cards-domains-sage-splendor-valor` | 63 cards | ~3,700 | 9 |
| 11 | `localize-cards-class-guides` | 9 Markdown guides, batched by class | ~8,800 | 6 |
| 12 | *(this change, closure)* | 100% coverage gate, README tables, archive | n/a | all |

Order rationale: smallest family first as the pilot that calibrates the pipeline; then families in growing size; Classes before Subclasses and Domains because they fix the names those cards refer to; guides last because they are the longest prose and the least used at the table.

Parallelism: content stages run one at a time, because they all extend the same glossary. Stage 1 is code and may overlap a content stage.

## What each child change carries

### Stage 0 — foundation
Delta spec under `card-content-localization` (new capability):
- Catalog returns a card in the requested language when translated, otherwise the complete English card, and reports the language served. Never a half-translated card.
- Same for Beastform content.
- Loading replicates the existing localized content: static imports of `content/{en,es,pt-br}/*.json` and lookup by language with English fallback.
- Validation rejects unknown card or feature IDs, a translated card missing a feature, empty text, a `language` that does not match its folder, and any field that is not a text field of the English document (no mechanics in language versions). Missing cards are allowed and counted.
- `cards:generate` and `cards:check` never touch translated documents.
- Deterministic checks exist as scripts: coverage per family and language, stale-source detection (hash of the English text per translated feature), numeric/dice/placeholder parity between source and translation (ignoring soft line wraps inside a sentence), glossary conformance, false-friends register.

### Stage 1 — control labels
Delta spec under `character-card-sheet-ui`:
- Actions, states, options, mechanic summaries, lifecycle instructions, and the Ranger Companion and Beastform panels show labels in the active language; none derived from an internal ID when the card is translated.
- Shared vocabulary (traits, damage types, roll types, ranges) from the glossary; feature-specific labels from the card's localized content or the localized feature name.
- English labels stay byte-identical. A card that falls back to English falls back with its labels.
- **Decided by the owner (option A):** every card shown in a language other than English shows its English name under the translated name as smaller secondary text, on the Sheet's card template (the card in the carousel and the flipped Beastform face) as well as in detail views and pickers. Pickers and search match both names. English cards show one name.
- Built on the revamped Sheet (change `character-sheet-revamp`): the card template and its controls in `components/character-cards/` (`card-template.tsx`, `sheet-card.tsx`, `card-article.tsx`, `action-control.tsx`, `state-control.tsx`, `beastform-control.tsx`, `change-shape.tsx`, `ranger-companion-panel.tsx`) and the floating modules (`components/ui/floating-module.tsx`, `components/player-character-sheet/rest-module.tsx`, and the Loadout and Vault manager in `components/domain-loadout/manager.tsx`). The compact entry and the inspector no longer exist. The card has a fixed size and scrolls inside itself, so a second name line and longer translated labels must fit the template's header and controls without changing the card's size.

**Notes for Stage 1, written 2026-12-13 after `character-sheet-revamp` was archived. Read before writing its child change:**
- `card-article.tsx` and `character-cards-panel.tsx` no longer exist. The Sheet has one card view: `sheet-card.tsx` on `card-template.tsx`. Drop them from the list above.
- Controls built after this manifest, all with labels to localize: use marks as check boxes (`CardUseMarks`), switches and option boxes (`lib/card-switches.ts`), the one-control use choice (`useChoiceActionIds`), states changed in a floating module (`control: "module"`), the breakdown module, the Conditions block, the inventory manager and custom objects, the Beastform module with its description and saved builds, the Companion rules module (`lib/card-guide-section.ts`), and the Companion roll's Spellcast source selector.
- Labels still derived from an internal ID with `humanize(...)`: about 26 call sites in `components/character-cards/` (`action-control.tsx`, `beastform-control.tsx`, `sheet-card.tsx`, `state-control.tsx`, `workspace-chrome.tsx`, `panel.tsx`), plus `humanizeId` in `lib/card-ui.ts` for the "Set {label} to {option} first." message. Count them again before starting.
- Names written in English in components: "Loyal Friend" in `ranger-companion-panel.tsx` (it also finds the feature by that English name), the roll label of a card (`player-character-container.tsx` builds it from the card's content, so it follows the content language).
- The Beastform description and the Companion rules read the catalog content: they follow the language as soon as Stage 0 serves it and the content exists (Stages 5 and 11).

**Built and archived 2026-12-13 as `localize-cards-control-labels`.** Control labels are text keyed by control identifier inside each feature; English ones are derived from the definitions at load. From Stage 2 on, every translated feature that has controls carries `labels`, and the orchestrator gives translators the English ones from `CARDS_I18N_LABELS=<file> pnpm cards:i18n:labels`.

### Stages 2–11 — content
Delta spec under `card-content-localization`, one requirement per stage: "<Family> content exists in Spanish and Brazilian Portuguese", with the family marked complete in the coverage test. No code beyond registering the new files and the completion flag.

## Pilot notes (Stage 2, 2026-12-13)

What the Transformations pilot showed, to apply from Stage 3 on:

- The pipeline works end to end. The independent validator found one changed rule ("that much damage" read as the Tier) that the translator and the deterministic checks both missed: validation is not optional, and "that much" / "that many" after a dice count goes in the context pack as a phrase to word unmistakably.
- The scouts disagreed on one name (Ephemeral). Names where the cognate carries another sense go in the pack as an explicit warning to the translator.
- Agents cannot read the scratchpad reliably: the context pack and the candidates live in the child change's `work/` folder and are deleted when the stage closes.
- A Transformation's `guide` is short and is translated in its own stage, with `guidesComplete` declared at once; only the Class guides wait for Stage 11.
- The orchestrator fixes recurring forms in the pack before the translator starts; every such form is recorded in the glossary in the same stage (17 rows here).
- A test that pinned "this family is served in English" fails when the family is translated: look for such tests before a stage (`grep contentLanguage`).
- Cost of this batch (6 cards, about 770 words): two scouts, two translators, two validators, one revalidation; about 800k subagent tokens. A Domain is 21 cards: expect three to four times that per Domain.

## Batch sizes inside a content stage

- One batch is one family file, or at most ~1,500 source words, whichever is smaller.
- Subclasses: one batch per class (6 cards). Domains: one batch per domain (21 cards). Class guides: one batch per class.
- Inside a batch Spanish goes first and Portuguese follows from the validated Spanish. Batches of a stage run in sequence so term decisions from one batch reach the next.
- Each batch ends with its decisions document (`dudas-lote-<n>.md`); the next batch starts without waiting for the answers.

## Paused for the Character Sheet revamp

On 2026-11-17 the owner paused this program until the Character Sheet is reorganized (change `character-sheet-revamp`): the previous Sheet was too long to validate translated cards on, and Stage 1 (control labels and the English name as secondary text) edits the same components. Stage 1 is built on the revamped card template and floating modules, listed under Stage 1 above. Stage 0 does not touch the Sheet and is not blocked by it. The pause ends when `character-sheet-revamp` is closed by the owner.

Resumed on 2026-12-13, after `character-sheet-revamp` was archived. Stage 0 (`localize-cards-foundation`) was archived the same day; Stage 1 is next.

## Follow-up outside the program

Change `fix-published-translations`, archived on 2026-11-17 as `2026-11-17-fix-published-translations` (capability `localized-resource-quality`). It ran before Stage 0 and corrected the already-published translations with the same rules and agents. What the card program inherits from it:

- **Glossary decisions already taken by the owner:** Hit Points `Puntos de vida` / `PV`; card `carta` and `Carta de Dominio`; Trait `Atributo` with `rasgo` reserved for features; `Con un éxito` / `Con un fallo`; `Con un ataque exitoso`; sentence case for titles and names; the nine Class names and nine Domain names in Spanish and Portuguese; `Santuarios Superiores`; the canonical rules phrasing. Stages 6 and 8 to 10 use those Class and Domain names; they are not asked again.
- **Tooling that Stage 0 builds on instead of duplicating:** `lib/localized-resource-quality.test.ts` and `.codex/skills/daggerheart-localization/references/forbidden-renderings.json` (forbidden renderings, superseded phrasing, attack range and type parity).
- **A lesson for the pipeline:** pattern searches found about half of the real defects; reading every entry against the English found the rest, including 83 published rules errors. Content stages validate by reading, not by pattern.
- **Known interim mismatch:** UI labels already show the translated Class and Domain names while the cards still show the English ones (Builder header: Class "Ranger", Domains "Hueso · Sabio"). It ends when Stages 6 and 8 to 10 land.
- **Still pending, not planned anywhere:** copies of official resources that users already saved (brews, canvas stat blocks) keep their old text.

## Progress

Tracked in [tasks.md](tasks.md): one checkbox per stage, ticked when its child change is archived.

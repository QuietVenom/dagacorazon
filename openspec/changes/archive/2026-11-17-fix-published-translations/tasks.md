## 1. Occurrence list and guard

- [x] 1.1 Scout: list every hit per file and entry ID for each defect class (PG/HP/Puntos de golpe, each false-friend row, `spotlight` as a verb, ASCII-folded entries, gender, glossary terms left in English) in Spanish and Portuguese resources and UI copy
- [x] 1.2 Review the list: mark each hit as swap, rewrite, restore, or legitimate (allow-list)
- [x] 1.3 Add the forbidden-renderings data file and the regression test; confirm it fails on the current files
- [x] 1.4 Add the structure parity script (IDs, order, fields, numbers, dice against English) and record the baseline

## 2. Hit Points as PV

- [x] 2.1 Spanish UI copy: "PG" → "PV" and "Puntos de golpe" → "Puntos de vida" in `lib/information.ts`, `lib/colossus-features.ts`, `lib/creators.ts`, Builder copy, level-up copy, Sheet copy, `segment-card.tsx`, `segments-editor.tsx`
- [x] 2.2 Update the two "PG" assertions in `components/player-character-builder.test.tsx`
- [x] 2.3 Spanish resources: "HP", "PG", "puntos de golpe" → "PV" / "Puntos de vida", hit by hit from the list
- [x] 2.4 Portuguese resources: "HP" → "PV", hit by hit from the list
- [x] 2.5 Glossary: Horde shorthand and the HP abbreviation note, after the owner's answer

## 3. False friends and rewrites (Spanish first, then Portuguese)

- [x] 3.1 Adversaries: weapon and feature names (Staff, Club, Miasma Bolt, Volley, Vault Guardian, Hobbling, Rally Guards, Wards) and tactics lists (kite, harry, grapple, shock)
- [x] 3.2 Adversaries and Environments: rewrite every `spotlight`-as-verb sentence and "el rollo"; fix Tier rendered as level and royal "court"
- [x] 3.3 Equipment: Concussive, Cumbersome, Hooked, Channelstone, Major Bolster Potion, Bolster Relic, Charm, Tier, Spellcast Rolls, Loadout
- [x] 3.4 Validate each batch (sense, mechanics back-translation, glossary); zero blockers and majors

## 4. Accents, gender, glossary terms

- [x] 4.1 Restore the 10 Spanish and 7 Portuguese ASCII-folded entries from their English source, keeping correct wording
- [x] 4.2 Fix "un Esperanza", "seu Proficiência", "Proficiencia" → "Competencia", and terms left in English in Portuguese
- [x] 4.3 Validate the restored entries

## 5. Close

- [x] 5.1 Parity script passes against the baseline; regression test passes
- [x] 5.2 Run `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test`, and `pnpm build`
- [x] 5.3 Browser check in `es` and `pt`: Character Sheet and Builder show "PV"; one corrected Adversary, one Environment, one weapon
- [x] 5.4 Add new traps found to the false-friends register
- [x] 5.5 Review the decisions document with the owner, apply the answers, delete it
- [x] 5.6 Run `openspec validate fix-published-translations --strict`

## 6. Full audit of rules fidelity (added 2026-11-17)

- [x] 6.1 Split every localized resource into batches of about 20 entries and list them (Adversaries 7, Environments 1, Equipment one per category file, Colossus 1, character-creation content 1; per language)
- [x] 6.2 Spanish audit: validator reads each batch against English with a mechanics back-translation per feature; collect blockers, majors, minors
- [x] 6.3 Spanish fixes: translator patches blockers and majors together with the canonical phrasing of section 7; revalidate
- [x] 6.4 Portuguese audit and fixes, from English with the validated Spanish as reference; revalidate
- [x] 6.5 Batch report per file: entries audited, strings changed, every rules error named, extensions applied under "same defect, same fix"

## 7. Canonical phrasing (added 2026-11-17)

- [x] 7.1 Script the replacement proposals for the fixed formulas of the glossary's "Canonical Rules Phrasing" (clear, gain, spend, counting, deal/take damage, ranges, countdown, Severe, MJ/PJ, form of address)
- [x] 7.2 Replace `phy`/`mag` with `físico`/`mágico` only in the visible Adversary weapon lines (the normalizer already accepts both); leave the Equipment `damageType` field untouched; add a test that every localized weapon line still normalizes to the same attack type as its English counterpart
- [x] 7.3 Apply to resources in both languages inside the audit batches (6.3, 6.4)
- [x] 7.4 Apply to rules-stating UI copy in Spanish and Portuguese: `lib/adversary-features.ts`, `lib/colossus-features.ts`, `lib/feature-library.ts`, `lib/information.ts`, level-up and guide copy; update affected tests
- [x] 7.5 Add the superseded formulas to the forbidden-renderings data with allow-lists

## 8. Close the expanded scope

- [x] 8.1 Parity script against the baseline; regression test; `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test`, `pnpm build`
- [x] 8.2 Review the decisions documents with the owner, apply the answers, delete them
- [x] 8.3 Owner's visual check in `es` and `pt` (steps given to the owner)
- [x] 8.4 Run `openspec validate fix-published-translations --strict`

## 9. Loose ends (added 2026-11-17)

- [x] 9.1 Scout: list every occurrence per file for the five loose ends in both languages (card word, success and failure formulas, title and name capitalisation, English game words in UI copy, near-duplicate names), including the Portuguese UI copy
- [x] 9.2 Write the decisions document: Spanish formula for "On a success" and "On a failure"; capitalisation rule; names of the 9 Classes; names of the 9 Domains; name of the Conscript; review it with the owner
- [x] 9.3 Record the answers in the glossary and in the translation rules (capitalisation rule, success formula, Class and Domain names)
- [x] 9.4 Replace "tarjeta" with "carta" in Spanish UI copy and update affected tests
- [x] 9.5 Apply the success and failure formulas in resources and UI copy, both languages, keeping sentences whose English names the subject
- [x] 9.6 Apply the capitalisation rule to feature titles and item names from a reviewed list, both languages
- [x] 9.7 Replace English game words in localized UI copy and apply the Class and Domain names there
- [x] 9.8 Rename the Conscript in Spanish with its mentions in adversaries and environments
- [x] 9.9 Validate the changed strings (independent validator); add regression rules for "tarjeta", the superseded success forms, and English game words in localized UI copy
- [x] 9.10 Parity script, `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test`, `pnpm build`
- [x] 9.11 Owner's visual check in `es` and `pt` after sections 6 to 9
- [x] 9.12 Run `openspec validate fix-published-translations --strict`

## Why

The owner decided that Hit Points is "Punto de Vida", abbreviated "PV", but the Spanish interface still says "PG" and "Puntos de golpe", and the Spanish and Portuguese resources mostly leave "HP" untranslated. A scout pass during the card-translation setup also found mistranslations already published in Adversaries, Equipment, and Environments: words translated in their everyday sense instead of their game sense ("Staff" as "Personal", "Club" as "Club", "Miasma Bolt" as "Perno de miasma"), a broken verb form used about 25 times in Spanish and 42 in Portuguese ("para foco el Ogro"), entries saved without accents, and wrong grammatical gender. These are visible to every Spanish and Portuguese user today, and they would be copied as precedent by the card translation that starts next.

## What Changes

- **Hit Points as PV.** Spanish UI: replace 27 uses of "PG" and 5 of "Puntos de golpe" with "PV" and "Puntos de vida". Spanish resources: replace "HP" (108), "PG" (8), and "puntos de golpe" (3). Portuguese resources: replace "HP" (106) with "PV". English is untouched.
- **False friends.** Correct every rendering listed as wrong in the skill's false-friends register, in Spanish and Portuguese: Staff, Club, Bolt, Volley, kite and harry, "el rollo", `spotlight` used as a verb, Tier rendered as level, Concussive, Vault Guardian, a guarded "charge", royal "court", "rally", Cumbersome, and the item-level cases found with them (Channelstone, Major Bolster Potion, Bolster Relic, Hooked, Hobbling, Charm, Wards).
- **Entries without accents.** Restore diacritics in the entries stored ASCII-folded: 10 in Spanish (6 Adversaries, 1 Consumable, 3 Loot) and 7 in Portuguese (Adversaries).
- **Gender and glossary terms.** Fix "un Esperanza" (12), "seu Proficiência" (6), "Proficiencia" → "Competencia" (6), "tiradas de Hechicería" → "tiradas de Conjuro", and terms left in English in Portuguese ("Spellcast", "Hobbling", "Wards").
- **Regression guard.** A test fails if a registered wrong rendering, an untranslated "HP", or a known accent-stripped word reappears in Spanish or Portuguese resources or UI copy.
- **Glossary.** Update the Horde shorthand and the abbreviation note to match "PV".

Scope added on 2026-11-17, after the first pass showed that pattern searches were not enough:

- **Full audit of rules fidelity.** The first pass found a published rules error (a countdown that lost its "ticks down when a PC rolls with Fear") and many defects no search pattern matched ("negociam" for dealing damage, "faca" for "faça"). Every entry of every Spanish and Portuguese resource is now read against its English source by a validator, feature by feature, with a mechanics back-translation. Any difference in cost, numbers, dice, range, duration, trigger, target, or can/must is a blocker and is fixed.
- **Canonical phrasing everywhere.** Old resources and UI copy are reworded to the glossary's "Canonical Rules Phrasing": `limpiar` for clear, `ganar` for gain, `infligir`/`causar` and `recibir`/`receber` for damage, ranges as `dentro del alcance Lejos`, `cuenta regresiva`, `severo`, counted resources (`3 Esperanzas`), `MJ`/`PJ`, `tú`/`você`, and damage types written out instead of `phy`/`mag` in Adversary weapon lines (the Equipment `damageType` code is not touched).
- **Same defect, same fix.** A fix of an approved kind may be applied to every identical defect found later without a new question, and is listed in the batch report.

Scope added on 2026-11-17 (second addition), to close the loose ends the audit left:

- **One word for "card".** Spanish UI copy says "tarjeta" 30 times in four files and "carta" 131 times elsewhere; "Carta de Dominio" is now the glossary term. All become "carta".
- **One formula for "On a success".** English uses the impersonal "On a success" 94 times. Spanish has four renderings ("Si tiene éxito" 25, "Si tienen éxito" 20, "Si tienes éxito" 18, "En caso de éxito" 5), and the personal forms have already caused wrong-subject errors. Portuguese is uniform ("Em caso de sucesso", 60). Spanish gets one impersonal formula, and "On a failure" its counterpart.
- **One capitalisation rule for titles and names.** Spanish is mostly sentence case with about 60 exceptions; Portuguese is split almost evenly (about 390 Title Case against 270 sentence case). Both follow one rule.
- **No English game words in localized UI copy.** "feature(s)" appears 24 times and "trigger" once in Spanish strings; the nine Class names and nine Domain names appear in English in the Builder guides and copy.
- **Distinct entry names.** "RECLUTA" (Conscript) and "RECLUTA GIGANTE" (Giant Recruit) are different adversaries with nearly the same name.

Not in this change: any card translation. The Class and Domain names decided here are recorded in the glossary and used by the card program when it reaches those families.

## Capabilities

### New Capabilities
- `localized-resource-quality`: Spanish and Portuguese UI copy and published resources use the glossary's Hit Points term, contain no registered false-friend renderings, keep their diacritics and grammatical agreement, and are protected by a regression check.

### Modified Capabilities
- None.

## Impact

- UI copy: `lib/information.ts` (14), `lib/colossus-features.ts` (6), `lib/creators.ts`, `components/player-character-builder/copy.ts`, `components/player-character-builder/level-up-copy.ts` (4), `components/player-character-sheet/copy.ts`, `components/segment-card.tsx`, `components/workshop/segments-editor.tsx`.
- Resources: `resources/adversaries/adversaries-srd-{es,pt-br}.json`, `resources/environment/environment-srd-{es,pt-br}.json`, `resources/equipment/equipment-srd-{es,pt-br}-*.json`, `resources/colossus/colossus-community-{es,pt-br}.json`. Text values only; IDs, structure, numbers, and English files do not change.
- Tests: `components/player-character-builder.test.tsx` (2 assertions on "PG"), plus the new regression test.
- Skill: `.codex/skills/daggerheart-localization/references/glossary.md` (Horde shorthand, HP note).
- Saved user data: brews and canvas stat blocks already copied from a resource keep their old text; nothing is migrated.
- Process: uses the translation rules, decision levels, and agents from `card-translation-program`. The card program's stage manifest lists this change as its follow-up; it now runs before the pilot instead of after.

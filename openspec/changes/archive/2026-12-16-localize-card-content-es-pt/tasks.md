## 1. Stage M — translation rules

- [x] 1.1 Write `.codex/skills/daggerheart-localization/references/translation-context.md`: frame, sense resolution, fixed game terms, mechanical fidelity, register (es-419 "tú", pt-BR "você"), names, precedent, units and formatting, reporting doubt
- [x] 1.2 Start the false-friends register in that file with "magazine" and the traps found in the existing translated resources (scout pass over `resources/*-es*.json` and `*-pt-br*.json`)
- [x] 1.3 Add the decision levels D0–D3 to the skill, with the template of the per-batch decisions document (`dudas-lote-<n>.md`, in Spanish, grouped by kind, recommendation per group)
- [x] 1.4 Link the new references from `SKILL.md` and from the Daggerheart Localization section of `AGENTS.md`

## 2. Stage M — agent network

- [x] 2.1 Write role briefs under the skill's `references/roles/`: scout (glossary and precedent), scout (SRD and sense), Spanish translator, Portuguese translator (English source, validated Spanish as reference), validator, orchestrator checklist
- [x] 2.2 Define the context pack format and the validator finding format (severity, card, feature, source, translation, reason)
- [x] 2.3 Create subagent definitions that point to the briefs, with model tier and read-only tools for scouts
- [x] 2.4 Dry run on three English features without writing content: confirm the pack, the translation, and the findings come back in the agreed formats

## 3. Stage M — program tracking

- [x] 3.1 Write the child-change task template (scout → Spanish translate and validate → Portuguese translate and validate → checks → decisions document → apply answers → completion flag → browser spot check) into the skill
- [x] 3.2 Run `openspec validate localize-card-content-es-pt --strict`
- [x] 3.3 Sync this change's spec to the main specs so child changes can rely on it; keep the change open
- [x] 3.4 Review `dudas-etapa-m.md` with the owner, apply the answers to the glossary and rules, delete the document; stage M closes here

## 4. Stages (one child change each; tick when archived)

- [x] 4.1 Stage 0 — `localize-cards-foundation` — Archived 2026-12-13
- [x] 4.2 Stage 1 — `localize-cards-control-labels` (archived 2026-12-13)
- [x] 4.3 Stage 2 — `localize-cards-transformations` (pilot; archived 2026-12-13)
- [x] 4.4 Pilot retrospective (2026-12-13): owner questions only for disputed items; script-built context pack with phrase memory and published names (`pnpm cards:i18n:pack`), precedent scout removed; required-renderings check; evidence before severity; conventions pass per stage; Portuguese translator one tier lower; learning loop with `references/lessons.md`. Batch limit unchanged at ~1,500 words
- [x] 4.5 Stage 3 — `localize-cards-communities` (archived 2026-12-13)
- [x] 4.6 Stage 4 — `localize-cards-ancestries` (archived 2026-12-13)
- [x] 4.7 Stage 5 — `localize-cards-beastforms` (archived 2026-12-14)
- [x] 4.8 Stage 6 — `localize-cards-classes` (archived 2026-12-15)
- [x] 4.9 Stage 7 — `localize-cards-subclasses` (archived 2026-12-15)
- [x] 4.10 Stage 8 — `localize-cards-domains-arcana-blade-bone` (archived 2026-12-15)
- [x] 4.11 Stage 9 — `localize-cards-domains-codex-grace-midnight` (archived 2026-12-15)
- [x] 4.12 Stage 10 — `localize-cards-domains-sage-splendor-valor` (archived 2026-12-16)
- [x] 4.13 Stage 11 — `localize-cards-class-guides` (archived 2026-12-16)

## 5. Stage 12 — closure

- [x] 5.1 Coverage is 100% for every family in `es` and `pt-br`, with no stale sources
- [x] 5.2 Update the language tables in `resources/README.md` and `resources/cards/README.md`
- [x] 5.3 Archive this change

## 6. Temporal — personajes de prueba (borrar al terminar las revisiones)

Lista temporal para el dueño. Seis personajes de nivel 10 que, juntos, cubren las nueve clases, las seis transformaciones y todas las revisiones manuales abiertas en `character-sheet-revamp` y `rest-downtime-module`. Un personaje multiclase no llega a Maestría (la Multiclase tacha la mejora de Subclase de su Tier), por eso los dos que necesitan Maestría son de una sola clase.

Regla general para los seis: equipa arma principal, arma secundaria y armadura, añade tres o cuatro consumibles y botín, llena el Loadout (5 cartas) y deja cuatro o más cartas en la Bóveda. Con eso cada uno sirve para revisar Inventario (7.3a, 7.3b, 7.3c), el carrusel del Loadout y el modo revisión (8.2a).

- [x] 6.1 **Ranger Beastbound, una sola clase.** Subclase hasta Maestría (Loyal Friend). Ascendencia mixta con la parte inferior del Elfo (Celestial Trance). Transformación: Werewolf. Compañero con Creature Comfort, Armored, Bonded, Resilient y Light in the Dark. Cartas: Recovery, Forager, Thorn Skin, Wild Surge, Strategic Approach, Natural Familiar. Prueba: la pestaña Compañero completa; el descanso corto y largo con Compañero dentro y fuera de escena; el interruptor Trance que añade un tercer movimiento; los recordatorios de Recovery y Forager; las fichas de Thorn Skin que se limpian al descansar; Esperanza máxima 7 — Generado: `~/Desktop/dagacorazon-personajes-prueba/prueba-1-ranger-beastbound.character.json`.
- [x] 6.2 **Druid con Multiclase Guardian.** Cualquier Subclase de Druid. Ascendencia: Clank (Efficient). Transformación: Ghost. Cartas: Rune Ward, Unleash Chaos, Fane of the Wilds y, por Guardian, Armorer o Vitality. Prueba: la entrada compacta de Forma animal y su control en el inspector (4.5b); entrar con Estrés y con Evolution; los usos de acciones de forma que se renuevan al descansar; Unstoppable y su fin de escena; el recordatorio de Efficient en descanso corto; Armorer al elegir Reparar armadura; Vitality como carta permanente de Bóveda — Generado: `~/Desktop/dagacorazon-personajes-prueba/prueba-2-druid-guardian.character.json`.
- [x] 6.3 **Seraph Winged Sentinel con Multiclase Ranger Beastbound.** Ascendencia: Galapa. Transformación: Demigod. Cartas: Life Ward, Restoration, Invigoration, Armorer. Prueba: el fallo anotado en 6.3d (dos Atributos de Conjuro: "Dar una orden" y la tirada de ataque del Compañero); los Prayer Dice al iniciar sesión; el interruptor de vuelo de Wings of Light; Life Ward y Restoration al descanso largo — Generado: `~/Desktop/dagacorazon-personajes-prueba/prueba-3-seraph-ranger.character.json`.
- [x] 6.4 **Wizard School of Knowledge con Multiclase Bard.** Ascendencia: Halfling (Luckbringer). Transformación: Shapeshifter. Cartas: Safe Haven, Banish, un grimorio (Book of Ava), Copycat o Inspirational Words por Bard. Prueba: cambiar el número de Strange Patterns solo dentro de la vista de descanso largo; el interruptor de Safe Haven que añade un movimiento; Rally por sesión; la Esperanza de Luckbringer al iniciar sesión; "Cambiar de forma" de Shapeshifter y su recordatorio en el descanso; la nota de Copycat que se borra al descansar; Perfect Recall al reorganizar cartas — Generado: `~/Desktop/dagacorazon-personajes-prueba/prueba-4-wizard-bard.character.json`.
- [x] 6.5 **Rogue Syndicate con Multiclase Sorcerer.** Ascendencia: Faerie (Luckbender). Comunidad: Seaborne. Transformación: Vampire. Loadout con cuatro cartas de Midnight, una de ellas Midnight-Touched, más una de Grace. Bóveda: Twilight Toll, Soothing Speech, Rune Ward. Prueba: Midnight-Touched (la marca de uso por descanso y el botón de Esperanza, solo con 0 Esperanza); Contacts Everywhere por sesión; las fichas de Vampire que bajan al descanso largo; las fichas de Know the Tide al terminar sesión; el recordatorio de Soothing Speech al elegir Atender heridas — Generado: `~/Desktop/dagacorazon-personajes-prueba/prueba-5-rogue-sorcerer.character.json`.
- [x] 6.6 **Warrior Call of the Slayer, una sola clase.** Subclase hasta Maestría (Martial Preparation). Ascendencia: Goblin (Danger Sense). Comunidad: Orderborne. Transformación: Reanimated. Cartas de Blade y Bone, con Recovery y Vitality. Prueba: los Slayer Dice que se vuelven Esperanza al terminar sesión; el recordatorio de Martial Preparation en el descanso; el aviso de Reanimated al atender heridas; Danger Sense y Dedicated por descanso; Detalles con la narrativa completa (7.3d) — Generado: `~/Desktop/dagacorazon-personajes-prueba/prueba-6-warrior-slayer.character.json`.
- [x] 6.8 **Druid Warden of Renewal, una sola clase (acciones con disparador, etapa 7 de `rest-downtime-module`).** Loadout con cuatro cartas Sage, entre ellas Sage-Touched, y una Arcana. Vault: Arcana-Touched. Prueba: la tirada preparada de Sage-Touched (elegir Agilidad o Instinto, se abre el lanzador con el doble y se marca el uso), el interruptor Natural Environment con su +2 a Tiradas de Lanzamiento, y el motivo concreto cuando hay menos de cuatro cartas Sage en el Loadout. — Generado: `~/Desktop/dagacorazon-personajes-prueba/prueba-7-druid-sage-touched.character.json`.
- [x] 6.9 **Seraph Divine Wielder con Multiclase Guardian Stalwart (acciones con disparador).** Loadout con cuatro cartas Splendor, entre ellas Splendor-Touched, y una Valor. Prueba: el uso consumible de Splendor-Touched (solo marca el uso; se refresca en Descanso largo) con su +3 al umbral Grave, un Prayer Die aplicado sin tirada enlazada, Iron Will y Unstoppable sin daño registrado, y el bloqueo con motivo cuando falta Hope o capacidad de Armadura. — Generado: `~/Desktop/dagacorazon-personajes-prueba/prueba-8-seraph-splendor-touched.character.json`.
- [x] 6.7 Con los seis creados, exportarlos y guardarlos: sirven de referencia para comprobar que un cambio futuro en las cartas no rompe personajes ya guardados — Guardados en `~/Desktop/dagacorazon-personajes-prueba/` (fuera del repositorio).

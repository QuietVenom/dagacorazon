# Audit report — fix-published-translations (sections 6–7)

Every entry of every Spanish and Brazilian Portuguese resource was read against its English source; patches were written by auditor agents, applied by the orchestrator, and then checked by independent validators that re-read every entry.

## Spanish

- Entries audited: 506
- Strings changed: 824 (phrasing 427, sense 264, term 63, mechanics 55, accents 15)
- Published rules errors corrected: 55

| File | Entry | Path | What was wrong |
|---|---|---|---|
| adversaries-es.json | 1 | /features/0/description | 'obtienen PV' read as gaining HP (trigger is marking HP); 'devueltos' did not say knocked back |
| adversaries-es.json | 2 | /features/2/description | 'Si tienen éxito' referred to the targets succeeding; the trigger is the Ogre succeeding against 2+ targets |
| adversaries-es.json | 3 | /features/2/description | 'cuando se mueven' made the targets' movement the trigger instead of the Construct's |
| adversaries-es.json | 8 | /features/1/description | Dropped 'of them': Close range is measured from the chosen target |
| adversaries-es.json | 9 | /features/1/description | 'enfrentar' lost 'deal damage'; 'o tendrán éxito' garbled the Knowledge Roll (16) end condition |
| adversaries-es.json | 12 | /features/0/description | 'obtiene PV' read as gaining HP (trigger is marking HP); 'elimine' for clear |
| adversaries-es.json | 13 | /features/0/description | Omitted 'Melee' range between guards; 'según' did not state the Difficulty increases by the count |
| adversaries-es.json | 14 | /features/1/description | 'Funciona' lost that the countdown ticks down on each PC attack roll; 'protector principal' is not the Head Guard |
| adversaries-es.json | 18 | /features/1/description | Close range reference point (of the target) omitted, so which Lackeys are spotlighted was undefined. |
| adversaries-es.json | 24 | /features/2/description | "derribados" (knocked down/prone) instead of knocked back to Far range. |
| adversaries-es.json | 24 | /features/3/description | Trigger read "moves toward" flammable objects instead of "moves onto"; "eliminar" for clear. |
| adversaries-es.json | 26 | /features/1/description | Minions "move into Melee" without saying of the target. |
| adversaries-es.json | 33 | /features/1/description | mark HP rendered as obtain |
| adversaries-es.json | 35 | /features/1/description | Range measured from target restored; deal |
| adversaries-es.json | 36 | /features/1/description | deal rendered as enfrentar |
| adversaries-es.json | 37 | /features/1/description | Range measured from target restored; deal |
| adversaries-es.json | 43 | /features/2/description | Garbled 'Major or greater' threshold; agreement |
| adversaries-es.json | 48 | /features/0/description | 'Major or greater' garbled as 'mayor o mayor'; Severe trigger unreadable |
| adversaries-es.json | 49 | /features/1/description | Close range reference point ('of them', the target) was omitted |
| adversaries-es.json | 51 | /features/1/description | Close range reference point ('of them', the target) was omitted |
| adversaries-es.json | 54 | /features/1/description | Move 2 (Fire Jets) garbled: who takes 2d8 physical damage was unreadable |
| adversaries-es.json | 56 | /features/1/description | Close range reference point ('of them', the target) was omitted |
| adversaries-es.json | 57 | /features/0/description | Trigger garbled: 'se convierte en una tirada' instead of 'makes a Presence Roll' |
| adversaries-es.json | 60 | /features/1/description | Close range reference point ('of them', the target) was omitted |
| adversaries-es.json | 67 | /features/1/description | Range reference lost: Close range 'of them' (the target) omitted, so which Recruits are spotlighted was unclear. |
| adversaries-es.json | 68 | /features/1/description | Duration garbled: 'hasta el siguiente acto' instead of until the target next acts. |
| adversaries-es.json | 77 | /features/0/description | Spotlight action missing ('Gasta 2 Miedo en foco 1d4 aliados'): effect of the cost not stated. |
| adversaries-es.json | 77 | /features/2/description | Countdown said to be 'marked' instead of ticked down by the number of HP marked. |
| adversaries-es.json | 94 | /features/1/description | Range of Elemental Sparks spotlighted was not tied to the chosen target ('of them' omitted) |
| adversaries-es.json | 98 | /features/0/description | 'daño mayor o mayor' dropped 'or greater': Severe damage must also remove a head |
| adversaries-es.json | 102 | /features/1/description | Minions moved to 'Cuerpo a cuerpo' with no anchor; English: into Melee range of the target |
| adversaries-es.json | 108 | /features/5/description | Read as 'become Chilled until rest OR clear a Stress' (alternative cost); English: Chilled ends at rest or when they clear a Stress |
| adversaries-es.json | 110 | /features/2/description | Spotlit Troops 'within Close range' lacked the anchor 'of them' (the chosen target) |
| adversaries-es.json | 112 | /features/4/description | 'obtiene PV' (gains HP) instead of marks HP |
| adversaries-es.json | 113 | /features/2/description | garbled sentence; Hope lost equal to HP 'obtained' instead of HP marked |
| adversaries-es.json | 113 | /features/4/description | area range omitted (within Far range of the Champion) |
| adversaries-es.json | 113 | /features/6/description | 'obtiene PV' (gains HP) instead of marks HP |
| adversaries-es.json | 115 | /features/2/description | range origin 'of them' (the target) omitted |
| adversaries-es.json | 117 | /features/1/description | 'Si bien' (although) turned the condition into a concession |
| adversaries-es.json | 117 | /features/2/description | 'daño mayor o mayor' garbled Major-or-greater; last sentence garbled |
| adversaries-es.json | 121 | /features/1/description | range origin 'of them' omitted; wrong creature name ('esclavos') |
| environment-es.json | 1 | /features/1/description | Spotlight target read as the ambushed adversaries ('emboscados') instead of the ambushing ones |
| environment-es.json | 4 | /features/0/description | 'Fallo con Miedo, marca 1' lost the direction (tick UP 1); tick-down steps used ambiguous 'marca' |
| environment-es.json | 4 | /features/1/description | 'marcar la cuenta regresiva' omitted that the avoided tick is UP |
| environment-es.json | 8 | /features/3/description | Range anchor 'of them' (the leader) and 'instead' were omitted |
| environment-es.json | 14 | /features/2/description | Range omitted: point must be within Very Far range of the mage; Spanish said only 'within the mage's range'. |
| es-consumables.json | 7 | /description | 'Completa' reads as filling/marking Stress; rule clears Stress |
| es-consumables.json | 19 | /description | 'Completa' reads as filling/marking Stress; rule clears Stress |
| es-consumables.json | 43 | /description | 'Completa' reads as filling/marking Stress; rule clears Stress |
| es-loot.json | 28 | /description | 'quieras' made the trigger voluntary; rule triggers whenever you would mark your last Stress |
| es-armor.json | 19 | /features/0 | Said the attack roll gives you disadvantage; it must give the attack roll against you disadvantage |
| es-armor.json | 23 | /features/0 | Omitted 'instead', so marking Stress did not replace marking the last Hit Point |
| es-armor.json | 30 | /features/0 | Read as a tú imperative (you mark a Stress); the attacking adversary marks it |
| es-magic-weapons.json | 51 | /features/0 | 'enfrentar daño' reads as facing/taking damage instead of dealing it |
| es-physical-weapons.json | 80 | /features/0 | 'derribar' (knock down/prone) instead of pushing the target back to Far range |

## Portuguese

- Entries audited: 506
- Strings changed: 1029 (sense 470, phrasing 344, term 152, accents 34, mechanics 29)
- Published rules errors corrected: 28

| File | Entry | Path | What was wrong |
|---|---|---|---|
| adversaries-pt-br.json | 2 | /features/2/description | Damage sentence garbled ('consegue obter'): targets hit no longer take 1d10+2; Fear trigger subject ambiguous |
| adversaries-pt-br.json | 9 | /features/1/description | End condition garbled ('ou eles terão sucesso'): succeeding on the Knowledge Roll (16) no longer read as ending Poison |
| adversaries-pt-br.json | 24 | /features/3/description | Trigger said moving toward flammable objects; English requires moving onto them. |
| adversaries-pt-br.json | 26 | /features/1/description | Minions moved into Melee range without saying of the target; range of the chosen target omitted. |
| adversaries-pt-br.json | 54 | /features/1/description | Move 2 (Fire Jets) garbled: 'a Caixa consegue obter 2d8 dano físico' lost that targets hit take 2d8 physical damage |
| adversaries-pt-br.json | 55 | /features/2/description | Garbled: 'a Caveira consegue obter 2d6+4 dano mágico' lost that targets hit take 2d6+4 magic damage |
| adversaries-pt-br.json | 68 | /features/1/description | Vulnerable duration 'até o próximo ato' instead of until target next acts |
| adversaries-pt-br.json | 68 | /features/3/description | 'derrubar' (knock down) instead of drop/let go a held target |
| adversaries-pt-br.json | 74 | /features/1/description | Trigger read 'hit by a solid object' instead of knocked into one |
| adversaries-pt-br.json | 77 | /features/2/description | Countdown said 'mark' by HP instead of ticking down |
| adversaries-pt-br.json | 102 | /features/1/description | Omitted 'of the target': Minions moved into Melee with no reference point. |
| adversaries-pt-br.json | 105 | /features/0/description | Disadvantage on attack rolls 'contra elas' (the creatures) instead of against the Gaoler. |
| adversaries-pt-br.json | 111 | /features/0/description | Garbled sentence lost that successful targets take 2d10+6 direct magic damage. |
| adversaries-pt-br.json | 113 | /features/2/description | Garbled sentence said the Champion 'manages to lose' Hope; PCs hit lose Hope equal to HP marked |
| adversaries-pt-br.json | 116 | /features/3/description | Range garbled as 'Very Longe' (ambiguous Far/Very Far); English says Very Far |
| adversaries-pt-br.json | 117 | /features/1/description | 'Embora' (although) turned the while-7-or-fewer-HP condition into an unconditional statement |
| environment-pt-br.json | 0 | /features/0/description | An appropriate background/Experience grants one additional detail; PT said 'detalhes adicionais' (several). |
| environment-pt-br.json | 1 | /features/1/description | Spotlight target said 'adversários emboscados' (the ambushed) instead of the ambushing adversaries. |
| environment-pt-br.json | 4 | /features/0/description | Failure with Fear said 'marque 1' (no direction, reads as tick down) instead of tick up 1; 'when the countdown triggers' read as 'when it starts'. |
| environment-pt-br.json | 4 | /features/1/description | Said 'instead of marking the countdown', losing that the avoided effect is ticking it up. |
| environment-pt-br.json | 8 | /features/3/description | Omitted 'instead': the redirect replacing the leader as target was not stated. |
| environment-pt-br.json | 16 | /features/4/description | tick down and tick up both read 'marque ... em 1'; direction lost |
| environment-pt-br.json | 17 | /features/3/description | 'marcar' a countdown by 1d4 has no direction; English ticks it down |
| pt-br-loot.json | 16 | /description | Dropped 'of it': range measured from the prism, not from you |
| pt-br-armor.json | 23 | /features/0 | Dropped 'instead': read as marking Stress in addition rather than replacing the last Hit Point |
| pt-br-physical-weapons.json | 73 | /features/0 | Advantage was stated against the other creatures ('contra elas') instead of the target. |
| pt-br-secondary-weapons.json | 29 | /features/0 | Omitted that matching results are discarded only from the attacker's damage dice. |
| pt-br-secondary-weapons.json | 34 | /features/0 | Dropped 'of you': allies within Melee range had no anchor (of you). |

## UI copy

102 strings in 9 files reworded to the canonical phrasing (50 Spanish, 52 Portuguese); one rules error corrected (the Minion Group Attack template had dropped "within Close range of them").

## Follow-up pass (owner review)

- `CABEZA VAMPIRO` renamed `VAMPIRO JEFE` (Head Vampire).
- Adversary thresholds `None` localized: `Ninguno` in Spanish, `Nenhum` in Portuguese (18 entries each; the field is display text for adversaries).
- `motivestactics` and environment `impulses` unified to infinitives: 57 Spanish and 80 Portuguese strings, 34 of them with a sense fix.
- Character-creation content audited (105 strings per language): 7 Spanish and 5 Portuguese fixes.
- App guide: armor thresholds corrected to Major and Severe in English, Spanish, and Portuguese.

## Loose ends (section 9, owner decisions of 2026-11-17)

- Card wording: Spanish UI copy says `carta` everywhere (30 uses of `tarjeta` replaced).
- Success and failure: `Con un éxito` / `Con un fallo` in Spanish (about 95 sentences) and `Em caso de sucesso` / `Em caso de falha` in Portuguese, wherever the English is the impersonal "On a success" / "On a failure" (90 occurrences checked); 82 Spanish sentences keep their subject because the English names one.
- Capitalisation: sentence case for feature titles and item names; 33 Spanish and 378 Portuguese strings changed.
- English game words removed from localized UI copy; Class and Domain names applied there (Spanish: Bardo, Druida, Guardián, Explorador, Pícaro, Serafín, Hechicero, Guerrero, Mago; Arcana, Filo, Hueso, Códice, Gracia, Medianoche, Sabio, Esplendor, Valor).
- Conscript renamed `CONSCRIPTO`; Giant Recruit's text now says "Recluta Gigante".
- Trait is `Atributo` in Spanish and `rasgo` is reserved for features: 208 resource strings (204 are weapon description lines) and 40 UI strings changed.
- `Rayos divinos` (God Rays) and `Veneno de Grindletooth` unified.
- Portuguese: Hidden is `Oculto` (14 uses of `Escondido` changed); feature is `característica`, not `recurso`.
- Independent validation of this section found 24 problems, all fixed.

## Checks

- Structure and numbers parity against the pre-change baseline: 32 files, 0 problems.
- Regression test `lib/localized-resource-quality.test.ts`: forbidden renderings, superseded phrasing, and adversary attack range and type equal to English.
- The combined damage type stays `phy/mag` in adversary weapon lines: the weapon-line parser reads a single token, and the parity test caught the written-out form being read as magic only.
- `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test` (1061 tests), and `pnpm build` pass.

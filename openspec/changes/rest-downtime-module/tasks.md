## 1. Audit of rest, session, and scene windows

- [x] 1.1 Write the deterministic check: for every feature, compare the windows named by its English rules text (rest, Long Rest, session, scene) with its declared use refreshes, lifecycle transitions, and change windows; fail on a window with no declaration and no reviewed exception
- [x] 1.2 Create `resources/cards/rest-window-exceptions.json` with the fixed set of reasons and validate its shape in the check
- [x] 1.3 Review the 12 features whose text names a rest with no declaration (Through Your Eyes, Astral Projection, Copycat, Natural Familiar, Book of Illiat, Book of Grynn, Book of Homet, Safe Haven, Transcendent Union, Invigoration, Midnight Spirit, Midnight-Touched): correct the declaration with its SRD sentence, or record the exception
- [x] 1.4 Review the 6 features that name a Long Rest (Strange Patterns, Virtuoso, Loyal Friend, Devout, Conjured Steeds, Healing Hands), the 4 that name a session (Luckbringer, Reliable Backup, Camaraderie, Invigoration), and the 1 that names a scene (Wall Walk), the same way
- [x] 1.5 Review the 11 declarations with no matching phrase (8 on rest, 2 on Long Rest, 1 on scene) and confirm each against its text
- [x] 1.6 Add a regression test for every declaration corrected in 1.3 to 1.5
- [x] 1.7 Write the stage's decisions document in Spanish for every ambiguous case; leave those declarations unchanged
- [x] 1.8 Add the `downtime` declaration to the feature type and to card validation, and declare it on Clank Efficient, Elf Celestial Trance, Wordsmith Eloquent, Call of the Slayer Martial Preparation, Recovery, Safe Haven, Soothing Speech, Forager, Armorer, Reanimated, and the two Shapeshifter features
- [x] 1.8a Owner decisions of 2026-11-18: give Celestial Trance a Trance toggle that the rest clears, clear Safe Haven's resting toggle on a rest, and let both declarations name their toggle
- [x] 1.8b Owner decision (option A): give Midnight-Touched its per-rest use as an editable mark and a "gain 1 Hope" action available only at 0 Hope; leave the GM's Fear untouched; tests for the gain, the refusal with Hope, the spent use, and the refresh
- [x] 1.9 Run `pnpm cards:generate` and `pnpm cards:check`; confirm language documents are untouched
- [ ] 1.10 Stage close: `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test`, and owner review of the audit result and the decisions document

## 2. Rest rules in the runtime

- [x] 2.1 Create `lib/rest-downtime.ts` with the move catalogue (Short Rest, Long Rest, Other), the inputs each move takes, and the amount range of 1 through 4 plus Tier
- [x] 2.1a Derive from the character's active cards the features that change the rest and the number of move rows (two, plus one per extra-move feature whose toggle is on, at most four)
- [x] 2.2 Implement `applyRest`: the Long Rest return of the Companion, then the moves in order, then the optional end-of-rest lifecycle, returning marks, cards, and Companion or throwing with nothing changed
- [x] 2.3 Implement `planRest`: run `applyRest` on the current state and return the differences in marks, card states by feature, Beastform action uses, and Companion fields
- [x] 2.4 Implement the same preview for session start, session end, and scene end over `applyCardLifecycleEventWithCharacter`
- [x] 2.5 Change the Companion's downtime Stress clear so it keeps availability; keep the tracker's own correction as it is
- [x] 2.6 Tests: every move at, below, and above its bounds; ally targets; Prepare alone and with the party; the same move twice; four moves; a Long Rest move on a Short Rest; refresh on and off; atomic failure; preview equal to result
- [x] 2.7 Tests for the Companion: Short Rest downtime keeps it unavailable; Long Rest returns it before the moves; the owner clearing less than the amount entered
- [x] 2.8 Measure `planRest` for a Level 10 character with a full Loadout and a Companion; memoize on its inputs if a form change takes more than a frame (measured 0.1 ms per plan with 18 cards and three moves: no memoization needed)
- [ ] 2.9 Stage close (as 1.10)

## 3. The rest module

- [x] 3.1 Read `node_modules/next/dist/docs/` for anything this stage touches and reuse the shared floating dialog, its dialog stack, and the notices under the vitals
- [x] 3.2 Replace the Rest dropdown in the vitals bar with one control that opens the module; return focus to it on close
- [x] 3.3 Build the module shell: title, close control, and the Short Rest, Long Rest, and Session selector with selected state and keyboard operation
- [x] 3.4 Build the Cards step: a control that opens the Loadout manager free of Recall Cost while a rest view is open
- [x] 3.5 Build the move rows: move picker, amount stepper with its range, myself or an ally, alone or with the party, "Use a Long Rest move" on a Short Rest, one row added by each active extra-move feature, and "Add a move" by hand, never more than four rows
- [x] 3.6 Add the control that sends 1d4 plus Tier to the shared dice interface as a sourced Feature Roll; the amount is always typed by hand (owner decision). The dice panel rises above floating dialogs while it is open, so the roll is made without closing the module
- [x] 3.7 Show the reminders from the character's active cards that declare `downtime`, at the move list or beside their move, with the toggle of an extra-move feature usable from the rest view
- [x] 3.8 Build the Long Rest changes step for states with a Long Rest change window (Strange Patterns), and derive the open window from the module instead of the old toggle
- [x] 3.9 Build "When the rest ends": the refresh control, on by default, and the preview list from `planRest`, announced when it changes
- [x] 3.10 Build the summary line and the confirm control; commit the rest once from the container; announce completion under the vitals
- [x] 3.11 Component tests: open and close, moves and amounts, the preview, confirmation, refusal with a reason, focus, Escape with the Loadout manager open on top
- [x] 3.12 Check at 390 by 844 and 1440 by 900 pixels: no horizontal overflow, controls of at least 44 pixels, the confirm control reachable (390 by 844: sheet 717 px tall, no overflow, no control under 44 px; 1440 by 900: centred panel 672 by 763 px)
- [x] 3.12a Found in the browser check: the stored Companion required availability to mirror its Stress, so a rest that cleared the Stress of an absent Companion could not be saved. The record now accepts an absent Companion with unmarked Stress; the Builder, the Stress tracker, and "Mark available" follow the same rule
- [x] 3.12b Regression reported by the owner: characters with Celestial Trance (and any card that gained a state in this change) opened as damaged, because a saved card lacked the new state. Opening and importing now add a missing state at its initial value; verified with the owner's two exported characters and covered by tests
- [ ] 3.13 Stage close (as 1.10, plus the browser check and owner review of the module)

## 4. Session view, old controls, and wording

- [x] 4.1 Build the Session view: Start session, End session, End scene, each with its preview and confirmation; say when dice will be rolled
- [x] 4.2 Remove the dropdown, "Arrange for rest", "Prepare Long Rest", and the lifecycle buttons from the Sheet; keep the plain buttons only where the card workspace is used on its own
- [x] 4.3 Replace "Downtime move: both clear 1 Stress" in the Companion tab with an entry that opens the rest module; remove the old action's strings
- [x] 4.4 Localize every label, move name, summary line, and announcement in English, Spanish, and Brazilian Portuguese; reuse existing renderings from the glossary and resources before adding any
- [x] 4.5 Add the downtime move names to the localization glossary (confirmed by the owner on 2026-11-18)
- [x] 4.6 Update the tests that used the removed controls (rest planning, lifecycle buttons, the Companion downtime button)
- [ ] 4.7 Stage close (as 3.13)

## 5. Close

- [x] 5.1 In `openspec/changes/character-sheet-revamp/tasks.md`, record that 6.3b, 6.3e, and 6.3f are delivered by this change
- [x] 5.2 Owner review with real characters: a Short Rest and a Long Rest with a Ranger and Companion, a Wizard changing Strange Patterns, a Seraph starting a session, a Druid with spent Beastform uses — Progress: Ranger and Companion done (2026-11-19); Wizard done (2026-11-19); Druid done (2026-11-20); Seraph done (2026-12-02): Start session rolls the Prayer Dice, they are correctable, and a second start rolls them again.
- [x] 5.2a No entry in `resources/cards/rest-window-exceptions.json` is left with the reason `owner-decision-pending`
- [x] 5.3 Run `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test`, and `pnpm build`
- [x] 5.4 Run `openspec validate rest-downtime-module --strict`

## 6. Session rules on cards as declared actions (added 2026-11-19)

- [x] 6.1 Read design decision 12; confirm in `content/daggerheart-srd/v1.0/` the Slayer and Luckbringer sentences the declarations follow
- [x] 6.2 Add an optional lifecycle event to a card action in the card types, the validation, and the curation DSL; reject an event outside session start and session end
- [x] 6.3 If no amount expression counts a feature's stored dice, add one generic expression for it, with validation and tests — Not needed: the existing `tracker` reference already reads the number of dice in a pool.
- [x] 6.4 Lifecycle code: collect the matching actions of active cards, resolve amounts before transitions and refreshes, apply the resource changes after them within resolved bounds; remove the Slayer and Luckbringer branches
- [x] 6.5 Curate Slayer: one action that gains Hope per stored Slayer Die and clears the dice, with the session-end event; regenerate the definitions
- [x] 6.6 Curate Luckbringer: a per-session editable use and one action that gains 1 Hope and consumes it, with the session-start event; Start session refreshes the use before running the action; regenerate the definitions
- [x] 6.7 Show both actions on their cards; the Luckbringer action is unavailable while its use is marked; labels in English, Spanish, and Brazilian Portuguese from the glossary — Both actions use the shared action control. Its heading is the action ID in readable English ("Convert Slayer Dice To Hope", "Gain Session Hope"), as for every other card action; action headings are not localized anywhere yet.
- [x] 6.8 Tests for every scenario of "Card rules that run on a session event are declared actions", including the Hope maximum and a card that is not active
- [x] 6.9 Add the check that fails when the lifecycle code contains a card or feature ID; remove the `lifecycle-code` reason and Luckbringer's entry from `resources/cards/rest-window-exceptions.json`
- [x] 6.10 Load a saved Halfling and a saved Call of the Slayer Warrior made before this stage (test characters 4 and 6): the import report is empty and the Luckbringer use starts unmarked — A permanent test covers a Halfling saved before the use existed. The six exported files were not read: access to the Desktop folder from the shell did not answer. Owner check pending. Owner loaded test character 4 (Halfling) with no warning and confirmed Luckbringer (2026-11-19); test character 6 (Slayer) pending. All eight exported test characters import with an empty report against the regenerated definitions (2026-11-19).
- [x] 6.11 The Session view preview lists the Hope from both rules unchanged — The Start session preview now also lists the Luckbringer use being marked.
- [ ] 6.12 Stage close: `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test`, `pnpm build`, `openspec validate rest-downtime-module --strict`, the browser check at 390 and 1440 px, and owner review

## 7. Card actions not gated by unknown context (added 2026-11-19)

- [x] 7.1 Read design decision 13 and the three modified capabilities; re-run the scan of `resources/cards/definitions/*.json` and confirm the 49 actions and their groups — 49 actions before; 47 after Sage-Touched and Splendor-Touched became manual actions.
- [x] 7.2 Runtime: stop rejecting a missing or different trigger; stop evaluating trigger-reading and roll-reading conditions as gates on actions, alternatives, and step mechanics; keep every Sheet-owned check
- [x] 7.3 Runtime: a roll-changing step with no linked roll of its kind is skipped and returned as an instruction; costs, uses, and state still apply atomically (groups B and C)
- [x] 7.4 Group D: curate Splendor-Touched's substitution as an editable once-per-Long-Rest use mark applied by hand (no amount, no alternatives, no resource change); keep its automatic +3 Severe threshold
- [x] 7.4a Sage-Touched: the player picks Agility or Instinct and the action marks the once-per-rest use and requests a Duality Roll at double that trait through the card roll request, opening the dice interface with the roll prepared and sourced to the card; keep the Natural Environment toggle and its +2 to Spellcast Rolls; regenerate the definitions
- [x] 7.5 Interface: remove "I confirm the trigger occurred" in the three languages; enable the control whenever the runtime allows it; show roll-change instructions with the result
- [x] 7.6 Interface: replace the generic "activation condition is not met" with the specific owned reason (Loadout count, mode or toggle off); remove the trigger messages that are no longer reachable — The two trigger messages stay in the text map: two runtime paths no card reaches today can still raise them.
- [x] 7.7 Check the other surfaces that use the same error text (compact chips, the attacks section, the container's error report) for the same block
- [x] 7.7a Check each modified main-spec scenario against the implementation: Unstoppable, Hold Them Off, Ranger's Focus (with and without a linked roll), Strange Patterns, Heart of a Poet, Iron Will, Revenge, Nemesis, Arcane Charge, Bone-, Valor-, and Arcana-Touched, Volatile Magic with an unrelated result
- [x] 7.8 Update the tests that assert the old block; add tests for every scenario of the new and modified requirements, one per group, and a table test that each of the 49 actions is available with no trigger context when its owned requirements are met
- [x] 7.9 Confirm no saved character changes: no state is added or removed; if 7.4 adds a state, cover it as in 6.10 — No state added or removed by this stage.
- [x] 7.10 Update `resources/cards/README.md`: typed triggers described as validated preconditions (lines near 140), "Unstoppable y Ranger's Focus exigen confirmación explícita del evento calificador" (near 284), and "sustituciones estructuradas" for the Touched cards (near 231)
- [x] 7.10a Generate test characters 7 and 8 (see section 6 of `openspec/changes/localize-card-content-es-pt/tasks.md`) after the definitions are regenerated, save them with the other six, and check that the six existing files still import with an empty report
- [x] 7.10b Prayer Dice (owner, 2026-11-20): remove its eight actions and their mechanics; keep the stored dice as the only control; update the tests and the Seraph requirement
- [ ] 7.10c Owner validation of the 41 triggered actions, case by case: see section 8
- [ ] 7.11 Stage close: `pnpm lint`, `npx tsc --noEmit -p .`, `pnpm test`, `pnpm build`, `openspec validate rest-downtime-module --strict`, the browser check at 390 and 1440 px, and owner review with test characters 4, 6, 7, and 8: Strange Patterns, Store Slayer Die, a Prayer Die, Iron Will, Unstoppable, Sage-Touched's prepared roll, and Splendor-Touched's use — Checks and browser pass done 2026-11-19 (Sage-Touched, Splendor-Touched, Iron Will, Unstoppable, Strange Patterns at 390 and 1440 px); owner review pending. Owner review 2026-12-02: Prayer Die, Strange Patterns, Iron Will, Unstoppable, Sage-Touched (prepared roll and Natural Environment), and Splendor-Touched's use pass; Store Slayer Die pending.

## 8. Revisión del dueño — las 41 acciones de carta con disparador (añadida 2026-11-20)

Sección en español porque es la lista de revisión del dueño. Se generó leyendo `resources/cards/definitions/*.json`. **No hay código pendiente de esta sección hasta que el dueño decida cada caso.** Las recomendaciones son del autor y no están aplicadas.

Cada caso dice: cuándo aplica la regla, qué cambia la hoja al pulsar el botón, qué queda a mano, la recomendación y qué se debe mantener aunque el botón cambie.

Criterio de las recomendaciones:

- **Quitar (no cambia nada):** al pulsar, la hoja no cambia ningún valor propio.
- **Quitar (duplicado):** el botón hace lo mismo que un control que la carta ya muestra (un interruptor, el `−/+` de una reserva, una marca de uso). Comprobar en la app que ese control existe antes de quitar.
- **Unir:** varios botones del mismo rasgo aplican el mismo cambio propio.
- **Mantener:** un solo botón aplica un coste o una marca propia, o varios cambios propios juntos.

### Clases

- [x] 8.1 **Guardian, Unstoppable — "Advance Unstoppable".** Aplica al hacer daño. Al pulsar: cambia Unstoppable Die (advance). A mano: nada. **Recomendación:** Quitar el botón. Hace lo mismo que un control que la carta ya tiene. **Mantener:** El Unstoppable Die con su control `+`, que ya avanza el dado y termina Unstoppable al pasar del máximo (comprobar en la app antes de quitar). — **Hecho 2026-12-02:** el dueño lo aprobó tras probar la carta; botón quitado.
- [x] 8.2 **Guardian, Unstoppable — "Unstoppable Damage Bonus".** Aplica tras una tirada de daño. Al pulsar: nada. A mano: sumar valor de unstoppable-die a la tirada de daño. **Recomendación:** Quitar el botón. Al pulsarlo la hoja no cambia nada; solo repite el texto de la carta. **Mantener:** El texto oficial y el Unstoppable Die visible, para saber cuánto sumar. — **Hecho 2026-12-02:** el dueño lo aprobó tras probar la carta; botón quitado.
- [x] 8.3 **Guardian, Unstoppable — "Unstoppable Reduce Damage".** Aplica al recibir daño. Al pulsar: nada. A mano: avisar al GM o aliado. **Recomendación:** Quitar el botón. Al pulsarlo la hoja no cambia nada; solo repite el texto de la carta. **Mantener:** El texto oficial. — **Hecho 2026-12-02:** el dueño lo aprobó tras probar la carta; botón quitado.
- [ ] 8.4 **Ranger, Hold Them Off — "Hold Them Off".** Aplica tras acertar un ataque. Al pulsar: gasta 3 Hope. A mano: nada. **Recomendación:** Mantener. Un solo botón aplica el coste propio; la alternativa es quitarlo y usar el control de Hope de la hoja. **Mantener:** El coste de 3 Hope con su límite: no se ejecuta sin Hope suficiente.
- [ ] 8.5 **Ranger, Ranger's Focus — "Set Rangers Focus".** Aplica tras acertar un ataque. Al pulsar: gasta 1 Hope, cambia Ranger's Focus a active. A mano: nada. **Recomendación:** Mantener. Hace dos cosas propias a la vez: gasta 1 Hope y enciende el Foco. **Mantener:** El modo Foco como interruptor editable.
- [ ] 8.6 **Ranger, Ranger's Focus — "End Focus To Reroll".** Aplica tras fallar un ataque. Al pulsar: cambia Ranger's Focus a none. A mano: repetir la Tirada de Dualidad (Dualidad). **Recomendación:** Quitar el botón. Hace lo mismo que un control que la carta ya tiene. Apagar el Foco ya se hace con el interruptor del modo. **Mantener:** El interruptor del Foco. La repetición de la tirada la hace el jugador.
- [x] 8.7 **Rogue, Rogue's Dodge — "Expire Dodge".** Aplica cuando un ataque te acierta. Al pulsar: cambia Rogue's Dodge a False. A mano: nada. **Recomendación:** Quitar el botón. Hace lo mismo que un control que la carta ya tiene. Apagar el bono ya se hace con el interruptor de Rogue's Dodge. **Mantener:** El interruptor del bono y su +2 a Evasión mientras está encendido; se apaga solo al descansar. — **Hecho 2026-12-08:** el interruptor de Rogue's Dodge lo reemplaza (regla general de interruptores).
- [ ] 8.8 **Sorcerer, Volatile Magic — "Volatile Magic".** Aplica tras una tirada de daño. Al pulsar: gasta 3 Hope. A mano: repetir dados (daño). **Recomendación:** Mantener. Un solo botón aplica el coste propio; la alternativa es quitarlo y usar el control de Hope de la hoja. **Mantener:** El coste de 3 Hope. Repetir los dados queda a mano.
- [ ] 8.9 **Sorcerer, Channel Raw Power — "Channel For Damage".** Aplica tras acertar un ataque. Al pulsar: mueve una carta elegida al Vault, marca su uso (por Descanso largo). A mano: sumar nivel de la carta elegida ×2 a la tirada de daño. **Recomendación:** Mantener. Mueve la carta elegida al Vault y marca el uso por Descanso largo: dos cambios propios que conviene hacer juntos. **Mantener:** La elección de carta, el movimiento al Vault y la marca de uso editable.
- [ ] 8.10 **Warrior, Combat Training — "Combat Training Damage".** Aplica tras una tirada de daño. Al pulsar: nada. A mano: sumar nivel a la tirada de daño. **Recomendación:** Quitar el botón. Al pulsarlo la hoja no cambia nada; solo repite el texto de la carta. **Mantener:** El texto oficial.
- [ ] 8.11 **Wizard, Strange Patterns — "Resolve Strange Pattern".** Aplica tras una Tirada de Dualidad. Al pulsar: eliges: Gain Hope: gana 1 Hope / Clear Stress: limpia 1 Estrés. A mano: nada. **Recomendación:** Mantener. Da a elegir entre dos resultados propios (+1 Hope o −1 Estrés) con un botón. **Mantener:** El número elegido y su cambio solo durante el Descanso largo.

### Subclases

- [ ] 8.12 **Wordsmith — Foundation, Heart of a Poet — "Inspire Attack".** Aplica tras una tirada de ataque. Al pulsar: gasta 1 Hope. A mano: nada. **Recomendación:** Unir con los dos siguientes en un solo botón "Gastar 1 Hope". Los tres hacen lo mismo. **Mantener:** Un botón con el coste de 1 Hope. El d4 lo tira el jugador.
- [ ] 8.13 **Wordsmith — Foundation, Heart of a Poet — "Inspire Spellcast".** Aplica tras una tirada de Conjuro. Al pulsar: gasta 1 Hope. A mano: nada. **Recomendación:** Unir (ver el caso anterior). **Mantener:** —
- [ ] 8.14 **Wordsmith — Foundation, Heart of a Poet — "Inspire Trait".** Aplica tras una tirada de acción. Al pulsar: gasta 1 Hope. A mano: nada. **Recomendación:** Unir (ver Inspire Attack). **Mantener:** —
- [ ] 8.15 **Stalwart — Foundation, Iron Will — "Use Iron Will".** Aplica al recibir daño. Al pulsar: marca 1 Espacio de armadura. A mano: nada. **Recomendación:** Mantener. Un solo botón aplica el coste propio; la alternativa es quitarlo y usar el control de Armadura de la hoja. **Mantener:** El coste de 1 Espacio de armadura con su límite.
- [ ] 8.16 **Vengeance — Foundation, Revenge — "Take Revenge".** Aplica cuando un ataque te acierta. Al pulsar: marca 2 Estrés. A mano: nada. **Recomendación:** Mantener. Un solo botón aplica el coste propio; la alternativa es quitarlo y usar el control de Estrés de la hoja. **Mantener:** El coste de 2 Estrés con su límite.
- [ ] 8.17 **Vengeance — Mastery, Nemesis — "Swap Against Prioritized".** Aplica tras una Tirada de Dualidad. Al pulsar: nada. A mano: intercambiar Dados de Dualidad. **Recomendación:** Quitar el botón. Al pulsarlo la hoja no cambia nada; solo repite el texto de la carta. **Mantener:** El modo Prioritized (lo enciende otro botón, que gasta 2 Hope) y el texto oficial.
- [ ] 8.18 **Wayfinder — Foundation, Ruthless Predator — "Use Ruthless Predator".** Aplica tras una tirada de daño. Al pulsar: marca 1 Estrés. A mano: añadir un dado de daño (daño). **Recomendación:** Mantener. Un solo botón aplica el coste propio; la alternativa es quitarlo y usar el control de Estrés de la hoja. **Mantener:** El coste de 1 Estrés. El dado de daño extra lo añade el jugador.
- [ ] 8.19 **Nightwalker — Specialization, Adrenaline — "Adrenaline Damage Bonus".** Aplica tras una tirada de daño. Al pulsar: nada. A mano: sumar nivel a la tirada de daño. **Recomendación:** Quitar el botón. Al pulsarlo la hoja no cambia nada; solo repite el texto de la carta. **Mantener:** El interruptor Vulnerable y el texto oficial.
- [ ] 8.20 **Elemental Origin — Foundation, Elementalist — "Elemental Action".** Aplica antes de una tirada de acción. Al pulsar: gasta 1 Hope. A mano: sumar 2 a la tirada de acción. **Recomendación:** Unir con el siguiente en un solo botón "Gastar 1 Hope". Los dos gastan lo mismo; solo cambia el bono que se suma a mano. **Mantener:** Un botón con el coste de 1 Hope; el texto dice +2 a la acción o +3 al daño.
- [ ] 8.21 **Elemental Origin — Foundation, Elementalist — "Elemental Damage".** Aplica al hacer daño. Al pulsar: gasta 1 Hope. A mano: sumar 3 a la tirada de daño. **Recomendación:** Unir (ver el caso anterior). **Mantener:** —
- [ ] 8.22 **Elemental Origin — Specialization, Natural Evasion — "Natural Evasion".** Aplica cuando un ataque te acierta. Al pulsar: marca 1 Estrés, abre una tirada. A mano: avisar al GM o aliado. **Recomendación:** Mantener. Marca 1 Estrés y abre la tirada de 1d6 propia del rasgo. **Mantener:** El coste y la tirada de 1d6. Sumar el resultado a la Evasión queda a mano.
- [ ] 8.23 **Primal Origin — Foundation, Manipulate Magic — "Manipulate Magic".** Aplica antes de una tirada de acción. Al pulsar: marca 1 Estrés; eliges: Add +2 to the action roll: a mano: sumar 2 a la tirada de acción / Range or additional target (manual): nada. A mano: nada. **Recomendación:** Simplificar a un botón "Marcar 1 Estrés" sin opciones: las dos opciones cuestan lo mismo y su efecto es a mano. **Mantener:** El coste de 1 Estrés.
- [ ] 8.24 **Primal Origin — Foundation, Manipulate Magic — "Double Magic Damage".** Aplica tras una tirada de daño. Al pulsar: marca 1 Estrés. A mano: duplicar un dado (daño). **Recomendación:** Unir con Manipulate Magic: es el mismo rasgo y el mismo coste de 1 Estrés. **Mantener:** —
- [x] 8.25 **Primal Origin — Mastery, Arcane Charge — "Empower Damage".** Aplica tras una tirada de daño. Al pulsar: cambia Charged a inactive. A mano: sumar 10 a la tirada de daño. **Recomendación:** Quitar el botón. Hace lo mismo que un control que la carta ya tiene. Apagar Charged ya se hace con el interruptor del modo. **Mantener:** El modo Charged como interruptor. El +10 lo suma el jugador. — **Hecho 2026-12-08:** el interruptor de Charged lo reemplaza (regla general de interruptores).
- [ ] 8.26 **Call of the Brave — Foundation, Courage — "Gain Courage".** Aplica tras una Tirada de Dualidad. Al pulsar: gana 1 Hope. A mano: nada. **Recomendación:** Mantener. Un solo botón aplica el coste propio; la alternativa es quitarlo y usar el control de Hope de la hoja. **Mantener:** La ganancia de 1 Hope hasta el máximo.
- [ ] 8.27 **Call of the Slayer — Foundation, Slayer — "Store Slayer Die".** Aplica tras una Tirada de Dualidad. Al pulsar: cambia Slayer Dice (increment). A mano: nada. **Recomendación:** Quitar el botón. Hace lo mismo que un control que la carta ya tiene. Guardar un dado ya se hace con el `+` de la reserva de Slayer Dice. **Mantener:** La reserva de Slayer Dice con `−/+` y su capacidad, y "Convert Slayer Dice To Hope".
- [ ] 8.28 **Call of the Slayer — Foundation, Slayer — "Spend Slayer Die Attack".** Aplica tras una tirada de ataque. Al pulsar: cambia Slayer Dice (spend). A mano: añadir el dado guardado (ataque). **Recomendación:** Quitar el botón. Hace lo mismo que un control que la carta ya tiene. Gastar un dado ya se hace con el `−` de la reserva. **Mantener:** La reserva con `−/+`. El dado lo tira el jugador.
- [ ] 8.29 **Call of the Slayer — Foundation, Slayer — "Spend Slayer Die Damage".** Aplica tras una tirada de daño. Al pulsar: cambia Slayer Dice (spend). A mano: añadir el dado guardado (daño). **Recomendación:** Quitar el botón. Hace lo mismo que un control que la carta ya tiene. (ver el caso anterior). **Mantener:** —
- [ ] 8.30 **School of Knowledge — Foundation, Adept — "Use Adept".** Aplica antes de una tirada de acción. Al pulsar: marca 1 Estrés. A mano: sumar valor de experience-modifier a la tirada de acción. **Recomendación:** Mantener. Un solo botón aplica el coste propio; la alternativa es quitarlo y usar el control de Estrés de la hoja. **Mantener:** El coste de 1 Estrés. Duplicar la Experiencia queda a mano.
- [ ] 8.31 **School of War — Mastery, Thrive in Chaos — "Thrive In Chaos".** Aplica tras acertar un ataque. Al pulsar: marca 1 Estrés. A mano: avisar al GM o aliado. **Recomendación:** Mantener. Un solo botón aplica el coste propio; la alternativa es quitarlo y usar el control de Estrés de la hoja. **Mantener:** El coste de 1 Estrés. El PV extra del objetivo lo decide el GM.

### Cartas de dominio

- [ ] 8.32 **Arcana-Touched — "Swap Duality Dice".** Aplica tras una Tirada de Dualidad. Al pulsar: marca su uso (por descanso). A mano: intercambiar Dados de Dualidad. **Recomendación:** Quitar el botón. Hace lo mismo que un control que la carta ya tiene. Lo único propio es la marca de uso por descanso, que ya es editable. **Mantener:** La marca de uso por descanso y el +1 pasivo a Tiradas de Conjuro con cuatro cartas Arcana.
- [ ] 8.33 **Not Good Enough — "Reroll Ones Twos".** Aplica tras una tirada de daño. Al pulsar: nada. A mano: repetir dados (daño). **Recomendación:** Quitar el botón. Al pulsarlo la hoja no cambia nada; solo repite el texto de la carta. **Mantener:** El texto oficial.
- [ ] 8.34 **Champion’s Edge — "Champions Edge".** Aplica tras una Tirada de Dualidad. Al pulsar: gasta 1 Hope; eliges: Clear 1 Hit Point: limpia 1 PV / Clear 1 Armor Slot: limpia 1 Espacio de armadura / Target marks 1 Hit Point: instrucción para GM/aliado. A mano: nada. **Recomendación:** Mantener. Gasta 1 Hope y da a elegir un resultado propio (−1 PV o −1 Armadura). **Mantener:** El coste y las dos opciones propias; la tercera (el objetivo marca 1 PV) es del GM y puede quedar solo en el texto.
- [ ] 8.35 **Bone-Touched — "Avoid Attack".** Aplica cuando un ataque te acierta. Al pulsar: gasta 3 Hope, marca su uso (por descanso). A mano: nada. **Recomendación:** Mantener. Gasta 3 Hope y marca el uso por descanso: dos cambios propios juntos. **Mantener:** El coste, la marca de uso editable y el requisito de cuatro cartas Bone.
- [ ] 8.36 **Swift Step — "Swift Step".** Aplica tras fallar un ataque. Al pulsar: eliges: Clear 1 Stress: limpia 1 Estrés / Gain 1 Hope: gana 1 Hope. A mano: nada. **Recomendación:** Mantener. Da a elegir entre dos resultados propios (−1 Estrés o +1 Hope). **Mantener:** Las dos opciones.
- [ ] 8.37 **Codex-Touched — "Empower Spellcast".** Aplica tras una tirada de Conjuro. Al pulsar: marca 1 Estrés. A mano: sumar Competencia a la tirada de Conjuro. **Recomendación:** Mantener. Un solo botón aplica el coste propio; la alternativa es quitarlo y usar el control de Estrés de la hoja. **Mantener:** El coste de 1 Estrés y el requisito de cuatro cartas Codex. Sumar la Competencia queda a mano.
- [ ] 8.38 **Endless Charisma — "Spend Hope And Reroll".** Aplica tras una Tirada de Dualidad. Al pulsar: gasta 1 Hope. A mano: repetir dados (Dualidad). **Recomendación:** Mantener. Un solo botón aplica el coste propio; la alternativa es quitarlo y usar el control de Hope de la hoja. **Mantener:** El coste de 1 Hope.
- [ ] 8.39 **Grace-Touched — "Mark Armor Instead Of Stress".** Aplica al ir a marcar Estrés. Al pulsar: marca 1 Espacio de armadura. A mano: nada. **Recomendación:** Mantener. Un solo botón aplica el coste propio; la alternativa es quitarlo y usar el control de Armadura de la hoja. **Mantener:** La marca de 1 Espacio de armadura y el requisito de cuatro cartas Grace.
- [ ] 8.40 **Stealth Expertise — "Self Roll With Hope".** Aplica tras una Tirada de Dualidad. Al pulsar: marca 1 Estrés. A mano: intercambiar Dados de Dualidad. **Recomendación:** Mantener. Un solo botón aplica el coste propio; la alternativa es quitarlo y usar el control de Estrés de la hoja. **Mantener:** El coste de 1 Estrés.
- [ ] 8.41 **Valor-Touched — "Recover Armor".** Aplica al recibir daño. Al pulsar: limpia 1 Espacio de armadura. A mano: nada. **Recomendación:** Mantener. Un solo botón aplica el coste propio; la alternativa es quitarlo y usar el control de Armadura de la hoja. **Mantener:** La limpieza de 1 Espacio de armadura y el requisito de cuatro cartas Valor.

### Resumen de las recomendaciones

| Recomendación | Casos |
|---|---|
| Quitar: no cambia nada en la hoja | 8.2, 8.3, 8.10, 8.17, 8.19, 8.33 |
| Quitar: duplica un control de la carta | 8.1, 8.6, 8.7, 8.25, 8.27, 8.28, 8.29, 8.32 |
| Unir o simplificar | 8.12 a 8.14 (en uno), 8.20 y 8.21 (en uno), 8.23 y 8.24 (en uno) |
| Mantener | los otros 20 |

- [ ] 8.42 Decisión del dueño sobre el criterio general: ¿se mantienen los botones que solo aplican un coste (gastar Hope, marcar Estrés o Armadura), o también se quitan para usar los controles de la hoja?
- [ ] 8.43 Revisar con el mismo criterio las acciones manuales (las que nunca tuvieron disparador); esta lista no las cubre
- [ ] 8.44 Aplicar en el código solo lo que el dueño apruebe en 8.1 a 8.43, con sus tests y la actualización de los requisitos afectados

## 9. Vault cards at a rest (added 2026-11-22)

- [x] 9.1 A rest or session event grants nothing (tokens placed, dice rolled, a value set) to a card in the Vault; refreshes and clears still run. Found by the owner: Restoration in the Vault gained its tokens after a Long Rest. Fixed in `lib/card-runtime/lifecycle.ts` with the shared active-card check, no card named; tests in `lib/card-lifecycle-actions.test.ts`. Cards affected: Restoration, Strategic Approach, Inspirational Words, Fane of the Wilds (Long Rest) and Unleash Chaos (session start)
- [x] 9.2 Owner check in the browser: a Long Rest with Restoration in the Vault places no tokens; with it in the Loadout it does — Owner verified 2026-12-02
- [x] 9.3 Unstoppable reduced to one action (owner, 2026-12-02): besides 8.1 to 8.3, the manual "End Unstoppable" is removed because the mode's own control ends it (first case of 8.43). The four unused mechanics left the definition; the die's `+` and the mode control keep the overflow and the correction. Tests moved to the die's control; the triggered-action count is 38
- [ ] 9.4 Owner check in the browser: the Guardian card shows "Become Unstoppable" only, with the mode, the die, and the use
- [x] 9.5 One switch per two-position state (owner, 2026-12-08): `resolveFeatureSwitches` (`lib/card-switches.ts`) derives it for every card. 23 switches run their one activation (cost or use) when turned on; 11 stay a plain change; 33 actions are no longer offered as buttons (each linked activation, and every action that only moved a switch). Definitions and the runtime are unchanged: the rule is presentation. `lib/card-switches.test.ts` pins the three lists. AGENTS.md rules rewritten. Also settles 8.5 (Ranger's Focus is now its switch) and the first cases of 8.43
- [ ] 9.6 Owner check in the browser: Unstoppable (switch, die, use), a switch with a cost (Rogue's Dodge, Retract), a switch with a use (Frenzy or Smite), Cloaked without its two buttons, Arcane Charge with its Hope button
- [ ] 9.7 Left as they were, for the owner to decide with section 8: "End Focus To Reroll" (ends the Focus and rerolls a linked roll) and "Return To Retreat" (ends the charge for Hope) keep their buttons
- [x] 9.8 Limited uses as check boxes (owner, 2026-12-09): every `usage` state on a Sheet card is a row of boxes with its refresh window ("Per rest", "Per short rest", "Per long rest", "Per session"), at the top right of the card under the title, out of the controls. One shared control (`CardUseMarks`); the state, its limit, and its refresh are unchanged, so rests and session events clear it as before. Checked at 1440 × 900 with the Guardian: ticking the box spends Unstoppable's use and the switch then names the spent use
- [ ] 9.9 Owner check: the boxes on a card with two uses, on a use with a limit above 1 (Sparing Touch with Devout), on a phone, and that a rest clears them


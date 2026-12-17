# Revisión de los 9 casos, uno por uno

Documento de trabajo del cambio `review-card-mechanics-findings`. Ningún caso se implementa sin tu veredicto escrito aquí.

**Qué está comprobado:** en los 9 leí la definición o el componente y la frase del SRD. **Qué no:** ninguno lo reproduje en la app. Por eso cada caso empieza con «Cómo verlo».

**Veredictos posibles:** `Aplicar` (el cambio propuesto), `Aplicar distinto` (dices qué hacer), `No aplicar` (se queda y se anota por qué), `No es un problema` (el caso sale del cambio).

Personajes: los `[Prueba] …` de `/_load-test-characters.html`. Dos casos no tienen personaje de prueba y hay que prepararlo: se indica en el caso.

---

## Caso 1. Share The Burden (Grace) — no se puede usar con Esperanza llena

- **Regla (SRD, `grace.md`):** «Transfer any number of their marked Stress to you, then gain a Hope for each Stress transferred.» Una vez por descanso.
- **Hoy:** el campo «Estrés transferido» tiene mínimo 1 y máximo «la Esperanza que te cabe». Con 6/6 de Esperanza el máximo es 0 y el botón queda inactivo; con 5/6 solo deja 1.
- **Evidencia:** `domain-grace.json`, entrada `stress`: `maximum: resource hope remainingCapacity`. La ganancia de Esperanza ya se detiene sola en el máximo (`lib/player-resource.ts`).
- **Cómo verlo:** `[Prueba] Bard`, carta Share The Burden en el Loadout. Sube la Esperanza a 6 y mira el botón. Bájala a 5 y mira el máximo del campo.
- **Cambio propuesto:** el máximo pasa a ser los espacios de Estrés libres. La Esperanza que no quepa se pierde, como dice la regla general.
- **Duda para ti:** ¿está bien que tomes 3 Estrés y ganes solo la Esperanza que quepa?
- **Veredicto:** Aplicar (dueño, 2026-12-16)
- **Qué hacer:** Máximo = espacios de Estrés libres; la Esperanza que no quepa se pierde.

## Caso 2. Clarity of Nature (Druida, Warden of Renewal) — deja limpiar hasta 12 Estrés

- **Regla (SRD, `druid.md:92`):** una vez por descanso largo, «clear Stress equal to your Instinct, distributed as you choose between you and your allies».
- **Hoy:** un número «para ti» de 0 a 12, fijo. Con Instinto 2 puedes poner 12 y limpiarte 12.
- **Evidencia:** `subclasses.json`, estado `self-clear`: `selectedValue`, `minimum 0`, `maximum 12`.
- **Cómo verlo:** no hay personaje de prueba con Warden of Renewal. Crea un Druida con esa subclase, marca Estrés y sube el número por encima de su Instinto.
- **Cambio propuesto:** el máximo del número es tu Instinto. Requiere que ese tipo de número acepte un valor calculado, o cambiarlo por un campo de la acción.
- **Duda para ti:** con Instinto 0 o negativo, ¿el máximo es 0 (no limpias nada tú)?
- **Veredicto:** Aplicar (dueño, 2026-12-16)
- **Qué hacer:** Máximo = Instinto; con Instinto 0 o negativo, 0.

## Caso 3. Howling Rampage (Hombre lobo) — hace daño y no ofrece la tirada

- **Regla (texto de la carta en inglés; el SRD 2.0 no está en el repositorio, se contrasta contigo contra el PDF):** «Roll a number of d20s equal to your tier and deal that much physical damage to all creatures within Very Close range, then drop out of Wolf Form.»
- **Hoy:** la característica es `manual`, sin mecánicas ni acciones: solo texto.
- **Regla del proyecto:** una regla que hace su propio daño ofrece esa tirada con los dados que dice (Firbolg's Charge 1d12, Fuego de Elemental Incarnation 1d10).
- **Cómo verlo:** ningún personaje de prueba es Hombre lobo. Ponle la Transformación a uno y mira la carta: no hay botón de daño.
- **Cambio propuesto:** tirada de daño físico, un d20 por tier, que abre la interfaz de dados. No sale de la Forma de lobo ni depende de haber marcado el último Estrés: eso lo decide el jugador.
- **Duda para ti:** ¿quieres también que pulsarla apague la Forma de lobo? Recomiendo que no: es un cambio aparte y el interruptor ya lo hace.
- **Veredicto:** Aplicar (dueño, 2026-12-16)
- **Qué hacer:** Solo la tirada de daño físico, un d20 por tier. No apaga la Forma de lobo.

## Caso 4. Regeneration (Druida, Warden of Renewal) — el botón dice «aliado»

- **Regla (SRD, `druid.md:96`):** «Touch a creature and spend 3 Hope. That creature clears 1d4 Hit Points.»
- **Hoy:** botón «Regenerate Ally · 3 Hope» / «Regenerar a un aliado» / «Regenerar um aliado». El coste es correcto.
- **Cómo verlo:** el mismo Druida del caso 2.
- **Cambio propuesto:** «Regenerar a una criatura» en los tres idiomas. El inglés sale del identificador de la acción, así que hay que renombrarlo o permitir etiqueta escrita (decisión 24 de la otra lista).
- **Veredicto:** Aplicar (dueño, 2026-12-16)
- **Qué hacer:** «Regenerar a una criatura» en los tres idiomas.

## Caso 5. Wings of Light (Serafín, Winged Sentinel) — «Llevar a un aliado»

- **Regla (SRD, `seraph.md:70`):** «Mark a Stress to pick up and carry another willing creature approximately your size or smaller.»
- **Hoy:** botón «Carry Ally · 1 Stress» / «Llevar a un aliado» / «Carregar um aliado».
- **Cómo verlo:** `[Prueba] Seraph / Druid`, carta de subclase.
- **Cambio propuesto:** «Llevar a una criatura» en los tres idiomas. Misma nota del inglés que el caso 4.
- **Veredicto:** Aplicar (dueño, 2026-12-16)
- **Qué hacer:** «Llevar a una criatura» en los tres idiomas.

## Caso 6. Wild Surge (Sage) — dos controles con el mismo nombre

- **Regla (SRD, `sage.md`):** la carta llama al dado «the Wild Surge Die».
- **Hoy:** el contador (el dado) y la casilla del uso se llaman los dos «Wild Surge» / «Oleada salvaje».
- **Cómo verlo:** `[Prueba] Druid`, carta Wild Surge en el Loadout: dos filas con el mismo nombre.
- **Cambio propuesto:** el contador pasa a «Dado de Oleada salvaje» / «Dado de Onda selvagem» / «Wild Surge Die».
- **Relación:** las decisiones 5 y 13 de la otra lista pueden rehacer esta carta. Si eliges rehacerla, este caso se resuelve ahí.
- **Veredicto:** Aplicar (dueño, 2026-12-16)
- **Qué hacer:** Renombrar el contador a «Dado de Oleada salvaje»; el nombre se conserva si la carta se rehace.

## Caso 7. Stunning Sunlight (Splendor) — los daños se llaman «Three/Four Target»

- **Regla (SRD, `splendor.md`):** «Targets who succeed take 3d20+3 magic damage. Targets who fail take 4d20+5 magic damage and are temporarily Stunned.»
- **Hoy:** en inglés, «Three Target Damage Roll» y «Four Target Damage Roll». Los dados son correctos; el nombre habla de objetivos que la regla no menciona. En español y portugués puse «(tres dados)» y «(cuatro dados)», que tampoco dice a quién aplica cada una.
- **Cómo verlo:** `[Prueba] Seraph`, carta Stunning Sunlight, en EN y en ES.
- **Cambio propuesto:** nombrarlas por el resultado de la reacción: «Daño: reacción con éxito (3d20+3)» y «Daño: reacción fallida (4d20+5)», en los tres idiomas.
- **Duda para ti:** ¿te sirve ese texto o prefieres otro?
- **Veredicto:** Aplicar (dueño, 2026-12-16)
- **Qué hacer:** Nombrar por resultado: «Daño: reacción con éxito (3d20+3)» y «Daño: reacción fallida (4d20+5)». Al aplicarlo, las comprobaciones de traducción rechazaron ese texto por dos reglas ya vigentes: una etiqueta no escribe dados que la etiqueta en inglés no tiene, y «Damage Roll» se escribe «Tirada de daño» / «Rolagem de dano». Queda «Tirada de daño (reacción con éxito)» y «Tirada de daño (reacción fallida)»; en inglés, «Reaction Success Damage Roll» y «Reaction Failure Damage Roll», que salen del identificador hasta que se responda la decisión 24.

## Caso 8. Filtro de Dominio de la Bóveda — sale en inglés

- **Hoy:** el filtro muestra «MIDNIGHT», «SAGE»… en cualquier idioma. La traducción existe y se usa en el selector de cartas extra.
- **Evidencia:** `components/character-cards/panel.tsx:361`, `label: domain as string`.
- **Cómo verlo:** cualquier personaje de prueba, pestaña Bóveda, interfaz en ES o PT, abre el filtro de Dominio.
- **Cambio propuesto:** mostrar el nombre del Dominio en el idioma de la interfaz; el valor guardado sigue en inglés.
- **Veredicto:** Aplicar (dueño, 2026-12-16)
- **Qué hacer:** Nombre del Dominio en el idioma de la interfaz; el valor guardado sigue en inglés.

## Caso 9. Texto de reglas en la hoja — signos crudos

- **Hoy:** la hoja imprime el texto tal cual: «- *Fuego:*», «> **Tip:**». El creador de personajes sí lo muestra con formato.
- **Evidencia:** `components/character-cards/sheet-card.tsx:360` pinta el texto sin procesar.
- **Cómo verlo:** `[Prueba] Druid`, carta Elemental Incarnation en la hoja; compárala con la misma carta en el creador. Guardián: el «Tip» de Unstoppable.
- **Cambio propuesto:** usar en la hoja el mismo componente de formato que el creador: listas con viñeta, nombres de opción en cursiva, notas como nota.
- **Riesgo:** cambia el espaciado de todas las cartas; se revisa en escritorio y teléfono antes de cerrar.
- **Veredicto:** Aplicar (dueño, 2026-12-16)
- **Qué hacer:** Mismo formato que el creador; revisar escritorio y teléfono y enseñarlo antes de cerrar.

---

Los dos casos siguientes salen de las notas que dejó la etapa 11 de traducción. Las verifiqué el 16 de diciembre leyendo el código y el SRD; tampoco los reproduje en la app. Las otras tres notas de esa etapa quedaron cerradas en `findings.md` (los topes de 3 y el Estrés base de 3 vienen de la hoja oficial del Compañero).

## Caso 10. Compañero del Ranger — sus tiradas no suman tus bonificaciones

- **Regla (SRD, `ranger.md:138-146`):** «Make a Spellcast Roll to connect with your companion and command them to take action.» Al atacar, el compañero recibe los beneficios que solo te aplicarían a ti.
- **Hoy:** «Ordenar» y «Atacar» suman tu rasgo de Lanzamiento y, si gastas Esperanza, la Experiencia. Nada más. Una tirada de Lanzamiento de un hechizo suma además las bonificaciones «a toda tirada» (Gifted del Semidiós, +1) y «a tiradas de Lanzamiento».
- **Evidencia:** `lib/ranger-companion.ts:639-646` frente a `lib/card-runtime/action-steps.ts:228-275`.
- **Cómo verlo:** hace falta un Ranger Beastbound con compañero y una bonificación de ese tipo. No hay personaje de prueba; lo preparo yo si apruebas revisar el caso.
- **Cambio propuesto:** las dos tiradas suman lo mismo que cualquier otra tirada de Lanzamiento de la hoja, y lo nombran debajo.
- **Veredicto:** Aplicar (dueño, 2026-12-16)
- **Qué hacer:** Las dos tiradas suman lo que suma cualquier tirada de Lanzamiento y lo nombran.

## Caso 11. Opciones del compañero al subir de nivel — texto

- **Hoy (portugués):** «à sua escolha» después de «companheiro» se lee como elección del compañero; «confortá-lo» supone un lector hombre. **En español y portugués:** «Punto de vida» / «Ponto de vida» en minúscula; las cartas y el glosario escriben «Punto de Vida» / «Ponto de Vida».
- **Evidencia:** `components/player-character-builder/level-up-copy.ts:354-419`.
- **Cómo verlo:** creador de personajes, Ranger Beastbound, subir de nivel, opciones del compañero, en PT.
- **Cambio propuesto:** «que você escolher», «para confortar você», y «Punto de Vida» / «Ponto de Vida». No toca ninguna mecánica.
- **Veredicto:** Aplicar (dueño, 2026-12-16)
- **Qué hacer:** «que você escolher», «para confortar você», «Punto de Vida» / «Ponto de Vida».

# Decisiones de la etapa 1 — auditoría de descansos

Documento temporal. Recoge lo que la auditoría encontró y lo que necesita tu decisión. Nada de lo marcado como "pendiente" se cambió en las cartas.

## Resultado de la auditoría

Se compararon los 365 rasgos de cartas: el texto oficial en inglés contra lo que cada carta declara (usos que se renuevan, efectos que terminan, ventanas de cambio). 125 rasgos nombran en total 134 veces un descanso, una sesión o una escena.

| Resultado | Cantidad |
|---|---|
| El texto lo nombra y la carta lo declara | 115 |
| El texto lo nombra y nada lo declara | 19 |
| La carta declara algo que el texto no nombra | 3 |
| Correcciones aplicadas | 3 (Copycat, Safe Haven y Midnight-Touched) |

Los 19 casos sin declaración quedaron revisados uno por uno en `resources/cards/rest-window-exceptions.json`, cada uno con su motivo:

| Motivo | Casos |
|---|---|
| Duración narrativa: el efecto dura "hasta tu próximo descanso" pero la hoja no guarda nada de él (un portal, un espíritu invocado, una conexión mental) | 11 |
| El texto sube el límite de otro rasgo, y ese otro rasgo sí declara la ventana (Virtuoso, Devout, Reliable Backup) | 3 |
| El texto nombra descansos solo como ejemplo de límites ajenos (Invigoration) | 2 |
| El uso vive en el registro del Compañero (Loyal Friend) | 1 |
| El efecto está en el código de sesión (Luckbringer del Halfling) | 1 |
| Solo recordatorio: regla que la hoja no rastrea (Camaraderie) | 1 |

## 1. Midnight-Touched — decidido: opción A, aplicada

**Texto oficial:** "Once per rest, when you have 0 Hope and the GM would gain a Fear, you can gain a Hope instead."

**Aplicado el 2026-11-18:** la carta tiene ahora una marca de uso por descanso, editable, y un botón que gana 1 Esperanza y consume el uso. El botón solo está disponible con 0 Esperanza. La hoja no toca el Miedo del MJ. La especificación de la carta se actualizó en este cambio.

## 2. Copycat — corregido, para tu confirmación

**Texto oficial:** "It lasts until your next rest or they place the card in their vault."

**Cambio aplicado:** la nota donde escribes qué carta copiaste se borra sola al completar un descanso corto o largo. Antes se quedaba escrita aunque el efecto ya hubiera terminado. Sigue siendo editable en cualquier momento.

## 3. Tres declaraciones sin frase en el texto — se mantienen

Estas tres cartas limpian un estado al descansar aunque su texto no nombre el descanso. Las dejé como están porque son recordatorios de escena y un descanso termina la escena:

- **Unstoppable (Guardian):** el texto dice "cuando termina la escena"; también se limpia al descansar.
- **Shadow Stepper (Nightwalker):** el recordatorio de "Cloaked".
- **Wings of Light (Winged Sentinel):** el recordatorio de "volando".

Si prefieres que alguno no se limpie al descansar, dímelo.

## 4. Camaraderie — informativo

"You can initiate a Tag Team Roll one additional time per session." La hoja no rastrea las Tiradas en equipo por sesión de ningún personaje, así que quedó como recordatorio. Añadir una marca de uso por sesión para las Tiradas en equipo sería una función nueva, fuera de este cambio.

## 5. Rasgos que cambian el descanso — declarados

Once rasgos recibieron la nueva declaración y aparecerán como recordatorios en el módulo de descanso: Clank (Efficient), Elfo (Celestial Trance), Call of the Slayer (Martial Preparation), Recovery, Safe Haven, Soothing Speech, Forager, Armorer, Reanimated (Corpse) y los dos de Shapeshifter.

**Los que dan un movimiento extra lo añaden solos.** Celestial Trance (Elfo) tiene ahora un interruptor "Trance", como en Demiplane: al activarlo, el descanso muestra una tercera fila de movimiento. Safe Haven hace lo mismo con su interruptor de "descansando dentro". Al completar el descanso los dos se apagan solos. También podrás añadir una fila a mano.

**No declarado:** Eloquent (Wordsmith) da un movimiento extra a un aliado. Cambia el descanso de otro personaje, no el tuyo, así que no aparece en tu módulo.

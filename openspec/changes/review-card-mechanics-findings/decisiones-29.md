# Lista de revisión: 29 supuestos casos

Documento temporal. Se borra cuando cada caso tenga respuesta y la respuesta esté en `findings.md`.

Cómo usarlo: en cada caso marca una opción o escribe otra cosa en «Respuesta». La opción A es la recomendada. «Se queda» no cuesta nada: solo se anota.

Cada respuesta se lleva también a los specs vigentes y a `AGENTS.md` en este mismo cambio, para que ningún documento diga otra cosa. Vale igual para «se queda».

Lo que sí está comprobado en cada caso: la definición de la carta y la frase del SRD, leídas. Lo que no: nada se probó en la app. Los casos 26 a 29 los notó un verificador, no un explorador; de esos solo releí el 26 y el 27.

Nombres de cartas en inglés, como en el SRD, con el nombre en español entre paréntesis cuando ya existe.

---

## Grupo 1. Tu spec y tus reglas dicen cosas distintas

### 1. Mínimo de 1 por el rasgo de Lanzamiento (O11)
- **Cartas:** Uncanny Disguise, Invisibility, Spellcharge, Midnight Spirit, Restoration.
- **Hoy:** con rasgo 0 o negativo la carta da 1 ficha (o 1 dado en Midnight Spirit).
- **SRD:** «igual a tu rasgo de Lanzamiento», sin mínimo.
- **Choque:** el spec de Dominios lo exige; `AGENTS.md` solo aprueba el mínimo para Thorn Skin y Banish y dice no generalizar.
- [ ] A. Se queda el mínimo y agrego las cinco a la lista aprobada de `AGENTS.md`.
- [ ] B. Quitar el mínimo en las cinco.
- **Respuesta:**

### 2. Chokehold: tirada de 2d6 (O13)
- **Hoy:** la carta ofrece una tirada de daño de 2d6.
- **SRD:** quien ataque al objetivo hace 2d6 extra. Es un dado que se suma a la tirada de otro.
- **Choque:** el spec aprueba el botón; `AGENTS.md` dice que los dados que una regla añade a otra tirada se quedan como texto.
- [ ] A. Se queda y anoto la excepción en `AGENTS.md`.
- [ ] B. Quitar la tirada; queda el texto.
- **Respuesta:**

### 3. Force of Nature (Fuerza de la naturaleza): +10 al daño (O4)
- **Hoy:** el +10 es texto. El interruptor «Transformado» existe.
- **SRD:** +10 a la tirada de daño al tener éxito, mientras dure la forma.
- **Choque:** Frenzy sí suma su +10 mientras su interruptor está encendido; el spec de esta carta dice que se queda como guía.
- [ ] A. Sumarlo a los daños mientras «Transformado» esté encendido, como Frenzy.
- [ ] B. Se queda como texto.
- **Respuesta:**

### 4. Body Basher (Quebrantacuerpos): Fuerza al daño (O7)
- **Hoy:** nada suma la Fuerza. La definición dice que «los controles compartidos lo manejan», y ninguno lo hace.
- **SRD:** con un arma de alcance Cuerpo a cuerpo, bonificación al daño igual a tu Fuerza.
- **Choque:** el spec la lista como manual; `AGENTS.md` dice que una bonificación fija que solo depende de tu estado se suma (Combat Training, Paired).
- [ ] A. Sumarla a las armas Cuerpo a cuerpo. Requiere que una carta pueda declarar un alcance de arma, como ya hace el equipo.
- [ ] B. Se queda como texto y corrijo la razón escrita en la definición.
- **Respuesta:**

---

## Grupo 2. Un coste o un movimiento sin control

### 5. Wild Surge (Oleada salvaje): Estrés al terminar (O2)
- **Hoy:** nada cobra el Estrés adicional cuando la forma termina; un descanso limpia el dado en silencio.
- **SRD:** cuando el dado pasaría de 6 o descansas, la forma termina y marcas 1 Estrés adicional.
- [ ] A. Botón «Terminar» que marca 1 Estrés y limpia el dado. Si eliges 13-A, queda dentro de ese cambio.
- [ ] B. Se queda: el jugador marca el Estrés en el bloque de Estado.
- **Respuesta:**

### 6. Feed del Vampiro: Estrés por alimentarse (O24)
- **Hoy:** la carta no tiene botón; las fichas se mueven con −/+.
- **Texto:** «puedes marcar 1 Estrés para alimentarte».
- [ ] A. Botón «Alimentarse · 1 Estrés». Las fichas siguen en −/+.
- [ ] B. Se queda sin botón.
- **Respuesta:**

### 7. Signature Move: limpiar 1 Estrés (O27)
- **Hoy:** solo la casilla del uso.
- **SRD:** «Con un éxito, limpia 1 Estrés».
- **Referencia:** Swift Step y Gore and Glory sí tienen ese botón.
- [ ] A. Agregar «Limpiar 1 Estrés».
- [ ] B. Se queda.
- **Respuesta:**

### 8. Rune Ward: Esperanza del portador (O28)
- **Hoy:** no hay botón para gastar 1 Esperanza.
- **SRD:** quien lleva la protección puede gastar 1 Esperanza. Puede ser un aliado.
- [ ] A. Se queda sin botón: el portador puede no ser tú. (Recomendada.)
- [ ] B. Agregar «Gastar 1 Esperanza» para cuando la llevas tú.
- **Respuesta:**

### 9. Unbreakable (Irrompible): ir a la Bóveda (O6)
- **Hoy:** tira 1d6 y la carta se queda en el Loadout; el jugador la mueve.
- **SRD:** «Luego coloca esta carta en tu Bóveda». No depende de la tirada.
- [ ] A. Al confirmar la acción, la carta pasa a la Bóveda.
- [ ] B. Se queda a mano.
- **Respuesta:**

### 10. Conjure Swarm y Force of Nature: el interruptor no cobra el Estrés (O3)
- **Hoy:** el interruptor se enciende gratis y «Marcar 1 Estrés» es un botón aparte. El spec lo pide así.
- **SRD:** «Marca 1 Estrés para…».
- **Referencia:** Shield Aura y Hold The Line cobran desde el interruptor.
- [ ] A. El interruptor cobra el Estrés al encender.
- [ ] B. Se quedan separados.
- **Respuesta:**

---

## Grupo 3. Cómo está modelado un control

### 11. Champion's Edge (O8)
- **Hoy:** un botón, 1 Esperanza, una opción. Puedes pulsarlo varias veces; nada impide repetir opción ni pasar de 3.
- **SRD:** hasta 3 Esperanzas, una opción distinta por cada una.
- [ ] A. Un módulo donde eliges hasta 3 opciones distintas y cobra esa cantidad.
- [ ] B. Se queda: una pulsación por opción.
- **Respuesta:**

### 12. Never Upstaged: tope y gasto (O9, O10)
- **Hoy:** tope de 25 fichas, anotado como temporal. Puedes gastar parte de las fichas.
- **SRD:** sin tope; +5 por cada ficha y luego se retiran todas.
- [ ] A. Quitar el tope y una sola pulsación que informa +5 × fichas y las retira todas.
- [ ] B. Quitar solo el tope; el gasto parcial se queda.
- [ ] C. Se queda todo.
- **Respuesta:**

### 13. Wild Surge (Oleada salvaje): el dado empieza en 0 (O1)
- **Hoy:** contador de 0 a 6; tras activar hay que pulsar + una vez.
- **SRD:** el d6 se coloca con el 1 hacia arriba.
- [ ] A. Rehacerla como Unstoppable: un interruptor que marca 1 Estrés y el uso y pone el dado en 1; pasar de 6 la apaga.
- [ ] B. Se queda de 0 a 6.
- **Respuesta:**

### 14. Preservation Blast: dados sin mínimo (O12)
- **Hoy:** la cantidad de d8 es el rasgo de Lanzamiento. Con rasgo 0 la tirada falla sin decir por qué.
- [ ] A. Mínimo de 1 dado, como Midnight Spirit. Depende de lo que respondas en el caso 1.
- [ ] B. Sin mínimo, pero que el botón diga la razón.
- **Respuesta:**

### 15. Adept (Mago): número aparte (O20)
- **Hoy:** un número de 1 a 10 que el jugador ajusta hace de modificador de Experiencia.
- **SRD:** marcas 1 Estrés en vez de gastar Esperanza y duplicas el modificador de esa Experiencia.
- **Sin comprobar:** cómo se combina con el botón de Experiencia, que cobra 1 Esperanza.
- [ ] A. Primero lo reviso en la app y te traigo lo que pasa; luego decides.
- [ ] B. Se queda.
- **Respuesta:**

### 16. Rally (Bardo): el uso y el dado van juntos (O23)
- **Hoy:** tirar el dado marca el uso de la sesión; si marcas el uso al dar los dados, ya no puedes tirar el tuyo.
- **SRD:** una vez por sesión das los dados; cada quien gasta el suyo después.
- [ ] A. Separar: la casilla del uso por un lado, la tirada del dado por otro.
- [ ] B. Se queda.
- **Respuesta:**

### 17. Splintering Strike: el uso va con la Esperanza (O26)
- **Hoy:** el botón de 1 Esperanza también gasta el uso por descanso largo; después no se puede pulsar.
- **SRD:** gastas Esperanza y atacas; «una vez por descanso largo, con un éxito…». El límite es del efecto.
- [ ] A. Separar: el botón cobra la Esperanza siempre; el uso es su casilla.
- [ ] B. Se queda.
- **Respuesta:**

### 18. Sensory Projection: cuándo se gasta el uso (O29)
- **Hoy:** el uso se marca al iniciar la proyección.
- **SRD:** el «una vez por descanso» va con hacer la tirada.
- **Sin releer:** este no lo comprobé yo.
- [ ] A. Se queda: la diferencia solo importa si la tirada falla. (Recomendada.)
- [ ] B. Pasar el uso a una casilla manual.
- **Respuesta:**

### 19. Transcendence (Hechicero): dos rasgos (O18)
- **Hoy:** no deja repetir un beneficio idéntico, pero sí elegir «+1 a Agilidad» y «+1 a Fuerza», que es el mismo beneficio dos veces. La comprobación nombra a la carta por su ID, que tus reglas no permiten; el código dice que fue decisión tuya del 13 de diciembre.
- **SRD:** «elige dos de los siguientes beneficios».
- [ ] A. Dos rasgos distintos cuentan como dos beneficios (se queda) y la regla de no repetir pasa a ser una declaración.
- [ ] B. El +1 a un rasgo solo se puede tomar una vez.
- **Respuesta:**

### 20. Martial Preparation (Guerrero): capacidad (O19)
- **Hoy:** el dado que da cuenta contra la capacidad de Dados de Slayer; con la reserva llena no cabe.
- **SRD:** no lo dice.
- [ ] A. Se queda: cuenta contra la capacidad.
- [ ] B. Ese dado tiene su propio lugar.
- **Respuesta:**

### 21. Cloaked del Nightwalker (O21)
- **Hoy:** Shadow Stepper y Vanishing Act tienen su propio «Cloaked», aparte del de la clase: hasta tres. Los dos se limpian al descansar, y el SRD no menciona el descanso en Shadow Stepper.
- [ ] A. Las cartas encienden el «Cloaked» de la clase; un solo estado.
- [ ] B. Se quedan separados.
- **Respuesta:**

### 22. Wings of Light (Serafín): volar se apaga al descansar (O22)
- **Hoy:** el interruptor «Volando» se limpia con un descanso.
- **SRD:** «Puedes volar», sin final.
- [ ] A. Se queda: es orden y no bloquea nada.
- [ ] B. Quitar la limpieza.
- **Respuesta:**

### 23. Ground Pound (Golpe sísmico): tipo de daño (O5)
- **Hoy:** físico, así que suma el Nivel de Combat Training.
- **SRD:** «4d10+8 de daño», sin tipo.
- [ ] A. Lo contrasto con Demiplane y te traigo lo que diga.
- [ ] B. Sin tipo.
- [ ] C. Se queda físico.
- **Respuesta:**

---

## Grupo 4. Nombres y cosas que nadie ve

### 24. Etiquetas en inglés hechas del ID (O16)
- **Hoy:** el inglés sale del identificador: «Champions Edge», «Use Clarity Of Nature», «Hp». Español y portugués están escritos a mano.
- [ ] A. Permitir escribir la etiqueta en inglés donde haga falta.
- [ ] B. Se queda.
- **Respuesta:**

### 25. Nombre del uso en cartas «Tocado por…» y Enrapture (O17)
- **Hoy:** el uso se llama por lo que hace («Recall gratis», «Esperanza en vez de Miedo»), no por la carta.
- [ ] A. Se queda: esas cartas tienen dos beneficios y así se distinguen.
- [ ] B. Renombrar con el nombre de la carta.
- **Respuesta:**

### 26. Perfiles de ataque sin texto (O14)
- **Cartas:** Telekinetic Throw, Spirit, Power Push, Ice Spike, Fangs, Elemental Breath, Long Tongue.
- **Hoy:** tienen nombre solo en inglés, y ninguna pantalla muestra un perfil.
- [ ] A. Quitar los perfiles: nadie los usa.
- [ ] B. Dejarlos y darles texto traducible para cuando se muestren.
- **Respuesta:**

### 27. Spirit Weapon: lo que afirma su perfil (O15)
- **Hoy:** el perfil dice rasgo de Lanzamiento y daño mágico.
- **SRD:** solo dice que el arma vuela a atacar a alcance Cerca y vuelve.
- [ ] A. Se resuelve con el caso 26: si se quitan los perfiles, desaparece.
- [ ] B. Dejarlo y decidir tú rasgo y tipo de daño.
- **Respuesta:**

### 28. Mass Disguise: cuenta regresiva (O25)
- **Hoy:** la cuenta regresiva (8) es texto. La avanza el GM.
- [ ] A. Se queda como texto.
- [ ] B. Agregar un contador de recordatorio.
- **Respuesta:**

### 29. Las Transformaciones contra el SRD 2.0
- No es pregunta: esa familia la revisamos tú y yo contra el PDF, fuera de esta lista. Queda anotado así en `findings.md`.
- Lo único abierto de esa familia es Howling Rampage, que está en los 9 casos.

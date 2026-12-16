# Daggerheart Card Catalog

Catálogo estructurado de tarjetas consumido por la aplicación. El Markdown del
SRD en `content/daggerheart-srd/v1.0/` es la fuente canónica; la aplicación usa
los JSON generados de este directorio y no analiza Markdown durante el runtime.

## Cobertura

El catálogo contiene 285 definiciones:

| Familia | Cantidad | Activación |
| --- | ---: | --- |
| Ancestry | 18 | `always` |
| Community | 9 | `always` |
| Class | 9 | `always` |
| Subclass | 54 | `always` |
| Domain | 189 | `loadout` |
| Transformation | 6 | `always` |

Las Domain Cards se dividen en 89 `ability`, 87 `spell` y 13 `grimoire`.
Cada uno de los nueve dominios contiene 21 tarjetas.

Mixed Ancestry no es una definición adicional: más adelante se compondrá con
la feature `top` de una Ancestry y la feature `bottom` de otra.

## Organización

```text
resources/cards/
  definitions/      # tarjetas y catálogo auxiliar de 24 Beastforms
  content/en/       # nombres, texto oficial y contenido visible de Beastforms
  content/es/       # el mismo texto en español
  content/pt-br/    # el mismo texto en portugués de Brasil
  README.md
```

Las definiciones y el contenido se relacionan por el ID de la tarjeta y los IDs
de sus features. Las versiones en otro idioma viven bajo `content/` y llevan
solo texto: nunca duplican ni traducen las mecánicas.

El catálogo usa el schema v2. Cada feature separa las primitivas declarativas en
`mechanics` y las agrupa en `actions` cuando deben ejecutarse de forma atómica.
Solo las Domain Cards pueden declarar movimientos o intercambios entre Loadout y
Vault.

Ejemplos de IDs estables:

- `domain.arcana.rune-ward`
- `ancestry.clank`
- `class.seraph`
- `subclass.seraph.divine-wielder.foundation`

## Generación y verificación

```bash
pnpm cards:generate
pnpm cards:check
```

`cards:generate` extrae contenido y metadatos del SRD y aplica una tabla curada
de mecánicas. No intenta inferir mecánicas a partir del texto. `cards:check`
compara el resultado esperado con los archivos versionados sin modificarlos.

Cada feature declara `mechanicalCoverage`:

- `structured`: la regla relevante está representada por el contrato actual.
- `partial`: hay controles o estado estructurado, pero la resolución contextual
  continúa siendo responsabilidad del jugador.
- `manual`: la regla se conserva como texto y no debe presentarse como
  automatizada.

### Frontera de automatización

La hoja automatiza únicamente estado determinista que pertenece al personaje y
para el que posee contexto autoritativo. Modificadores activos de traits,
Evasion, thresholds, resistance, capacidades y perfiles de ataque sí se
proyectan automáticamente.

Las tiradas no son eventos autoritativos por sí solas: pueden ser accidentales.
Un resultado con Hope o Fear nunca concede recursos, activa features ni cambia
estado automáticamente. El jugador o GM debe confirmar la acción aplicable.

Los controles confirmados pueden ejecutar operaciones propias como `Spend
Hope`, `Gain Hope`, `Mark Stress`, `Clear Stress`, Hit Points y Armor Slots. Son
reglas globales y atómicas: no se gasta Hope inexistente, no se marca Stress,
HP o Armor Slots por encima de su capacidad, y ningún paso secundario se aplica
si el costo falla.

Movimiento, posición, ficción, preguntas al GM, aliados, adversarios,
condiciones y daño externo permanecen bajo gestión del jugador. Un dado extra
situacional tampoco justifica por sí solo una integración especial con el dice
roller. Ante la duda, la feature se conserva como `partial` o `manual` y se
consulta antes de automatizarla.

La Character Sheet no posee un modelo de adversario ni pretende funcionar como
mesa multijugador en línea. Nunca guarda un adversario objetivo ni modifica sus
Hit Points, Stress, Difficulty, condiciones, posición, ataques o daño recibido.
El jugador puede declarar “ataqué al Goblin e hice X daño”; el GM decide y
registra fuera de esta hoja qué consecuencia ocurre. Esta separación conserva
la autoridad narrativa del GM, incluso cuando decide ajustar o concluir un
encuentro por razones dramáticas. Por ello el contrato de tarjetas no admite un
target ejecutable `adversary`: conserva la regla oficial y aplica, como máximo,
el costo o estado confirmado que pertenece al jugador.

En Beastform se proyecta automáticamente el perfil base y los modificadores
deterministas. Las ventajas y features seleccionadas se persisten por ID y se
muestran con su regla completa para que el jugador gestione cuándo aplican. Por
ejemplo, Mythic Hybrid refleja `Strength +3`, `Evasion +2` y `Strength Melee
d12+10 physical`; Bird's-Eye View, Vicious Maul, Venomous Strike y Fleet siguen
siendo reglas contextuales seleccionadas por el jugador.

## Idiomas

`getCard`, `getCards` y `getCardContent` aceptan `en`, `es` o `pt-br` y
devuelven la carta en ese idioma cuando está traducida; si no, la carta completa
en inglés. `contentLanguage` dice qué idioma se sirvió. Lo mismo hace
`getBeastformContent` por forma. Una carta nunca se sirve a medias; la única
excepción es `guide`, que puede faltar en una carta traducida y entonces se
sirve la guía en inglés. IDs, enums, traits, stats y demás claves mecánicas
siempre permanecen en inglés.

Todo el contenido está traducido a los tres idiomas:

| Familia | Documento | Cartas | Guías | `en` | `es` | `pt-br` |
| --- | --- | ---: | ---: | --- | --- | --- |
| Ancestry | `ancestries.json` | 18 | 0 | completo | completo | completo |
| Community | `communities.json` | 9 | 0 | completo | completo | completo |
| Class | `classes.json` | 9 | 9 | completo | completo | completo |
| Subclass | `subclasses.json` | 54 | 0 | completo | completo | completo |
| Domain | `domain-<dominio>.json`, nueve documentos | 189 | 0 | completo | completo | completo |
| Transformation | `transformations.json` | 6 | 6 | completo | completo | completo |
| Beastform | `beastforms.json` | 24 | 0 | completo | completo | completo |

Los chequeos fallan si una familia o una guía deja de estar declarada completa
en `es` o en `pt-br`: una carta nueva se traduce en el mismo cambio que la
añade.

- `content/en/`: lo escribe `pnpm cards:generate`. No se edita a mano.
- `content/es/` y `content/pt-br/`: un documento por familia, igual que `en/`,
  escritos por el programa de traducción. Contienen solo texto, unido por ID de
  carta y de rasgo; el generador nunca los toca. Una carta que falta se sirve
  en inglés.
- `content/translation-status.json`: las familias declaradas completas por
  idioma (cartas y guías aparte) y las diferencias de paridad aceptadas, cada
  una con su razón.
- `content/translation-sources.json`: sello del texto inglés del que salió cada
  traducción. `pnpm cards:i18n:stamp` lo reescribe después de traducir o de
  revisar una traducción contra un texto inglés que cambió.

Las etiquetas de los controles de una carta (acciones, estados, opciones,
entradas, alternativas y resultados externos) son texto con clave por
identificador dentro de cada rasgo: `action.<id>`, `state.<id>`,
`option.<estado>.<valor>`, `input.<acción>.<entrada>`,
`alternative.<acción>.<alternativa>` y `effect.<efecto>`. Las inglesas no se
escriben en `content/en/`: se derivan de las definiciones al cargar el catálogo
(`lib/card-labels.ts`). Una versión traducida lleva `labels` en cada rasgo, con
exactamente esas claves. El paquete de contexto de cada lote lleva las inglesas
(`pnpm cards:i18n:pack`); `CARDS_I18N_LABELS=<archivo> pnpm cards:i18n:labels`
las escribe todas en un archivo. Los componentes leen toda etiqueta con
`cardLabeler` (`lib/card-labeler.ts`), que también da los términos compartidos
del glosario en el idioma en que se sirve la carta; ningún componente convierte
un identificador en palabras. `getCard` agrega `englishName` cuando la carta se
sirve en otro idioma, y `CardEnglishName` lo muestra bajo el nombre traducido.

Un documento traducido se valida al cargar el catálogo
(`lib/card-content-localization.ts`): idioma de su carpeta, IDs conocidos,
ninguna carta sin un rasgo, una descripción o un detalle que la inglesa tenga,
ningún texto vacío y ningún campo que no sea texto del documento inglés. Los
chequeos de `lib/card-translation-checks.test.ts` corren con `pnpm test`:
cobertura de todas las familias y sus guías, fuente obsoleta, paridad de
números, dados y marcadores, el registro de traducciones prohibidas y las
traducciones obligatorias (`required-renderings.json`: si el inglés nombra un
término del glosario, la traducción lleva su forma fijada).

`CARDS_I18N_BATCH=<familia>[:<id de carta>,…] CARDS_I18N_PACK=<archivo> pnpm
cards:i18n:pack` escribe el paquete de contexto de un lote
(`lib/card-translation-pack.ts`): las filas del glosario que el lote usa, las
frases ya traducidas en otras cartas, los nombres ya publicados en otros
recursos y el texto inglés con sus etiquetas. `CARDS_I18N_GUIDES=without|only`
deja fuera las guías o las empaca solas. El proceso completo, y lo que
cada etapa enseñó, está en el skill `daggerheart-localization`
(`references/translation-pipeline.md`, `references/lessons.md`).

## Runtime disponible

`lib/card-runtime.ts` implementa el recorrido vertical de las nueve tarjetas
`Touched`, las 24 features oficiales de Classes, las 36 features de Ancestry,
las nueve features de Community, las 27 Foundation features y las 24 categorías
de Beastform:

- instancias `always` para Ancestry, Community, Class y Subclass;
- ubicaciones `loadout | vault` exclusivamente para Domain Cards;
- máximo normal de cinco Domain Cards en Loadout;
- condición de cuatro tarjetas Codex;
- Stress y bono de Proficiency sobre una Spellcast Roll sin resolver;
- intercambio gratuito con una Domain Card del Vault;
- un uso por `rest`, recuperado con Short Rest o Long Rest;
- modificadores pasivos derivados desde tarjetas activas o desde efectos
  explícitamente declarados por propiedad en tarjetas `vaultPermanent`;
- conteos derivados de propiedad por dominio a través de Loadout y Vault, sin
  persistir totales duplicados;
- condiciones automáticas para Armor equipada o ausente y para recursos en su
  capacidad resuelta;
- bonos de Proficiency con procedencia limitados a Damage Rolls cuya expresión
  canónica usa Proficiency, sin alterar tiradas fijas, Feature Rolls ni la
  Proficiency global;
- aplicación conjunta con estadísticas base y Equipment sin persistir copias;
- toggles puros para condiciones declaradas, como `Natural Environment`.
- triggers tipados para tiradas, ataques, daño y cambios de recursos, que
  describen cuándo aplica la regla y nunca bloquean la acción: invocar la
  acción es la confirmación del jugador;
- cambios a una tirada (bono, repetición, dado añadido, intercambio de Dados
  de Dualidad) que se aplican a una tirada enlazada hecha en la app o, si no
  hay ninguna, se informan para que el jugador los aplique a mano;
- alternativas atómicas;
- operaciones sobre Hope, Stress, Hit Points y Armor Slots;
- mutaciones tipadas para resultados que pertenecen a una tirada o a un
  objetivo externo.
- estados declarados para tokens, counters, resultados almacenados, dice pools,
  step dice, toggles, modos, valores seleccionados y usos;
- operaciones validadas `set`, `clear`, `increment`, `decrement`, `spend`,
  `advance`, `store` y `roll` sobre estado mutable declarado;
- eventos de Session, escena, Rest, Short Rest y Long Rest con generación,
  reinicio y limpieza automática de estado;
- solicitudes y resultados de tirada tipados, transformaciones inmutables con
  procedencia e instrucciones externas parciales.
- selección canónica de Beastform por tier, incluidas composiciones Evolved e
  Hybrid, entrada normal o mediante Evolution y salida explícita/automática;
- proyección inmutable de trait, Evasion, thresholds, ataque con Proficiency,
  ventajas, features y procedencia de la forma activa;
- costos y usos por descanso de las features de Beastform que pertenecen al
  jugador, conservando dados situacionales y consecuencias externas en su texto;
- bloqueo runtime de ataques con armas y acciones de conjuros de Domain Cards
  durante Beastform, sin desequipar ni modificar Equipment;
- transformaciones Foundation de resultados, Slayer Dice con conversión al
  final de sesión y ataques alternos como Spirit Weapon.
- perfiles de ataque derivados para Elemental Breath y Long Tongue, y extensión
  de Melee a Very Close por Giant Reach sin reescribir Equipment;
- proyección de Shell, Endurance, High Stamina y Nimble, costos explícitos de
  Ancestry, modos/usos corregibles y Luckbringer ligado al inicio confirmado de
  sesión;
- usos de Dedicated y Nomadic Pack, y tokens editables de Know the Tide
  limitados por Level y limpiados al final de sesión, sin reaccionar
  automáticamente a tiradas con Fear;
- Tier de personaje derivado siempre desde Level (`1 → Tier 1`, `2–4 → Tier 2`,
  `5–7 → Tier 3`, `8–10 → Tier 4`) y visible junto al Level en la hoja, sin
  persistir un valor duplicado;

`lib/ranger-companion.ts` añade el agregado auxiliar del Ranger Companion:
definiciones canónicas de Training, validación y resolución puras, acciones
confirmadas con solicitudes de tirada tipadas y recuperación ligada al Long
Rest, sin modelo de aliados ni adversarios.

El runtime permanece puro. `lib/player-character-record.ts` lo proyecta sobre
la hoja y `components/player-character-container.tsx` concentra las mutaciones y
la persistencia local, sin duplicar reglas mecánicas en los componentes.

## Persistencia del personaje

`PlayerCharacterRecord` schema v4 es el JSON canónico compartido por Builder y
Character Sheet. Su `id` es UUIDv7 y `createdBy` es `null` o un UUID de usuario
reservado para la futura persistencia autenticada. En almacenamiento local,
`createdBy` es metadato no editable y no constituye autorización. El registro
guarda identidad y texto del jugador, elecciones iniciales
anulables, un ledger de elecciones actuales para cada nivel alcanzado,
referencias a instancias canónicas y estado mutable del jugador. No guarda
Tier, estadísticas finales, Domains de clase, fuentes Spellcast, modificadores
derivados, checks, contadores de completitud, texto oficial ni estado de UI.

El ledger contiene exactamente una entrada ascendente por nivel del 2 al nivel
actual. Las elecciones pueden completarse en cualquier orden y una corrección
anterior no borra elecciones posteriores: la evaluación derivada las conserva y
las marca como `complete`, `pending` o `invalid` usando el nivel de adquisición.
La Character Sheet proyecta todos los valores que sí tengan contexto
autoritativo y representa los demás como no disponibles, sin confundirlos con
el valor numérico cero ni bloquear el acceso a la ficha completa.

La implementación local usa la clave dedicada `dagacorazon.characters`. La
migración atómica de schema v3 a v4 conserva una sola copia recuperable del
valor original en `dagacorazon.characters.v3-backup`; si cualquier registro
falla, no reescribe ninguno. Un
registro malformado, con referencias desconocidas o con schema v1/v2/futuro
produce un estado de recuperación tipado; el valor crudo se conserva y no se
reemplaza por el personaje de referencia ni se sobrescribe automáticamente.

Cada Equipment oficial posee un ID estable
`equipment.<grupo-del-recurso>.<slug-del-nombre-inglés>`, idéntico en inglés,
español y portugués brasileño. Las mecánicas siempre se resuelven desde el SRD
inglés y solo el contenido visible se localiza por ese ID. El Builder usa
`/personaje/[characterId]/crear` y la Hoja
`/personaje/[characterId]`; ambas rutas resuelven exactamente el mismo registro
y permanecen accesibles aun con elecciones pendientes o inválidas.

Inventory general, Gold, carga y almacenamiento de retrato siguen diferidos.
Los objetos iniciales no estructurados del SRD permanecen como guía visible
hasta que esas capacidades tengan un modelo canónico propio.

## Estado de implementación

### Incrementos completados

- `DONE(cards-mechanics-contract)`: schema v2 y primitivas necesarias para
  `Codex-Touched`. Las nuevas primitivas se añadirán únicamente al encontrar una
  regla oficial que las requiera.
- `DONE(cards-mechanics-curation-touched)`: las nueve tarjetas `Touched` tienen
  pasivos, acciones, reacciones y alternativas. La sustitución de
  `Splendor-Touched` es una marca de uso que el jugador aplica a mano, y
  `Sage-Touched` prepara desde la carta una tirada de dualidad con el doble
  del rasgo elegido.
  Grace permanece `partial` porque la hoja no posee el estado del objetivo
  externo; las demás `Touched` son `structured`.
- `DONE(cards-loadout)`: Recall Cost normal, límite efectivo de cinco,
  intercambios gratuitos al iniciar descansos, adquisición gratuita al subir de
  nivel, la excepción no-vaultable/no-count de `Notorious` y las disposiciones
  `vaultPermanent` de `Vitality` y `Master of The Craft` están centralizados en
  el runtime.
- `DONE(cards-lifecycle-rest-boundaries)`: inicio de descanso, final de Short
  Rest y final de Long Rest son operaciones distintas y recuperan los usos que
  les corresponden.
- `DONE(cards-persistence)`: el registro canónico v3
  persiste propiedad, ubicaciones, usos, toggles y todos los estados mutables
  actuales por `definitionId`, además del Ranger Companion opcional; versiones
  anteriores quedan como entradas recuperables sin inventar progresión.
- `DONE(cards-ui-character-sheet)`: la hoja integra Loadout/Vault, Recall,
  descansos, cobertura mecánica y acciones ejecutables en una interfaz
  mobile-first con un único límite de estado.
- `DONE(cards-visual-qa-character-sheet)`: el recorrido vertical fue revisado a
  390 px y 1440 px, incluidos idioma, Equipment, acción Touched, persistencia,
  Recall y recuperación por descanso.
- `DONE(cards-advanced-state-runtime)`: el runtime ejecuta operaciones puras y
  transiciones de lifecycle para tokens, counters, modos, step dice, dice pools
  y resultados almacenados.
- `DONE(cards-advanced-state-ui)`: la hoja presenta controles accesibles para
  los estados avanzados declarados y delega todas sus mutaciones al runtime.
- `DONE(cards-feature-curation-classes)`: las 24 features de las nueve Class
  Cards fueron revisadas individualmente y clasificadas como `structured`,
  `partial` o `manual`; los efectos sobre aliados, adversarios y escenas se
  conservan como instrucciones parciales cuando la hoja no posee ese estado.
- `DONE(cards-auxiliary-beastforms)`: las 24 categorías oficiales se generan
  desde el SRD como catálogo auxiliar tipado. La hoja valida tiers, fuentes,
  selecciones Evolved/Hybrid y costos atómicos; proyecta estadísticas, ataque,
  restricciones y features, y persiste solo IDs y estado mutable.
- `DONE(cards-feature-curation-subclasses-foundation)`: las 27 features de las
  18 Foundation Subclass Cards fueron revisadas explícitamente. Costos, usos,
  modos, capacidades, triggers, transformaciones y lifecycle propios del
  personaje son ejecutables; efectos sobre aliados, adversarios, posición o GM
  permanecen como instrucciones parciales, y Path Forward, Well-Connected y
  Face Your Fear son manuales intencionales.
- `DONE(cards-beastforms-foundation-ui-qa)`: selector accesible mobile-first,
  perfiles Standard/Evolution/Evolved/Hybrid, ataque derivado, restricciones,
  recarga persistente y fallback inglés fueron verificados a 390 px y 1440 px.
- `DONE(cards-tier-and-sneak-attack-boundary)`: Tier se deriva desde Level con
  una sola función compartida por la hoja, Beastforms y expresiones mecánicas.
  Sneak Attack conserva su regla oficial, pero sus d6 situacionales son
  gestionados por el jugador usando el Tier visible.
- `DONE(cards-automation-boundary-audit-classes)`: las 24 features de Class
  fueron reconciliadas con la frontera de automatización mediante una tabla de
  auditoría explícita verificada en la generación. Rally expone un único Rally
  Die `d6`, `d8` o `d10` con uso correctable por sesión, sin elegir destino,
  transformar otra tirada ni limpiar Stress; Prayer Dice conserva solo su reserva
  editable de dados guardados, sin acciones: el jugador quita el dado que
  gasta y aplica su valor a mano; Unstoppable y Ranger's Focus
  se aplican al invocarlos, sin exigir un evento registrado y sin almacenar
  objetivo;
  Strange Patterns solo cambia su valor durante la preparación de un Long Rest.
  Los dados de aliados y las consecuencias externas permanecen como
  instrucciones no resueltas.
- `DONE(cards-auxiliary-ranger-companion)`: el personaje versionado (registro
  v3) puede poseer un Ranger
  Companion validado para Beastbound: perfil base oficial (Evasion 10, tres
  Stress), ocho opciones de Training con límites y presupuesto `max(level-1, 0)`,
  Experiences, ataque derivado con Proficiency del dueño, daño y retirada al
  marcar el último Stress, retorno con Long Rest, sincronización de downtime y
  acciones confirmadas (Command, ataque, Creature Comfort y Armored) que
  reutilizan los recursos globales del jugador. Bonded expone solamente un
  Feature Roll de un d6 por cada Stress sin marcar del Companion; no exige el
  último Hit Point registrado ni procesa Stress, curación o resultados. Solo se
  persisten campos del jugador e IDs canónicos; objetivos, posición y
  consecuencias externas quedan como guía.
- `DONE(cards-feature-curation-subclasses-specialization)`: las 24 features de
  Specialization fueron auditadas contra el SRD y la frontera de automatización.
  Los amplificadores deterministas, costos confirmados y correcciones de estado
  propio son ejecutables; dados, adversarios, aliados y contexto narrativo
  permanecen como guía explícita.
- `DONE(cards-feature-curation-subclasses-mastery)`: las 24 features de Mastery
  fueron auditadas con la misma frontera. Los límites y estadísticas amplificados,
  modos propios, Transcendence y Loyal Friend se resuelven sin almacenar identidad
  externa. Honed Expertise expone solamente su `1d6` Feature Roll y el jugador
  decide si gasta Hope; la manipulación contextual de dados continúa del lado
  del jugador.
- `DONE(cards-feature-curation-ancestries-communities)`: las 36 features de las
  18 Ancestry Cards y las nueve features de Community fueron auditadas contra
  el SRD. Se proyectan únicamente estadísticas y perfiles deterministas; costos,
  usos, modos y tokens propios requieren confirmación y permanecen corregibles.
  Tiradas, daño externo, movimiento, aliados, adversarios y decisiones del GM
  siguen como texto oficial o controles genéricos del jugador.

### Backlog recomendado

El catálogo de tarjetas contiene 353 features: 39 `structured`, 259 `partial` y
55 `manual`. El catálogo auxiliar añade 44 features de Beastform: 7
`structured` y 37 `partial`. `manual` es el valor seguro predeterminado y no implica que cada una
de esas features ya haya recibido una revisión mecánica individual.

#### Mecánica y funcionalidad de tarjetas

La base compartida `domain-card-features` separa Trait, Spellcast, Feature y
Damage Rolls, valida mecánicas alcanzables y mantiene los estados del jugador
corregibles. La curación de las 209 features continúa en incrementos separados:

1. `DONE(cards-domain-curation-foundation)`: manifiestos por dominio, runtime y
   controles compartidos para los patrones revisados.
2. `DONE(cards-feature-curation-domains-arcana-blade-bone)`: Arcana, Blade y
   Bone, incluidos sus 63 manifiestos exactos y primitivos compartidos.
3. `DONE(cards-feature-curation-domains-codex-grace-midnight)`: Codex, Grace y
   Midnight, incluido Spellcharge con Current Tokens acotados por
   `max(1, highest Spellcast trait)`, Spend Tokens transitorio y una sola acción
   `Spend Tokens & Damage Roll` que produce `Nd6` de daño adicional.
4. `DONE(cards-feature-curation-domains-sage-splendor-valor)`: Sage, Splendor y
   Valor, incluidos los 63 manifiestos exactos, `ownedDomainCount`,
   `armorUnequipped`, `resourceAtCapacity`, Proficiency acotada a Damage Rolls
   derivados de Proficiency y recordatorios correctables sin objetivos.
5. `DONE(cards-mechanics-regression-qa)`: una matriz ejecutable protege los
   manifiestos y contratos emitidos de todos los bloques curados; las pruebas
   compartidas cubren primitivas de runtime, cada estado mutable persistido y
   los controles DOM/teclado reutilizables. También se ejecutan `cards:check`,
   `test`, `lint`, TypeScript, `build` y la revisión visual del panel a 390 px y
   1440 px. La aceptación de la Character Sheet final permanece separada en
   Post-funcionalidad.

Una Domain Card ordinaria en Vault permanece inactiva. Las únicas excepciones
`vaultPermanent` actuales son `Vitality`, cuyos dos beneficios confirmados
continúan proyectándose y pueden corregirse desde Vault, y
`Master of The Craft`, que permanece visible en Vault mientras su selección y
proyección avanzada de Experiences sigue diferida. `Notorious` no es una
excepción de Vault: debe permanecer en Loadout, no cuenta contra el máximo y se
presenta en Features.

Las consecuencias narrativas, circunstanciales o sobre aliados y adversarios
sin estado conectado deben conservarse como `partial` o manuales por diseño. El
objetivo de la curación no es reducir `manual` a cero, sino clasificar cada
feature conscientemente y automatizar todo el estado verificable del personaje.

Los Damage Rolls conservan siempre su fuente canónica. Expresiones como
`Pd6+4`, `Pd8` o `Pd8+2` escalan con Proficiency; expresiones explícitas como
`2d20+8`, `3d10+10`, `5d6+9` o `4d10+8` permanecen fijas. Voice of Reason puede
tratar Proficiency como uno mayor únicamente para el primer grupo cuando el
Stress resuelto está lleno. Los toggles de Beetles, Transform, Charged, Ward,
Shield Aura, Hold The Line y Full Surge siguen siendo marcas corregibles del
jugador: no prueban éxito, no guardan objetivos y no resuelven consecuencias
narrativas.

#### Creación y progresión de personaje

La funcionalidad mecánica base de las tarjetas ya permite iniciar estos
incrementos. Character Builder y Character Sheet compartirán un único
`PlayerCharacterRecord`; los campos vacíos expresan elecciones pendientes y los
checks, contadores e invalideces se derivan sin persistir flags de completitud:

1. `DONE(player-character-canonical-state)`: el registro canónico ahora es
   un JSON parcial versionado; los prototipos fueron sustituidos por un único
   personaje de referencia; guarda las elecciones iniciales y un ledger por nivel, y
   proyecta estadísticas, pendientes e invalideces sin bloquear el acceso a la
   Character Sheet.
2. `DONE(character-creation-reference-data)`: Equipment usa IDs canónicos
   alineados entre locales; Class Items tiene dieciocho opciones estructuradas;
   las nueve Classes ofrecen presets opcionales de Traits y Equipment, y Tier
   achievements, Advancements, costos, límites y exclusiones viven en reglas
   declarativas compartidas.
3. `DONE(player-character-initial-builder)`: la creación inicial ofrece
   navegación libre y guardado inmediato para identidad, Level, Class,
   Foundation Subclass, Heritage, Community, Traits, Equipment, Experiences y
   las dos Domain Cards de nivel 1. Cada edición materializa o corrige
   referencias canónicas sin bloquear la Character Sheet.
4. `DONE(player-character-level-progression)`: la interfaz edita libremente
   cualquier nivel alcanzado del ledger 2–10, deriva requisitos y conflictos,
   aplica costos y límites del Tier, y materializa Tier Experiences,
   Advancements y Domain Cards con propiedad, colocación y reemplazo atómico en
   Loadout. Reducir nivel requiere una previsualización destructiva explícita.
5. `DONE(player-character-mixed-ancestry)`: Mixed Ancestry conserva una sola
   instancia canónica con nombre opcional y referencias a exactamente una
   feature `top` y una `bottom` de ascendencias distintas. Runtime y UI resuelven
   el contenido oficial desde sus fuentes sin duplicarlo.
6. `DONE(player-character-multiclass)`: Multiclass se edita como una mejora de
   dos puntos con Tier de origen explícito y subelecciones corregibles para
   clase secundaria, exactamente uno de sus Domains y una Foundation Card.
   Proyecta la Class Feature secundaria, el Domain y la Foundation, pero no su
   Hope Feature ni estadísticas o equipo iniciales. Las ramas primaria y
   secundaria avanzan independientemente y comparten las oportunidades finitas
   de Subclass, por lo que un personaje Multiclass no alcanza Mastery mediante
   la progresión normal.

Cada Advancement conserva el Tier de origen cuya marca consume, aunque se tome
en un nivel posterior. Por ello, las oportunidades opcionales de Proficiency de
Tier 3 y Tier 4 permanecen separadas: cada una cuesta los dos puntos del nivel,
otorga `+1` y puede utilizarse más adelante si todavía no fue marcada.

Los Spellcast traits disponibles se derivan de las Foundation Cards adquiridas.
No se persiste una selección global autoritativa: cada Spellcast Roll usa
directamente su única fuente o abre el selector contextual compartido. Una
fuente con el valor más alto único se recomienda sin impedir que el jugador
elija otra; un empate exige elección explícita. La selección vive solo durante
esa tirada, conserva la procedencia de Foundation en el resultado y se reinicia
antes de la siguiente. Una ficha sin fuente válida no inventa Instinct.

#### Hoja de Jugador integrada

Estos ajustes requieren que Creación de Personaje y la Hoja de Jugador estén
conectadas; no deben convertirse en automatización prematura de las tarjetas:

1. `TODO(player-sheet-card-interactions)`: además del reinicio a 0 que ya ocurre
   tras confirmar un gasto de tokens, reiniciar o volver a acotar otros inputs
   transitorios cuando cambios externos alteren el estado persistido de una
   tarjeta y añadir pruebas completas de clicks, teclado y flujo en navegador.

#### Post-funcionalidad

Estos incrementos se realizarán cuando tarjetas y creación de personaje estén
funcionalmente completos:

1. `TODO(player-character-sheet-final-regression-qa)`: cuando Creación de
   Personaje y la Character Sheet definitiva estén integradas, ejecutar la
   regresión completa del flujo creación → persistencia → hoja, incluidas la
   elección por tirada entre fuentes Spellcast derivadas y Multiclass, la integración de
   Traits, ataques, Equipment y tarjetas, las interacciones end-to-end y la
   revisión visual final en móvil y escritorio.
2. `TODO(cards-i18n)`: incorporar contenido oficial revisado en ES y PT-BR,
   manteniendo fallback inglés e IDs, enums y mecánicas en inglés canónico.
3. `TODO(cards-homebrew-last)`: como último incremento, añadir al Taller creación
   de tarjetas, edición de mecánicas y estados, validación de claves canónicas,
   importación/exportación versionada y vista previa del comportamiento.

Grace-Touched permanece `partial`: puede estructurar el reemplazo elegido, pero
la hoja no controla el estado de otro personaje. Los resultados
circunstanciales, curación condicional, consecuencias narrativas y efectos sobre
adversarios permanecen manuales por diseño; no son TODOs de automatización
implícita.

## Procedencia y atribución

El contenido se deriva de Daggerheart SRD 1.0 bajo la Darrington Press Community
Gaming License. Daggerheart™ pertenece a Darrington Press. Cada definición
incluye `sourceRef` con el documento y encabezado exactos del SRD local.

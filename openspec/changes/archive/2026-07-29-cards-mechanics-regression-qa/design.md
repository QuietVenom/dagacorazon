## Context

Las tarjetas ya cuentan con manifiestos curados, runtime puro, persistencia
versionada y controles reutilizables. La suite actual verifica 279 definiciones,
24 Beastforms y múltiples casos representativos, pero el trabajo se acumuló en
incrementos independientes y no existe una evidencia única de que todos los
bloques curados estén cubiertos por la combinación correcta de pruebas.

Creación de Personaje y la Character Sheet definitiva aún no existen. Por ello
la regresión mecánica debe proteger contratos que sobrevivirán a esa
integración, sin congelar la composición, navegación o diseño visual de la hoja
provisional.

## Goals / Non-Goals

**Goals:**

- Inventariar la cobertura de Class, Ancestry, Community, las tres etapas de
  Subclass, los nueve Domains, Beastforms, Ranger Companion y los contratos
  compartidos que los conectan.
- Hacer exhaustiva la cobertura de catálogo y completa por tipo de contrato la
  cobertura de runtime, persistencia y controles reutilizables.
- Detectar regresiones por cambios posteriores en curación, refactors o
  integración sin duplicar una prueba para cada tarjeta equivalente.
- Conservar evidencia reproducible de comandos y revisión visual acotada.

**Non-Goals:**

- Diseñar o completar Creación de Personaje.
- Implementar la selección autoritativa de Spellcast trait o multiclass.
- Probar el flujo final creación → persistencia → Character Sheet.
- Estabilizar la composición visual, navegación o responsive layout de la
  Character Sheet definitiva.
- Cambiar reglas, catálogo generado, schemas, runtime o UI para introducir
  mecánicas nuevas.

## Decisions

### 1. La unidad de regresión depende de la capa

La cobertura de catálogo será exhaustiva por bloque curado porque IDs,
referencias SRD, clasificación y manifiestos son datos canónicos. Runtime, en
cambio, se probará por primitivo compartido y por excepción revisada: dos
tarjetas que declaran el mismo `tokens`, `usage`, `toggle`, operación o Damage
Roll no justifican duplicar el mismo test.

Persistencia se cubrirá por cada clase de estado mutable realmente emitida por
el catálogo, usando valores no predeterminados y casos inválidos. UI se cubrirá
por cada control o flujo reutilizable mediante comportamiento observable,
accesibilidad y teclado.

Se descarta una prueba completa por tarjeta porque multiplicaría fixtures
equivalentes, haría más costosa la evolución y no aumentaría la confianza en el
contrato compartido.

### 2. La auditoría se apoya en suites existentes y cierra huecos

La implementación partirá de:

- `card-catalog-assembly`, `card-catalog-domains` y
  `card-catalog-mechanics` para catálogo;
- `card-runtime-actions`, `card-runtime-features`, `card-runtime-state`,
  `card-runtime-derived`, `card-runtime-lifecycle` y
  `ranger-companion` para runtime;
- `player-character-record` y `character-storage` para persistencia;
- `character-cards-panel.*`, `character-cards-interactions` y
  `character-cards-special-panels` para UI.

Se añadirá una matriz auditable de contratos cubiertos y solo se crearán o
ampliarán pruebas cuando la matriz demuestre un hueco. El reporte de aplicación
registrará qué cobertura ya existía, qué faltaba y dónde quedó protegida.

### 3. Las pruebas UI protegen controles, no la hoja provisional

Las regresiones DOM usarán roles, nombres accesibles, estados disabled,
mensajes recuperables, límites visibles y eventos enviados al límite público.
No usarán snapshots de markup completo, selectores dependientes de anidamiento
ni posiciones absolutas de la página.

La revisión visual a 390 px y 1440 px se limita al panel de tarjetas y sus
controles reutilizables: overflow, legibilidad, foco, touch targets y
disponibilidad de correcciones. No constituye aceptación visual de la
Character Sheet final.

### 4. El gate final combina validación automática y evidencia manual acotada

La regresión no se considera completa hasta ejecutar:

- `pnpm cards:check`;
- `pnpm test`;
- `pnpm lint`;
- `pnpm exec tsc --noEmit`;
- `pnpm build`;
- validación OpenSpec estricta;
- revisión visual del alcance acotado a 390 px y 1440 px.

Los resultados, la matriz y cualquier limitación se documentarán en
`qa-report.md` dentro del cambio para que la evidencia permanezca junto al
archivo archivado.

### 5. La aceptación final permanece identificada como trabajo posterior

Al completar esta iniciativa, `resources/cards/README.md` marcará
`cards-mechanics-regression-qa` como terminada y conservará
`TODO(player-character-sheet-final-regression-qa)` en Post-funcionalidad. La
regresión actual no podrá utilizarse para declarar completa la futura
integración de Creación de Personaje y Character Sheet.

## Risks / Trade-offs

- [Una prueba representativa puede ocultar una excepción real] → Mantener
  pruebas dirigidas para toda tarjeta cuyo contrato difiera del primitivo
  compartido y registrar la razón en la matriz.
- [Una matriz documental puede quedar obsoleta] → Derivar sus inventarios de
  los manifiestos y tipos emitidos por el catálogo siempre que sea práctico, y
  hacer que los tests fallen ante bloques o primitivas no reconocidos.
- [Las pruebas UI pueden acoplarse al markup actual] → Consultar por semántica y
  comportamiento, no por estructura o clases CSS.
- [La revisión visual provisional puede confundirse con aceptación final] →
  Titularla explícitamente como revisión de controles de tarjetas y preservar
  el TODO final separado.
- [Ejecutar gates amplios puede descubrir fallas ajenas] → Investigar y
  documentar la procedencia; no debilitar los gates ni modificar alcance
  funcional sin actualizar el cambio.

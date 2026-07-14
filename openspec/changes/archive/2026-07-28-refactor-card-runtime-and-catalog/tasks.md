## 1. Línea base y límites de compatibilidad

- [x] 1.1 Marcar `refactor-card-runtime-and-catalog` como activo en el roadmap local y registrar que `resources/cards/README.md` y `cards-mechanics-regression-qa` permanecen pausados y fuera de alcance.
- [x] 1.2 Revisar las instrucciones aplicables de desarrollo, la documentación instalada de Next.js solo si una edición alcanza código de Next.js y los specs principales que gobiernan runtime, persistencia, dados y límites de automatización.
- [x] 1.3 Capturar la línea base de `pnpm cards:check`, tests dirigidos de catálogo/runtime, `pnpm test`, `pnpm lint`, TypeScript y `pnpm build`, documentando cualquier fallo preexistente antes de editar.
- [x] 1.4 Capturar los exports públicos actuales de `lib/card-types.ts`, `lib/card-runtime.ts` y `lib/card-validation.ts`, junto con sus consumidores, para convertirlos en una barrera explícita de compatibilidad.
- [x] 1.5 Capturar checksums y diffs semánticos de todos los JSON generados, así como fixtures representativos del orden exacto de errores de validación.
- [x] 1.6 Añadir o ajustar pruebas de caracterización que fijen atomicidad, límites, procedencia de tiradas, ciclo de vida y comportamiento público antes de mover implementaciones.

## 2. Arquitectura interna de tipos

- [x] 2.1 Crear módulos internos de contratos base para identificadores, colocación, estado, mecánicas, acciones, tiradas, efectos derivados y Beastforms sin cambiar las formas persistidas.
- [x] 2.2 Mover los tipos desde las hojas del grafo hacia arriba, manteniendo `lib/card-types.ts` como fachada de reexportación con los mismos nombres públicos.
- [x] 2.3 Actualizar imports internos para depender directamente de los módulos hoja y evitar que módulos internos importen a través de la fachada pública.
- [x] 2.4 Añadir una comprobación del grafo de imports que falle ante ciclos dentro de los nuevos módulos de tipos, runtime y validación.
- [x] 2.5 Verificar con TypeScript y pruebas de contratos que no cambiaron IDs, claves de estado, discriminantes, targets, expresiones de dados ni schemas persistidos.

## 3. Modularización de validación

- [x] 3.1 Extraer contexto, construcción de issues y validadores primitivos de `lib/card-validation.ts` a módulos internos puros.
- [x] 3.2 Extraer validación de expresiones numéricas, dados y procedencia de tiradas conservando los mismos paths y mensajes.
- [x] 3.3 Extraer validación de condiciones y targets manteniendo la misma semántica de alcance y referencias.
- [x] 3.4 Extraer validación de declaraciones de estado, mecánicas, acciones, pasos y alcanzabilidad sin duplicar reglas del runtime.
- [x] 3.5 Extraer la orquestación de catálogo y mantener `validateCardCatalog` y `assertValidCardCatalog` en `lib/card-validation.ts` como fachada compatible.
- [x] 3.6 Preservar deliberadamente el orden de recorrido y acumulación de issues para que entradas inválidas produzcan el mismo arreglo ordenado de `{ path, message }`.
- [x] 3.7 Dividir las pruebas de validación por responsabilidad y añadir regresiones para catálogos válidos, referencias inválidas, acciones inalcanzables y expresiones declarativas fuera de contrato.

## 4. Fundamentos modulares del runtime

- [x] 4.1 Extraer contratos internos y errores del runtime conservando nombres, mensajes y condiciones de error observables.
- [x] 4.2 Extraer colección, ownership, Loadout/Vault, `vaultPermanent` y resolución de colocación sin cambiar prioridades ni reglas de proyección.
- [x] 4.3 Extraer lectura, inicialización, corrección y límites de estado a una ruta autoritativa compartida por UI, acciones y ciclo de vida.
- [x] 4.4 Extraer evaluación numérica, dados y condiciones a funciones puras que consuman los contratos internos sin importar la fachada.
- [x] 4.5 Extraer resolución de efectos derivados, acumulación de modificadores y capacidades respetando el orden y procedencia actuales.
- [x] 4.6 Mantener `lib/card-runtime.ts` como fachada estable que reexporte el mismo API público mientras delega a los módulos internos.
- [x] 4.7 Añadir pruebas dirigidas que demuestren que correcciones manuales y acciones declarativas aplican exactamente los mismos mínimos, máximos y reglas de recursos.
- [x] 4.8 Comparar resultados previos y posteriores para una matriz representativa de cartas activas, cartas en Vault, `vaultPermanent`, modos, contadores y efectos derivados.

## 5. Beastforms, acciones y ciclo de vida

- [x] 5.1 Extraer resolución de perfiles, ventajas, selecciones y usos de Beastform sin alterar sus contratos públicos ni efectos deterministas.
- [x] 5.2 Descomponer la ejecución de acciones en helpers de preparación, validación de pasos, borrador transaccional, producción de tiradas y commit.
- [x] 5.3 Mantener un único orquestador transaccional para acciones y asegurar que cualquier paso inválido descarte todos los cambios de estado y recursos.
- [x] 5.4 Reemplazar ramas monolíticas por un dispatcher explícito y exhaustivo de pasos, sin introducir clases, registro dinámico de plugins ni inyección de dependencias.
- [x] 5.5 Extraer Short Rest, Long Rest y Session lifecycle a módulos dedicados que reutilicen la misma mutación autoritativa del estado.
- [x] 5.6 Añadir regresiones para costos atómicos, usos correctables, resets, modos independientes, recursos insuficientes y acciones compuestas como `spend-tokens-and-damage-roll`.
- [x] 5.7 Añadir regresiones de identidad y procedencia que demuestren que Spellcast Roll, Feature Roll, Damage Roll y controles genéricos conservan su fuente y propósito.
- [x] 5.8 Confirmar que ninguna extracción añade automatización narrativa, estado de adversarios, interpretación de resultados o precondiciones que la hoja no conoce.

## 6. Pipeline modular del catálogo

- [x] 6.1 Extraer el DSL y helpers declarativos compartidos del generador sin cambiar IDs, defaults ni serialización.
- [x] 6.2 Mover la configuración no-Domain de Ancestries, Communities, Classes, Subclasses y Beastforms a módulos de datos separados, preservando orden y contenido.
- [x] 6.3 Extraer parsers puros del SRD que acepten texto o un lector inyectado y añadir fixtures dirigidos para sus estructuras relevantes.
- [x] 6.4 Mantener los manifests de Domain como módulos declarativos y unificar su ensamblaje con el resto de familias sin duplicar políticas.
- [x] 6.5 Extraer políticas de curación, overrides y normalización a una etapa explícita independiente de lectura y escritura.
- [x] 6.6 Extraer auditorías de cobertura, overrides no usados, manifests faltantes y totales esperados, conservando los mismos fallos observables.
- [x] 6.7 Extraer ensamblaje de documentos y un único serializador compartido por generación y modo `--check`.
- [x] 6.8 Extraer adaptadores de filesystem para comparar o escribir artefactos y garantizar que `--check` sea estrictamente de solo lectura.
- [x] 6.9 Reducir `scripts/generate-card-catalog.mjs` a un entrypoint delgado que preserve `pnpm cards:generate` y `pnpm cards:check`.
- [x] 6.10 Añadir pruebas de determinismo, byte parity, artefactos ausentes/desactualizados y repetición de generación sin cambios.

## 7. Reorganización y cobertura de pruebas

- [x] 7.1 Dividir `lib/card-runtime.test.ts` por colección/colocación, estado/límites, expresiones/derivados, Beastforms, acciones y ciclo de vida.
- [x] 7.2 Dividir `lib/card-catalog.test.ts` por parsing, curación, auditorías, ensamblaje, serialización y adaptadores de salida.
- [x] 7.3 Mantener pruebas de integración contra las fachadas públicas y reservar imports internos para pruebas unitarias puras de cada módulo.
- [x] 7.4 Eliminar helpers y fixtures duplicados después de que todos los consumidores usen las rutas compartidas autoritativas.
- [x] 7.5 Verificar que las pruebas reorganizadas cubran todos los casos de caracterización capturados en la línea base y no reduzcan cobertura funcional.
- [x] 7.6 Ejecutar la comprobación de ciclos y confirmar que los módulos internos no dependan de las fachadas ni formen ciclos indirectos.

## 8. Paridad y cierre

- [x] 8.1 Ejecutar `pnpm cards:check` y demostrar que los artefactos generados continúan byte-identical respecto de la línea base.
- [x] 8.2 Ejecutar los tests dirigidos de tipos, validación, catálogo, manifests, runtime y consumidores relevantes.
- [x] 8.3 Ejecutar `pnpm test`, `pnpm lint`, la comprobación TypeScript del proyecto y `pnpm build`, resolviendo únicamente regresiones causadas por este refactor.
- [x] 8.4 Ejecutar `openspec validate --all --strict` y `git diff --check`.
- [x] 8.5 Auditar el diff final para confirmar que no introduce dependencias, migraciones, cambios de schema, mecánicas nuevas, cambios de UI ni modificaciones a `resources/cards/README.md`.
- [x] 8.6 Comparar exports, issues de validación, checksums, persistencia y comportamiento de runtime contra las capturas de la línea base.
- [x] 8.7 Actualizar el progreso y las decisiones duraderas en el roadmap local, dejando la iniciativa lista para sync/archive pero sin marcarla completada antes de esas etapas.

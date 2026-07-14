## Why

La curación mecánica de todas las familias de tarjetas ya está completa, pero
su cobertura de pruebas creció de forma incremental y todavía no existe una
auditoría única que demuestre que los contratos estables de catálogo, runtime,
persistencia y controles reutilizables están protegidos antes de avanzar a
Creación de Personaje. Esta regresión debe cerrar huecos reales sin acoplarse a
la composición provisional de una Character Sheet que aún cambiará.

## What Changes

- Auditar la cobertura existente mediante una matriz que relacione cada bloque
  curado con catálogo, runtime, persistencia y UI de componentes.
- Añadir únicamente las pruebas faltantes para primitivos compartidos,
  invariantes de catálogo y casos especiales revisados; las tarjetas que usan
  el mismo contrato no requieren pruebas duplicadas por nombre.
- Verificar round-trip y rechazo de datos inválidos para cada clase de estado
  mutable declarada por las tarjetas.
- Verificar los controles reutilizables de tarjetas por comportamiento
  observable, límites, corrección del jugador, accesibilidad y teclado, sin
  fijar la distribución final de la Character Sheet.
- Ejecutar `cards:check`, Vitest, ESLint, TypeScript y `build`, además de una
  revisión visual acotada del panel y controles de tarjetas a 390 px y 1440 px.
- Mantener fuera de alcance Creación de Personaje, el flujo end-to-end
  creación → persistencia → hoja, la selección autoritativa de Spellcast trait
  y multiclass, y la aceptación visual de la Character Sheet definitiva; esos
  puntos permanecen en `TODO(player-character-sheet-final-regression-qa)`.
- Actualizar `resources/cards/README.md` para registrar la regresión mecánica
  como completada sin declarar completa la futura hoja integrada.

## Capabilities

### New Capabilities

- `card-mechanics-regression-qa`: define la matriz de cobertura y los gates de
  regresión para contratos estables de catálogo, runtime, persistencia y UI
  reutilizable de tarjetas.

### Modified Capabilities

Ninguna. El cambio verifica requisitos existentes y no altera contratos de
producto, schemas ni comportamiento ejecutable.

## Impact

El cambio afecta principalmente pruebas de catálogo, runtime, persistencia y
componentes de tarjetas, sus fixtures compartidos y la documentación de estado
en `resources/cards/README.md`. No cambia APIs públicas, catálogo generado,
schemas persistidos, mecánicas, recursos, reglas del SRD ni diseño funcional de
la Character Sheet.

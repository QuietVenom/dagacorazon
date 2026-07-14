## Why

Lowering a character's Level is currently a destructive, confirmation-gated truncation whose inline confirmation renders far below the Level control, so the Level select appears not to respond. Players want to move freely between Levels to explore a build without losing work. Conversely, changing the primary Class today silently keeps Traits, Equipment, Domain Cards, and progression chosen for the previous Class, leaving a mixed, mostly invalid build with no warning.

## What Changes

- **BREAKING (behavior):** Lowering the Level no longer deletes anything and no longer asks for confirmation. Levels above the new Level become dormant: saved with their choices, cards, and Experiences, hidden from the Builder, and excluded from the Sheet and from assessment.
- Raising the Level restores any dormant Levels up to the new Level exactly as they were left, then adds empty entries for Levels never attained. Restored choices that no longer fit the current build are shown as invalid and stay correctable, as elsewhere.
- The Level control states which Levels are saved and hidden, and announces hide/restore results without blocking.
- **BREAKING (behavior):** Changing an existing primary Class to a different Class opens a floating confirmation dialog. Confirming resets Class-bound choices and sets the Level to 1; canceling changes nothing. Identity, description, heritage, and initial Experiences are kept. Background and Connections are written against the Class's own questions, so they are cleared too. Choosing a Class for the first time, or changing it when nothing Class-bound exists yet, needs no dialog.
- Remove the inline Level-reduction confirmation and its preview/confirm commands.
- Extract the accessible floating dialog behavior already used by Rules & guidance so the Class confirmation reuses it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `player-character-level-progression`: Level changes become transparent and non-destructive in both directions.
- `player-character-canonical-state`: The record gains a dormant progression store for hidden Levels, with a versioned lossless migration.
- `player-character-narrative-authoring`: Background and Connection writing is Class-bound and cleared by a confirmed Class change.
- `player-character-initial-builder`: Primary Class change requires confirmation and resets Class-bound choices and Level; the Level control reports hidden Levels.

## Impact

Canonical record types, validation, upgrade path (new record version), Level and Class commands, Getting Started and Class Builder sections, Builder copy in en/es/pt-BR, the shared floating dialog, and their tests. Assessment, projection, Sheet, and card runtime keep reading only the active ledger and need no behavioral change. No route, backend, or SRD rule changes.

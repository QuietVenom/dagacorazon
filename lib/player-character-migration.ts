import { createId } from "@/lib/id";
import { upgradePlayerCharacterRecord } from "@/lib/player-character-record-upgrade";
import type { PlayerCharacterRecord } from "@/lib/player-character-record-types";
import { validatePlayerCharacterRecord } from "@/lib/player-character-record-validation";

export interface PlayerCharacterMigrationResult {
  record: PlayerCharacterRecord;
  migrated: boolean;
}

/**
 * Supported predecessors already contain canonical creation and per-Level
 * provenance. Migration is pure and commits only after v5 validation succeeds.
 */
export function migratePlayerCharacterRecord(
  value: unknown,
  createIdentifier: () => string = createId,
): PlayerCharacterMigrationResult {
  const upgraded = upgradePlayerCharacterRecord(value, createIdentifier);
  return {
    record: validatePlayerCharacterRecord(upgraded),
    migrated: upgraded !== value,
  };
}

import { NO_CREATOR } from "@/lib/creator";
import type { SavedBrew } from "@/lib/storage";
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  type BackupExport,
} from "@/lib/resource-transfer/contracts";

/** Build the hub-only full backup while preserving saved Brew IDs. */
export function buildBackup(
  brews: SavedBrew[],
  sessions: unknown[],
  characters: unknown[] = [],
): string {
  const payload: BackupExport = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    creator: NO_CREATOR,
    exportedAt: new Date().toISOString(),
    brews,
    sessions,
    characters,
  };
  return JSON.stringify(payload, null, 2);
}

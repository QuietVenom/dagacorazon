"use client";

import { useCallback, useRef, useState } from "react";
import { detectResource } from "@/lib/resource-transfer";
import { planResourceImport } from "@/lib/resource-import-planning";
import {
  migratePlayerCharacterRecord,
  type PlayerCharacterDefinitionContext,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";
import {
  asNewCharacter,
  planCharacterImport,
  type CharacterRepairEntry,
} from "@/lib/player-character-transfer";
import type { SavedBrew } from "@/lib/storage";

export type ResourceHubResult =
  | { kind: "brew"; type: SavedBrew["type"]; name: string }
  | {
      kind: "canvas";
      name: string;
      createdBrews: number;
      missingImages: number;
    }
  | {
      kind: "backup";
      restoredBrews: number;
      restoredSessions: number;
      failedSessions: number;
      restoredCharacters: number;
      failedCharacters: number;
    }
  /** `setAside` counts the report entries the player agreed to import without. */
  | { kind: "character"; name: string; setAside: number };

export type ResourceHubOperation =
  | "import"
  | "export-canvas"
  | "export-backup";

export type ResourceHubStatus =
  | { state: "idle" }
  | { state: "pending"; operation: ResourceHubOperation }
  /** A character file needs repair: nothing is stored until the player decides. */
  | {
      state: "awaiting-confirmation";
      operation: "import";
      name: string;
      report: CharacterRepairEntry[];
    }
  | { state: "success"; operation: ResourceHubOperation; result: ResourceHubResult }
  | { state: "failure"; operation: ResourceHubOperation; reason: string; result?: ResourceHubResult };

type SaveBrew = (
  brew: Omit<SavedBrew, "id" | "savedAt"> & { id?: string },
) => SavedBrew;

/** Character storage as the Hub needs it; absent where characters are not handled. */
export interface ResourceHubCharacters {
  names: readonly string[];
  /** Replaces a stored character with the same ID and appends the rest. */
  saveAll: (records: readonly PlayerCharacterRecord[]) => unknown;
  definitions?: PlayerCharacterDefinitionContext;
}

export function useResourceHubController({
  brews,
  saveBrew,
  importSession,
  characters,
}: {
  brews: SavedBrew[];
  saveBrew: SaveBrew;
  importSession: (source: string) => Promise<string>;
  characters?: ResourceHubCharacters;
}) {
  const [status, setStatus] = useState<ResourceHubStatus>({ state: "idle" });
  const running = useRef(false);
  // The repaired character shown to the player, and the file's value, so the
  // plan can be made again with the cards they chose to keep as homebrew.
  const awaiting = useRef<{ record: PlayerCharacterRecord; value: unknown } | null>(null);

  const storeCharacter = useCallback(
    (record: PlayerCharacterRecord, setAside: number) => {
      if (!characters) throw new Error("unrecognized");
      const copy = asNewCharacter(record, characters.names);
      characters.saveAll([copy]);
      setStatus({
        state: "success",
        operation: "import",
        result: { kind: "character", name: copy.identity.name, setAside },
      });
    },
    [characters],
  );

  const handleFile = useCallback(
    async (file: File) => {
      if (running.current) return;
      running.current = true;
      awaiting.current = null;
      setStatus({ state: "pending", operation: "import" });
      try {
        const plan = planResourceImport(
          detectResource(await file.text()),
          brews,
        );
        if (plan.kind === "brew") {
          saveBrew(plan.payload);
          setStatus({
            state: "success",
            operation: "import",
            result: {
              kind: "brew",
              type: plan.payload.type,
              name: plan.payload.data.name ?? "",
            },
          });
          return;
        }
        if (plan.kind === "canvas") {
          await importSession(plan.source);
          plan.embeddedBrews.forEach((brew) => saveBrew(brew));
          setStatus({
            state: "success",
            operation: "import",
            result: {
              kind: "canvas",
              name: plan.name,
              createdBrews: plan.embeddedBrews.length,
              missingImages: plan.missingImages,
            },
          });
          return;
        }
        if (plan.kind === "character") {
          if (!characters) throw new Error("unrecognized");
          const { record, report } = planCharacterImport(
            plan.value,
            characters.definitions,
          );
          if (report.length === 0) {
            storeCharacter(record, 0);
            return;
          }
          awaiting.current = { record, value: plan.value };
          setStatus({
            state: "awaiting-confirmation",
            operation: "import",
            name: record.identity.name,
            report,
          });
          return;
        }

        let restoredBrews = 0;
        for (const brew of plan.brews) {
          saveBrew(brew);
          restoredBrews += 1;
        }
        let restoredSessions = 0;
        let failedSessions = 0;
        for (const session of plan.sessions) {
          try {
            await importSession(session);
            restoredSessions += 1;
          } catch {
            failedSessions += 1;
          }
        }
        // A backup restores strictly: no repair and no confirmation.
        const restored: PlayerCharacterRecord[] = [];
        let failedCharacters = 0;
        for (const value of characters ? plan.characters : []) {
          try {
            restored.push(migratePlayerCharacterRecord(value).record);
          } catch {
            failedCharacters += 1;
          }
        }
        if (restored.length > 0) {
          try {
            characters?.saveAll(restored);
          } catch {
            failedCharacters += restored.length;
            restored.length = 0;
          }
        }
        const result: ResourceHubResult = {
          kind: "backup",
          restoredBrews,
          restoredSessions,
          failedSessions,
          restoredCharacters: restored.length,
          failedCharacters,
        };
        setStatus(
          failedSessions > 0 || failedCharacters > 0
            ? {
                state: "failure",
                operation: "import",
                reason: "backup-partial-failure",
                result,
              }
            : { state: "success", operation: "import", result },
        );
      } catch (error) {
        setStatus({
          state: "failure",
          operation: "import",
          reason: error instanceof Error ? error.message : "unrecognized",
        });
      } finally {
        running.current = false;
      }
    },
    [brews, characters, importSession, saveBrew, storeCharacter],
  );

  /** Import the repaired character the player was shown. */
  const confirmImport = useCallback(
    (keepAsHomebrew: readonly string[] = []) => {
    const pending = awaiting.current;
    if (!pending || status.state !== "awaiting-confirmation") return;
    awaiting.current = null;
    try {
      if (keepAsHomebrew.length > 0) {
        const { record, report } = planCharacterImport(
          pending.value,
          characters?.definitions,
          { keepAsHomebrew: new Set(keepAsHomebrew) },
        );
        storeCharacter(record, report.length);
        return;
      }
      storeCharacter(pending.record, status.report.length);
    } catch (error) {
      setStatus({
        state: "failure",
        operation: "import",
        reason: error instanceof Error ? error.message : "unrecognized",
      });
    }
    },
    [characters, status, storeCharacter],
  );

  /** Drop the pending character; storage is untouched. */
  const cancelImport = useCallback(() => {
    awaiting.current = null;
    setStatus({ state: "idle" });
  }, []);

  const run = useCallback(
    async (
      operation: Exclude<ResourceHubOperation, "import">,
      action: () => Promise<void>,
    ) => {
      if (running.current) return;
      running.current = true;
      setStatus({ state: "pending", operation });
      try {
        await action();
        setStatus({ state: "idle" });
      } catch (error) {
        setStatus({
          state: "failure",
          operation,
          reason: error instanceof Error ? error.message : "unrecognized",
        });
      } finally {
        running.current = false;
      }
    },
    [],
  );

  return {
    busy: status.state === "pending" || status.state === "awaiting-confirmation",
    handleFile,
    confirmImport,
    cancelImport,
    run,
    status,
  };
}

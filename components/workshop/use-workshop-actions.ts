"use client";

import { useCallback, useRef, useState, type RefObject } from "react";
import type { CreatorSchema } from "@/lib/creators";
import { downloadJsonFile } from "@/lib/browser-download";
import { detectResource, serializeBrew, type BrewPayload } from "@/lib/resource-transfer";
import type { SavedBrew } from "@/lib/storage";
import type {
  WorkshopActionKind,
  WorkshopActionStatus,
} from "@/components/workshop/use-brew-draft";

type SaveBrew = (
  brew: Omit<SavedBrew, "id" | "savedAt"> & { id?: string },
) => SavedBrew;

const failureMessage = "The operation could not be completed.";

export function useWorkshopActions({
  schema,
  payload,
  savedId,
  valid,
  cardRef,
  saveBrew,
  onSaved,
  onPortableImport,
  onCanvas,
}: {
  schema: CreatorSchema;
  payload: BrewPayload;
  savedId?: string;
  valid: boolean;
  cardRef: RefObject<HTMLDivElement | null>;
  saveBrew: SaveBrew;
  onSaved: (id: string) => void;
  onPortableImport: (payload: BrewPayload) => void;
  onCanvas: (payload: BrewPayload) => void;
}) {
  const [status, setStatus] = useState<WorkshopActionStatus>({ state: "idle" });
  const running = useRef(false);

  const run = useCallback(
    async (
      action: WorkshopActionKind,
      operation: () => void | Promise<void>,
      message: string,
      requiresValidDraft = true,
    ) => {
      if (running.current || (requiresValidDraft && !valid)) return;
      running.current = true;
      setStatus({ state: "pending", action });
      try {
        await operation();
        setStatus({ state: "success", action, message });
      } catch (error) {
        setStatus({
          state: "failure",
          action,
          message: error instanceof Error ? error.message : failureMessage,
        });
      } finally {
        running.current = false;
      }
    },
    [valid],
  );

  const save = useCallback(
    () =>
      run(
        "save",
        () => {
          const saved = saveBrew({ id: savedId, ...payload });
          onSaved(saved.id);
        },
        "Saved in your workshop ✓",
      ),
    [onSaved, payload, run, saveBrew, savedId],
  );

  const exportJson = useCallback(
    () =>
      run(
        "export-json",
        () => {
          downloadJsonFile(
            `${payload.data.name || schema.id}.${schema.id === "colossus" ? "colossus.json" : "json"}`,
            serializeBrew(payload),
          );
        },
        "JSON exported ✓",
      ),
    [payload, run, schema.id],
  );

  const importJson = useCallback(
    (file: File) =>
      run(
        "import",
        async () => {
          const detected = detectResource(await file.text());
          if (detected.kind !== "brew") throw new Error("invalid-resource-kind");
          if (detected.payload.type !== schema.id) throw new Error("invalid-brew-type");
          onPortableImport(detected.payload);
        },
        "Imported ✓",
        false,
      ),
    [onPortableImport, run, schema.id],
  );

  const exportImage = useCallback(
    () =>
      run(
        "export-image",
        async () => {
          if (!cardRef.current) throw new Error("preview-unavailable");
          const { toPng } = await import("html-to-image");
          const url = await toPng(cardRef.current, {
            pixelRatio: 2,
            cacheBust: true,
          });
          const link = document.createElement("a");
          link.href = url;
          link.download = `${payload.data.name || schema.id}.png`;
          link.click();
        },
        "Image exported ✓",
      ),
    [cardRef, payload.data.name, run, schema.id],
  );

  const addToCanvas = useCallback(
    () =>
      run(
        "canvas",
        () => onCanvas(payload),
        "Sent to the Table ✓",
      ),
    [onCanvas, payload, run],
  );

  return {
    addToCanvas,
    busy: status.state === "pending",
    exportImage,
    exportJson,
    importJson,
    save,
    status,
  };
}

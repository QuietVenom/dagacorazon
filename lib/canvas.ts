"use client";

import { readCreator } from "@/lib/creator";
import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  dataUrlToBlob,
  deleteCanvasImage,
  saveCanvasImage,
} from "@/lib/canvas-image-storage";
import {
  deserializeCanvasSession,
  serializeCanvasSession,
} from "@/lib/canvas-session-transfer";
import { createId } from "@/lib/id";
import { useLocalJSON } from "@/lib/use-local";
import type { CanvasElement } from "@/lib/types";
import { initializeLegacyCanvas, migrateInlineCanvasImages } from "@/lib/canvas-migrations";
import {
  commitImportedCanvasSession,
  createCanvasSessionRecord,
  planCanvasSessionDeletion,
  renameCanvasSessionState,
  resolveCanvasElementUpdate,
  selectCanvasSessionState,
  touchCanvasSessionState,
} from "@/lib/canvas-session-operations";
import {
  CANVAS_SESSIONS_KEY,
  EMPTY_CANVAS_SESSION_STATE,
  NO_CANVAS_ELEMENTS,
  PENDING_SESSION_KEY,
  canvasDownloadFilename,
  canvasSessionKey,
  normalizeCanvasElements,
  readSessionElements,
  resolveActiveCanvasSession,
  type CanvasSessionState,
  type LegacyCanvasElement,
} from "@/lib/canvas-storage";

export {
  CANVAS_KEY,
  CANVAS_SESSIONS_KEY,
} from "@/lib/canvas-storage";
export type {
  CanvasSessionDownload,
  CanvasSessionSummary,
} from "@/lib/canvas-storage";
import type {
  CanvasSessionDownload,
} from "@/lib/canvas-storage";

export function useCanvas() {
  const [sessionState, setSessionState] = useLocalJSON<CanvasSessionState>(
    CANVAS_SESSIONS_KEY,
    EMPTY_CANVAS_SESSION_STATE,
  );
  const initializationStarted = useRef(false);
  const migrationRunning = useRef(false);

  const activeSession = resolveActiveCanvasSession(sessionState);
  const activeSessionId = activeSession?.id ?? null;

  const [storedElements, setStoredElements] = useLocalJSON<
    LegacyCanvasElement[]
  >(
    activeSessionId
      ? canvasSessionKey(activeSessionId)
      : PENDING_SESSION_KEY,
    NO_CANVAS_ELEMENTS,
  );

  useEffect(() => {
    if (sessionState.sessions.length > 0 || initializationStarted.current) return;
    initializationStarted.current = true;

    const id = createId();
    const now = new Date().toISOString();
    try {
      initializeLegacyCanvas({
        storage: localStorage,
        id,
        now,
        setSessionState,
      });
    } catch (error) {
      initializationStarted.current = false;
      throw error;
    }
  }, [sessionState.sessions.length, setSessionState]);

  useEffect(() => {
    if (
      activeSessionId &&
      activeSessionId !== sessionState.activeSessionId
    ) {
      setSessionState((previous) => ({
        ...previous,
        activeSessionId,
      }));
    }
  }, [activeSessionId, sessionState.activeSessionId, setSessionState]);

  const elements = useMemo(
    () => normalizeCanvasElements(storedElements),
    [storedElements],
  );

  useEffect(() => {
    if (!storedElements.some((element) => element.kind === "map")) return;
    setStoredElements((previous) =>
      previous.map((element) =>
        element.kind === "map"
          ? { ...element, kind: "image" as const }
          : element,
      ),
    );
  }, [setStoredElements, storedElements]);

  const touchActiveSession = useCallback(() => {
    if (!activeSessionId) return;
    const now = new Date().toISOString();
    setSessionState((previous) =>
      touchCanvasSessionState(previous, activeSessionId, now),
    );
  }, [activeSessionId, setSessionState]);

  const setElements = useCallback(
    (
      value:
        | CanvasElement[]
        | ((previous: CanvasElement[]) => CanvasElement[]),
    ) => {
      if (!activeSessionId) return NO_CANVAS_ELEMENTS;

      let removedImages: string[] = [];
      const next = setStoredElements((previous) => {
        const normalizedPrevious = normalizeCanvasElements(previous);
        const update = resolveCanvasElementUpdate(
          normalizedPrevious,
          value,
        );
        removedImages = update.removedImageIds;
        return update.next;
      });

      removedImages.forEach((imageId) => {
        void deleteCanvasImage(imageId);
      });
      touchActiveSession();
      return next;
    },
    [activeSessionId, setStoredElements, touchActiveSession],
  );

  useEffect(() => {
    if (
      !storedElements.some(
        (element) => element.image?.startsWith("data:") && !element.imageId,
      ) ||
      migrationRunning.current
    ) {
      return;
    }

    migrationRunning.current = true;
    void migrateInlineCanvasImages(storedElements, {
      createId,
      dataUrlToBlob,
      saveImage: saveCanvasImage,
      deleteImage: deleteCanvasImage,
      commit: setStoredElements,
    })
      .catch(() => {
        // The migration helper restores newly stored images on commit failure.
      })
      .finally(() => {
        migrationRunning.current = false;
      });
  }, [setStoredElements, storedElements]);

  const addElement = useCallback(
    (element: Omit<CanvasElement, "id">): string => {
      const id = createId();
      setElements((previous) => [...previous, { ...element, id }]);
      return id;
    },
    [setElements],
  );

  const selectSession = useCallback(
    (id: string) => {
      setSessionState((previous) => selectCanvasSessionState(previous, id));
    },
    [setSessionState],
  );

  const createSession = useCallback(
    (name: string) => {
      const id = createId();
      const now = new Date().toISOString();
      createCanvasSessionRecord({
        storage: localStorage,
        setSessionState,
        id,
        name,
        now,
      });
      return id;
    },
    [setSessionState],
  );

  const renameSession = useCallback(
    (id: string, name: string) => {
      const now = new Date().toISOString();
      setSessionState((previous) =>
        renameCanvasSessionState(previous, id, name, now),
      );
    },
    [setSessionState],
  );

  const deleteSession = useCallback(
    async (id: string) => {
      const plan = planCanvasSessionDeletion(
        sessionState,
        id,
        localStorage,
      );
      setSessionState(plan.nextState);
      localStorage.removeItem(canvasSessionKey(id));
      await Promise.allSettled(
        plan.deletedElements.flatMap((element) =>
          element.imageId && !plan.retainedImageIds.has(element.imageId)
            ? [deleteCanvasImage(element.imageId)]
            : [],
        ),
      );
    },
    [sessionState, setSessionState],
  );

  const exportSession = useCallback(
    async (id: string): Promise<CanvasSessionDownload> => {
      const session = sessionState.sessions.find((item) => item.id === id);
      if (!session) throw new Error("session-not-found");

      const payload = await serializeCanvasSession(
        session.name,
        readSessionElements(id),
        readCreator(session.creator),
      );
      return {
        filename: canvasDownloadFilename(session.name),
        contents: JSON.stringify(payload, null, 2),
      };
    },
    [sessionState.sessions],
  );

  const importSession = useCallback(
    async (source: string) => {
      const imported = await deserializeCanvasSession(source);
      const id = createId();
      const now = new Date().toISOString();
      await commitImportedCanvasSession({
        storage: localStorage,
        setSessionState,
        id,
        name: imported.name,
        elements: imported.elements,
        creator: imported.creator,
        now,
        deleteImage: deleteCanvasImage,
      });
      return id;
    },
    [setSessionState],
  );

  return {
    elements,
    setElements,
    addElement,
    sessions: sessionState.sessions,
    activeSession,
    activeSessionId,
    selectSession,
    createSession,
    renameSession,
    deleteSession,
    exportSession,
    importSession,
  };
}

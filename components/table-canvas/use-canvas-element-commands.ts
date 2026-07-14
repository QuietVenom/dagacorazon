"use client";

import { useCallback, type Dispatch, type SetStateAction } from "react";
import {
  ADVERSARY_TOKEN_COLOR,
  PC_TOKEN_COLOR,
} from "@/components/table-canvas/canvas-copy";
import { createId } from "@/lib/id";
import {
  emptyTrackerState,
  type CanvasElement,
  type StatblockSnapshot,
  type TrackerState,
} from "@/lib/types";

let tokenCounter = 0;

export function useCanvasElementCommands({
  setElements,
  setSelection,
  stageCenter,
}: {
  setElements: Dispatch<SetStateAction<CanvasElement[]>>;
  setSelection: Dispatch<SetStateAction<string | null>>;
  stageCenter: () => { x: number; y: number };
}) {
  const addElement = useCallback(
    (partial: Omit<CanvasElement, "id" | "x" | "y">) => {
      const { x, y } = stageCenter();
      const offset = (tokenCounter++ % 5) * 24;
      const next: CanvasElement = {
        ...partial,
        id: createId(),
        x: x + offset,
        y: y + offset,
      };
      setElements((elements) => [...elements, next]);
      setSelection(next.id);
    },
    [setElements, setSelection, stageCenter],
  );

  const addStatblocks = useCallback(
    (snapshot: StatblockSnapshot, name: string, count: number) => {
      const { x, y } = stageCenter();
      const additions: CanvasElement[] = Array.from(
        { length: count },
        (_, index) => ({
          id: createId(),
          kind: "statblock",
          name,
          x: x + index * 40,
          y: y + index * 40,
          statblock: snapshot,
          trackerState: emptyTrackerState(),
        }),
      );
      setElements((elements) => [...elements, ...additions]);
      setSelection(additions[additions.length - 1].id);
    },
    [setElements, setSelection, stageCenter],
  );

  const patchElement = useCallback(
    (id: string, patch: Partial<CanvasElement>) =>
      setElements((elements) =>
        elements.map((element) =>
          element.id === id ? { ...element, ...patch } : element,
        ),
      ),
    [setElements],
  );

  const removeElement = useCallback(
    (id: string) => {
      setElements((elements) =>
        elements.filter((element) => element.id !== id),
      );
      setSelection((current) => (current === id ? null : current));
    },
    [setElements, setSelection],
  );

  const adjustCount = useCallback(
    (id: string, delta: number) =>
      setElements((elements) =>
        elements.map((element) =>
          element.id === id
            ? {
                ...element,
                count: Math.max(0, (element.count ?? 0) + delta),
              }
            : element,
        ),
      ),
    [setElements],
  );

  const setTokenType = useCallback(
    (id: string, type: "pc" | "adversary") =>
      patchElement(id, {
        kind: type === "pc" ? "pc-token" : "adversary-token",
        color:
          type === "pc" ? PC_TOKEN_COLOR : ADVERSARY_TOKEN_COLOR,
      }),
    [patchElement],
  );

  const addThread = useCallback(
    (id: string) =>
      setElements((elements) =>
        elements.map((element) =>
          element.id === id
            ? {
                ...element,
                threads: [
                  ...(element.threads ?? []),
                  {
                    id: createId(),
                    text: "",
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : element,
        ),
      ),
    [setElements],
  );

  const updateThread = useCallback(
    (id: string, threadId: string, text: string) =>
      setElements((elements) =>
        elements.map((element) =>
          element.id === id
            ? {
                ...element,
                threads: (element.threads ?? []).map((thread) =>
                  thread.id === threadId ? { ...thread, text } : thread,
                ),
              }
            : element,
        ),
      ),
    [setElements],
  );

  const removeThread = useCallback(
    (id: string, threadId: string) =>
      setElements((elements) =>
        elements.map((element) =>
          element.id === id
            ? {
                ...element,
                threads: (element.threads ?? []).filter(
                  (thread) => thread.id !== threadId,
                ),
              }
            : element,
        ),
      ),
    [setElements],
  );

  const updateTrackerState = useCallback(
    (id: string, next: TrackerState) =>
      setElements((elements) =>
        elements.map((element) =>
          element.id === id
            ? { ...element, trackerState: next }
            : element,
        ),
      ),
    [setElements],
  );

  const toggleCollapse = useCallback(
    (id: string) =>
      setElements((elements) =>
        elements.map((element) =>
          element.id === id
            ? { ...element, collapsed: !element.collapsed }
            : element,
        ),
      ),
    [setElements],
  );

  return {
    addElement,
    addStatblocks,
    patchElement,
    removeElement,
    adjustCount,
    setTokenType,
    addThread,
    updateThread,
    removeThread,
    updateTrackerState,
    toggleCollapse,
  };
}

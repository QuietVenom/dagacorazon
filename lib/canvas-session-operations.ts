import { NO_CREATOR, readCreator, withCreator, type Creator } from "@/lib/creator";
import {
  canvasSessionKey,
  normalizeSessionName,
  readSessionElements,
  type CanvasSessionState,
  type CanvasSessionSummary,
} from "@/lib/canvas-storage";
import type { CanvasElement } from "@/lib/types";

type SessionStateSetter = (
  value:
    | CanvasSessionState
    | ((previous: CanvasSessionState) => CanvasSessionState),
) => CanvasSessionState | void;

interface CreateSessionOptions {
  storage: Pick<Storage, "setItem" | "removeItem">;
  setSessionState: SessionStateSetter;
  id: string;
  name: string;
  now: string;
}

export function createCanvasSessionRecord({
  storage,
  setSessionState,
  id,
  name,
  now,
}: CreateSessionOptions): CanvasSessionSummary {
  const summary: CanvasSessionSummary = {
    id,
    name: normalizeSessionName(name),
    createdAt: now,
    updatedAt: now,
    creator: NO_CREATOR,
  };
  const key = canvasSessionKey(id);

  storage.setItem(key, "[]");
  try {
    setSessionState((previous) => ({
      activeSessionId: id,
      sessions: [...previous.sessions, summary],
    }));
  } catch (error) {
    storage.removeItem(key);
    throw error;
  }
  return summary;
}

export function renameCanvasSessionState(
  state: CanvasSessionState,
  id: string,
  name: string,
  now: string,
): CanvasSessionState {
  const nextName = name.trim();
  if (!nextName) throw new Error("invalid-session-name");
  if (!state.sessions.some((session) => session.id === id)) {
    throw new Error("session-not-found");
  }
  return {
    ...state,
    sessions: state.sessions.map((session) =>
      session.id === id
        ? withCreator({ ...session, name: nextName, updatedAt: now })
        : session,
    ),
  };
}

export function selectCanvasSessionState(
  state: CanvasSessionState,
  id: string,
): CanvasSessionState {
  if (!state.sessions.some((session) => session.id === id)) return state;
  return state.activeSessionId === id
    ? state
    : { ...state, activeSessionId: id };
}

export function touchCanvasSessionState(
  state: CanvasSessionState,
  id: string,
  now: string,
): CanvasSessionState {
  if (!state.sessions.some((session) => session.id === id)) return state;
  return {
    ...state,
    sessions: state.sessions.map((session) =>
      session.id === id
        ? withCreator({ ...session, updatedAt: now })
        : session,
    ),
  };
}

export function resolveCanvasElementUpdate(
  previous: CanvasElement[],
  value:
    | CanvasElement[]
    | ((elements: CanvasElement[]) => CanvasElement[]),
): {
  next: CanvasElement[];
  removedImageIds: string[];
} {
  const next = typeof value === "function" ? value(previous) : value;
  const retainedImages = new Set(
    next.flatMap((element) => (element.imageId ? [element.imageId] : [])),
  );
  return {
    next,
    removedImageIds: previous.flatMap((element) =>
      element.imageId && !retainedImages.has(element.imageId)
        ? [element.imageId]
        : [],
    ),
  };
}

export interface CanvasSessionDeletionPlan {
  deletedElements: CanvasElement[];
  nextState: CanvasSessionState;
  retainedImageIds: Set<string>;
}

export function planCanvasSessionDeletion(
  state: CanvasSessionState,
  id: string,
  storage: Pick<Storage, "getItem">,
): CanvasSessionDeletionPlan {
  if (state.sessions.length <= 1) throw new Error("last-session");
  if (!state.sessions.some((session) => session.id === id)) {
    throw new Error("session-not-found");
  }

  const deletedElements = readSessionElements(id, storage);
  const remainingSessions = state.sessions.filter(
    (session) => session.id !== id,
  );
  const nextActiveSessionId =
    state.activeSessionId === id
      ? (remainingSessions[0]?.id ?? null)
      : state.activeSessionId;
  const retainedImageIds = new Set(
    remainingSessions.flatMap((session) =>
      readSessionElements(session.id, storage).flatMap((element) =>
        element.imageId ? [element.imageId] : [],
      ),
    ),
  );

  return {
    deletedElements,
    nextState: {
      activeSessionId: nextActiveSessionId,
      sessions: remainingSessions,
    },
    retainedImageIds,
  };
}

interface CommitImportedSessionOptions {
  storage: Pick<Storage, "setItem" | "removeItem">;
  setSessionState: SessionStateSetter;
  id: string;
  name: string;
  elements: CanvasElement[];
  /** Who made the imported session, as its file says. */
  creator?: Creator;
  now: string;
  deleteImage: (id: string) => Promise<void>;
}

export async function commitImportedCanvasSession({
  storage,
  setSessionState,
  id,
  name,
  elements,
  creator,
  now,
  deleteImage,
}: CommitImportedSessionOptions): Promise<void> {
  const key = canvasSessionKey(id);
  try {
    storage.setItem(key, JSON.stringify(elements));
    setSessionState((previous) => ({
      activeSessionId: id,
      sessions: [
        ...previous.sessions,
        {
          id,
          name,
          createdAt: now,
          updatedAt: now,
          creator: readCreator(creator),
        },
      ],
    }));
  } catch (error) {
    storage.removeItem(key);
    await Promise.allSettled(
      elements.flatMap((element) =>
        element.imageId ? [deleteImage(element.imageId)] : [],
      ),
    );
    throw error;
  }
}

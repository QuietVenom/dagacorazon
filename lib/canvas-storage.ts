import type { Creator } from "@/lib/creator";
import type { CanvasElement } from "@/lib/types";

/** Legacy single-canvas key. Existing data is moved to the first session. */
export const CANVAS_KEY = "dagacorazon.lienzo";
export const CANVAS_SESSIONS_KEY = "dagacorazon.lienzo.sessions";
export const PENDING_SESSION_KEY =
  "dagacorazon.lienzo.session.pending";
export const CANVAS_SESSION_KEY_PREFIX =
  "dagacorazon.lienzo.session.";

export const NO_CANVAS_ELEMENTS: CanvasElement[] = [];

export interface CanvasSessionSummary {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  /**
   * Who made the session; see `lib/creator.ts`. A session saved before the
   * field existed gains it the next time it is written.
   */
  creator?: Creator;
}

export interface CanvasSessionState {
  activeSessionId: string | null;
  sessions: CanvasSessionSummary[];
}

export interface CanvasSessionDownload {
  filename: string;
  contents: string;
}

export const EMPTY_CANVAS_SESSION_STATE: CanvasSessionState = {
  activeSessionId: null,
  sessions: [],
};

export type LegacyCanvasElement = Omit<CanvasElement, "kind"> & {
  kind: CanvasElement["kind"] | "map";
};

export function canvasSessionKey(id: string): string {
  return `${CANVAS_SESSION_KEY_PREFIX}${id}`;
}

export function normalizeCanvasElements(
  elements: LegacyCanvasElement[],
): CanvasElement[] {
  return elements.map((element) =>
    element.kind === "map"
      ? { ...element, kind: "image" as const }
      : (element as CanvasElement),
  );
}

export function parseCanvasElements(source: string | null): CanvasElement[] {
  try {
    const parsed = JSON.parse(source ?? "[]");
    return Array.isArray(parsed)
      ? normalizeCanvasElements(parsed as LegacyCanvasElement[])
      : [];
  } catch {
    return [];
  }
}

export function readSessionElements(
  id: string,
  storage: Pick<Storage, "getItem"> = localStorage,
): CanvasElement[] {
  return parseCanvasElements(storage.getItem(canvasSessionKey(id)));
}

export function normalizeSessionName(
  name: string,
  fallback = "Nueva sesión",
): string {
  return name.trim() || fallback;
}

export function canvasDownloadFilename(name: string): string {
  const base = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base || "sesion"}.dagacorazon.json`;
}

export function resolveActiveCanvasSession(
  state: CanvasSessionState,
): CanvasSessionSummary | undefined {
  return (
    state.sessions.find(
      (session) => session.id === state.activeSessionId,
    ) ?? state.sessions[0]
  );
}

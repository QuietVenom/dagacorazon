import { describe, expect, it, vi } from "vitest";
import {
  CANVAS_KEY,
  CANVAS_SESSIONS_KEY,
  CANVAS_SESSION_KEY_PREFIX,
  PENDING_SESSION_KEY,
  canvasDownloadFilename,
  canvasSessionKey,
  normalizeCanvasElements,
  normalizeSessionName,
  parseCanvasElements,
  resolveActiveCanvasSession,
} from "@/lib/canvas-storage";
import { initializeLegacyCanvas } from "@/lib/canvas-migrations";

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
    values,
  };
}

describe("Canvas storage contracts", () => {
  it("keeps stable keys and filenames", () => {
    expect(CANVAS_KEY).toBe("dagacorazon.lienzo");
    expect(CANVAS_SESSIONS_KEY).toBe("dagacorazon.lienzo.sessions");
    expect(PENDING_SESSION_KEY).toBe(
      "dagacorazon.lienzo.session.pending",
    );
    expect(CANVAS_SESSION_KEY_PREFIX).toBe(
      "dagacorazon.lienzo.session.",
    );
    expect(canvasSessionKey("abc")).toBe(
      "dagacorazon.lienzo.session.abc",
    );
    expect(canvasDownloadFilename("  Sesión Ácida  ")).toBe(
      "sesion-acida.dagacorazon.json",
    );
    expect(canvasDownloadFilename("%%%")).toBe(
      "sesion.dagacorazon.json",
    );
  });

  it("normalizes malformed and legacy elements", () => {
    expect(parseCanvasElements(null)).toEqual([]);
    expect(parseCanvasElements("{")).toEqual([]);
    expect(parseCanvasElements("{}")).toEqual([]);
    expect(
      normalizeCanvasElements([
        {
          id: "map",
          kind: "map",
          name: "Legacy",
          x: 1,
          y: 2,
        },
      ]),
    ).toEqual([
      { id: "map", kind: "image", name: "Legacy", x: 1, y: 2 },
    ]);
  });

  it("normalizes names and falls back to the first available session", () => {
    expect(normalizeSessionName("  Finale  ")).toBe("Finale");
    expect(normalizeSessionName(" ")).toBe("Nueva sesión");
    expect(
      resolveActiveCanvasSession({
        activeSessionId: "missing",
        sessions: [
          {
            id: "first",
            name: "First",
            createdAt: "now",
            updatedAt: "now",
          },
        ],
      })?.id,
    ).toBe("first");
  });

  it("moves the legacy Canvas only after the session record is written", () => {
    const storage = memoryStorage({
      [CANVAS_KEY]: '[{"id":"legacy"}]',
    });
    const setSessionState = vi.fn();
    initializeLegacyCanvas({
      storage,
      id: "session",
      now: "2026-07-28T00:00:00.000Z",
      setSessionState,
    });
    expect(storage.values.has(CANVAS_KEY)).toBe(false);
    expect(storage.values.get(canvasSessionKey("session"))).toBe(
      '[{"id":"legacy"}]',
    );
    expect(setSessionState).toHaveBeenCalledOnce();
  });

  it("restores legacy data when the session state write fails", () => {
    const storage = memoryStorage({ [CANVAS_KEY]: "legacy" });
    expect(() =>
      initializeLegacyCanvas({
        storage,
        id: "session",
        now: "now",
        setSessionState: () => {
          throw new Error("quota");
        },
      }),
    ).toThrow("quota");
    expect(storage.values.get(CANVAS_KEY)).toBe("legacy");
    expect(storage.values.has(canvasSessionKey("session"))).toBe(false);
  });
});

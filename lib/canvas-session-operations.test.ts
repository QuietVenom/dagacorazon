import { describe, expect, it, vi } from "vitest";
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
  canvasSessionKey,
  type CanvasSessionState,
} from "@/lib/canvas-storage";

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
    values,
  };
}

const state: CanvasSessionState = {
  activeSessionId: "one",
  sessions: [
    { id: "one", name: "One", createdAt: "a", updatedAt: "a" },
    { id: "two", name: "Two", createdAt: "b", updatedAt: "b" },
  ],
};

describe("Canvas session operations", () => {
  it("creates element storage before registering a session and rolls back", () => {
    const storage = memoryStorage();
    expect(() =>
      createCanvasSessionRecord({
        storage,
        setSessionState: () => {
          expect(storage.values.get(canvasSessionKey("new"))).toBe("[]");
          throw new Error("quota");
        },
        id: "new",
        name: "  Finale  ",
        now: "now",
      }),
    ).toThrow("quota");
    expect(storage.values.has(canvasSessionKey("new"))).toBe(false);
  });

  it("renames existing sessions and rejects stale IDs", () => {
    expect(
      renameCanvasSessionState(state, "one", " Updated ", "now")
        .sessions[0],
    ).toMatchObject({ name: "Updated", updatedAt: "now" });
    expect(() =>
      renameCanvasSessionState(state, "missing", "Name", "now"),
    ).toThrow("session-not-found");
  });

  it("selects, touches, and updates elements without mutating inputs", () => {
    expect(selectCanvasSessionState(state, "missing")).toBe(state);
    expect(selectCanvasSessionState(state, "two")).toMatchObject({
      activeSessionId: "two",
    });
    expect(touchCanvasSessionState(state, "one", "now").sessions[0]).toMatchObject({
      updatedAt: "now",
    });

    const previous = [
      {
        id: "image",
        kind: "image" as const,
        name: "Map",
        x: 0,
        y: 0,
        imageId: "removed",
      },
    ];
    const update = resolveCanvasElementUpdate(previous, () => []);
    expect(update).toEqual({ next: [], removedImageIds: ["removed"] });
    expect(previous).toHaveLength(1);
  });

  it("protects the last session and retains shared images", () => {
    expect(() =>
      planCanvasSessionDeletion(
        { activeSessionId: "one", sessions: [state.sessions[0]] },
        "one",
        memoryStorage(),
      ),
    ).toThrow("last-session");

    const storage = memoryStorage({
      [canvasSessionKey("one")]: JSON.stringify([
        {
          id: "first",
          kind: "image",
          name: "First",
          x: 0,
          y: 0,
          imageId: "shared",
        },
      ]),
      [canvasSessionKey("two")]: JSON.stringify([
        {
          id: "second",
          kind: "image",
          name: "Second",
          x: 0,
          y: 0,
          imageId: "shared",
        },
      ]),
    });
    const plan = planCanvasSessionDeletion(state, "one", storage);
    expect(plan.nextState.activeSessionId).toBe("two");
    expect(plan.retainedImageIds.has("shared")).toBe(true);
  });

  it("rejects stale deletion IDs and leaves source snapshots immutable", () => {
    const source = structuredClone(state);
    expect(() =>
      planCanvasSessionDeletion(state, "missing", memoryStorage()),
    ).toThrow("session-not-found");
    const plan = planCanvasSessionDeletion(
      state,
      "one",
      memoryStorage({
        [canvasSessionKey("one")]: JSON.stringify([
          {
            id: "orphan",
            kind: "image",
            name: "Orphan",
            x: 0,
            y: 0,
            imageId: "orphan-image",
          },
        ]),
      }),
    );
    expect(plan.retainedImageIds.has("orphan-image")).toBe(false);
    expect(state).toEqual(source);
    expect(plan.nextState).not.toBe(state);
  });

  it("removes imported images if session registration fails", async () => {
    const storage = memoryStorage();
    const deleteImage = vi.fn(async () => undefined);
    await expect(
      commitImportedCanvasSession({
        storage,
        setSessionState: () => {
          throw new Error("quota");
        },
        id: "import",
        name: "Imported",
        elements: [
          {
            id: "image",
            kind: "image",
            name: "Image",
            x: 0,
            y: 0,
            imageId: "blob",
          },
        ],
        now: "now",
        deleteImage,
      }),
    ).rejects.toThrow("quota");
    expect(storage.values.has(canvasSessionKey("import"))).toBe(false);
    expect(deleteImage).toHaveBeenCalledWith("blob");
  });
});

import { describe, expect, it, vi } from "vitest";
import {
  initializeLegacyCanvas,
  migrateInlineCanvasImages,
} from "@/lib/canvas-migrations";
import {
  CANVAS_KEY,
  canvasSessionKey,
  type CanvasSessionState,
  type LegacyCanvasElement,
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

describe("Canvas migrations", () => {
  it("moves the legacy canvas before registering the initial session", () => {
    const legacy = JSON.stringify([{ id: "legacy", kind: "map" }]);
    const storage = memoryStorage({ [CANVAS_KEY]: legacy });
    let state: CanvasSessionState | undefined;
    initializeLegacyCanvas({
      storage,
      id: "session",
      now: "now",
      setSessionState: (next) => {
        expect(storage.values.get(canvasSessionKey("session"))).toBe(legacy);
        state = next;
      },
    });

    expect(storage.values.has(CANVAS_KEY)).toBe(false);
    expect(state?.activeSessionId).toBe("session");
  });

  it("restores legacy storage when initial session registration fails", () => {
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

  it("commits successful inline images and leaves failed ones repeatable", async () => {
    const elements: LegacyCanvasElement[] = [
      { id: "one", kind: "image" as const, name: "One", x: 0, y: 0, image: "data:one" },
      { id: "two", kind: "image" as const, name: "Two", x: 0, y: 0, image: "data:two" },
    ];
    const saveImage = vi.fn(async (id: string) => {
      if (id === "image-two") throw new Error("quota");
    });
    let committed: LegacyCanvasElement[] = elements;
    const ids = ["image-one", "image-two"];

    const count = await migrateInlineCanvasImages(elements, {
      createId: () => ids.shift()!,
      dataUrlToBlob: async (source) => new Blob([source]),
      saveImage,
      deleteImage: vi.fn(async () => undefined),
      commit: (update) => {
        committed = update(committed);
      },
    });

    expect(count).toBe(1);
    expect(committed[0]).toMatchObject({ imageId: "image-one" });
    expect(committed[0]).not.toHaveProperty("image");
    expect(committed[1].image).toBe("data:two");
  });

  it("cleans newly stored Blobs when canonical element commit fails", async () => {
    const deleteImage = vi.fn(async () => undefined);
    await expect(
      migrateInlineCanvasImages(
        [
          {
            id: "one",
            kind: "map",
            name: "Map",
            x: 0,
            y: 0,
            image: "data:image/png;base64,AA==",
          },
        ],
        {
          createId: () => "stored",
          dataUrlToBlob: async () => new Blob(["image"]),
          saveImage: async () => undefined,
          deleteImage,
          commit: () => {
            throw new Error("quota");
          },
        },
      ),
    ).rejects.toThrow("quota");
    expect(deleteImage).toHaveBeenCalledWith("stored");
  });

  it("is a no-op after inline images have already been normalized", async () => {
    const saveImage = vi.fn(async () => undefined);
    expect(
      await migrateInlineCanvasImages(
        [
          {
            id: "one",
            kind: "image",
            name: "Map",
            x: 0,
            y: 0,
            imageId: "stored",
          },
        ],
        {
          createId: () => "unused",
          dataUrlToBlob: async () => new Blob(),
          saveImage,
          deleteImage: vi.fn(async () => undefined),
          commit: vi.fn(),
        },
      ),
    ).toBe(0);
    expect(saveImage).not.toHaveBeenCalled();
  });
});

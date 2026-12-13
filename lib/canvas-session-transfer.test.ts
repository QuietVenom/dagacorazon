import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  FORMAT,
  deserializeCanvasSession,
  serializeCanvasSession,
} from "@/lib/canvas-session-transfer";

const mocks = vi.hoisted(() => ({
  ids: ["element-id", "image-id", "second-element", "second-image"],
  readCanvasImage: vi.fn(async () => new Blob(["image"])),
  saveCanvasImage: vi.fn(async () => undefined),
  deleteCanvasImage: vi.fn(async (id: string) => void id),
  blobToDataUrl: vi.fn(async () => "data:image/png;base64,AA=="),
  dataUrlToBlob: vi.fn(async () => new Blob(["image"])),
}));

vi.mock("@/lib/id", async (original) => ({
  ...(await original<typeof import("@/lib/id")>()),
  createId: () => mocks.ids.shift() ?? "fallback",
}));
vi.mock("@/lib/canvas-image-storage", () => ({
  readCanvasImage: mocks.readCanvasImage,
  saveCanvasImage: mocks.saveCanvasImage,
  deleteCanvasImage: mocks.deleteCanvasImage,
  blobToDataUrl: mocks.blobToDataUrl,
  dataUrlToBlob: mocks.dataUrlToBlob,
}));

beforeEach(() => {
  mocks.ids = ["element-id", "image-id", "second-element", "second-image"];
  mocks.readCanvasImage.mockResolvedValue(new Blob(["image"]));
  mocks.saveCanvasImage.mockResolvedValue(undefined);
  mocks.deleteCanvasImage.mockResolvedValue(undefined);
});

describe("Canvas session transfer", () => {
  it("preserves format version and makes stored images portable", async () => {
    const payload = await serializeCanvasSession("Finale", [
      {
        id: "image",
        kind: "image",
        name: "Map",
        x: 1,
        y: 2,
        imageId: "stored",
      },
    ]);

    expect(payload).toMatchObject({
      format: FORMAT,
      version: 1,
      session: {
        name: "Finale",
        elements: [
          {
            id: "image",
            kind: "image",
            image: "data:image/png;base64,AA==",
          },
        ],
      },
    });
    expect(payload.session.elements[0]).not.toHaveProperty("imageId");
  });

  it("normalizes imported IDs and persists portable images", async () => {
    const imported = await deserializeCanvasSession(
      JSON.stringify({
        format: FORMAT,
        version: 1,
        session: {
          name: " Imported ",
          elements: [
            {
              id: "source",
              kind: "map",
              name: "Map",
              x: 1,
              y: 2,
              image: "data:image/png;base64,AA==",
            },
          ],
        },
      }),
    );

    expect(imported).toEqual({
      name: "Imported",
      elements: [
        {
          id: "element-id",
          kind: "image",
          name: "Map",
          x: 1,
          y: 2,
          imageId: "image-id",
        },
      ],
      // A file written before `creator` existed names none.
      creator: null,
    });
    expect(mocks.saveCanvasImage).toHaveBeenCalledWith(
      "image-id",
      expect.any(Blob),
    );
  });

  it("rolls back images stored before a later import failure", async () => {
    mocks.saveCanvasImage
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error("quota"));
    await expect(
      deserializeCanvasSession(
        JSON.stringify({
          format: FORMAT,
          version: 1,
          session: {
            name: "Imported",
            elements: [
              {
                kind: "image",
                name: "First",
                x: 1,
                y: 2,
                image: "data:image/png;base64,AA==",
              },
              {
                kind: "image",
                name: "Second",
                x: 3,
                y: 4,
                image: "data:image/png;base64,AA==",
              },
            ],
          },
        }),
      ),
    ).rejects.toThrow("quota");
    expect(mocks.deleteCanvasImage.mock.calls[0]?.[0]).toBe("second-element");
  });

  it("rejects incompatible transfer versions", async () => {
    await expect(
      deserializeCanvasSession(
        JSON.stringify({
          format: FORMAT,
          version: 2,
          session: { name: "Future", elements: [] },
        }),
      ),
    ).rejects.toThrow("invalid-format");
  });
});

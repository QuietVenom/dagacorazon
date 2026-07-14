// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCanvasImageUpload } from "@/components/table-canvas/use-canvas-image-upload";

const mocks = vi.hoisted(() => ({
  createId: vi.fn(() => "image-id"),
  saveCanvasImage: vi.fn(async () => undefined),
  deleteCanvasImage: vi.fn(async () => undefined),
  requestPersistentCanvasStorage: vi.fn(),
}));

vi.mock("@/lib/id", () => ({ createId: mocks.createId }));
vi.mock("@/lib/canvas-image-storage", () => ({
  saveCanvasImage: mocks.saveCanvasImage,
  deleteCanvasImage: mocks.deleteCanvasImage,
  requestPersistentCanvasStorage: mocks.requestPersistentCanvasStorage,
}));

beforeEach(() => {
  mocks.createId.mockReturnValue("image-id");
  mocks.saveCanvasImage.mockResolvedValue(undefined);
  mocks.deleteCanvasImage.mockResolvedValue(undefined);
  mocks.requestPersistentCanvasStorage.mockReset();
});
afterEach(cleanup);

describe("useCanvasImageUpload", () => {
  it("creates an element only after the Blob is persisted", async () => {
    const addElement = vi.fn();
    const { result } = renderHook(() => useCanvasImageUpload(addElement));
    const file = new File(["image"], "hero.png", { type: "image/png" });

    await act(async () => {
      expect(await result.current.storeImage(file, "pc-token")).toBe(true);
    });

    expect(mocks.saveCanvasImage).toHaveBeenCalledWith("image-id", file);
    expect(addElement).toHaveBeenCalledWith({
      kind: "pc-token",
      name: "hero",
      imageId: "image-id",
    });
    expect(result.current.imageStorageError).toBe(false);
  });

  it("cleans up and leaves the canvas unchanged after persistence failure", async () => {
    const addElement = vi.fn();
    mocks.saveCanvasImage.mockRejectedValueOnce(new Error("quota"));
    const { result } = renderHook(() => useCanvasImageUpload(addElement));
    const file = new File(["image"], "map.webp", { type: "image/webp" });

    await act(async () => {
      expect(await result.current.storeImage(file, "image")).toBe(false);
    });

    expect(mocks.deleteCanvasImage).toHaveBeenCalledWith("image-id");
    expect(addElement).not.toHaveBeenCalled();
    expect(result.current.imageStorageError).toBe(true);
  });
});

// @vitest-environment jsdom

import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { schemas } from "@/lib/creators";
import { adversaryFixture } from "@/lib/resource-transfer/__fixtures__/portable-resources";
import { useWorkshopActions } from "@/components/workshop/use-workshop-actions";

const toPng = vi.hoisted(() => vi.fn());

vi.mock("html-to-image", () => ({ toPng }));

describe("Workshop action boundary", () => {
  beforeEach(() => {
    toPng.mockReset();
  });

  it("defers image code until the image action and reports completion", async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    toPng.mockResolvedValue("data:image/png;base64,preview");
    const node = document.createElement("div");
    const { result } = renderHook(() =>
      useWorkshopActions({
        schema: schemas[0],
        payload: adversaryFixture,
        valid: true,
        cardRef: { current: node },
        saveBrew: vi.fn(),
        onSaved: vi.fn(),
        onPortableImport: vi.fn(),
        onCanvas: vi.fn(),
      }),
    );

    expect(toPng).not.toHaveBeenCalled();
    await act(async () => {
      await result.current.exportImage();
    });

    expect(toPng).toHaveBeenCalledWith(node, {
      pixelRatio: 2,
      cacheBust: true,
    });
    expect(click).toHaveBeenCalledOnce();
    expect(result.current.status).toMatchObject({
      state: "success",
      action: "export-image",
    });
    click.mockRestore();
  });

  it("prevents duplicate pending operations", async () => {
    toPng.mockResolvedValue("data:image/png;base64,preview");
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const { result } = renderHook(() =>
      useWorkshopActions({
        schema: schemas[0],
        payload: adversaryFixture,
        valid: true,
        cardRef: { current: document.createElement("div") },
        saveBrew: vi.fn(),
        onSaved: vi.fn(),
        onPortableImport: vi.fn(),
        onCanvas: vi.fn(),
      }),
    );

    await act(async () => {
      await Promise.all([
        result.current.exportImage(),
        result.current.exportImage(),
      ]);
    });
    expect(toPng).toHaveBeenCalledOnce();
    expect(result.current.busy).toBe(false);
  });

  it("allows portable import to replace an invalid draft", async () => {
    const onPortableImport = vi.fn();
    const file = new File([JSON.stringify(adversaryFixture)], "brew.json", {
      type: "application/json",
    });
    Object.defineProperty(file, "text", {
      value: async () => JSON.stringify(adversaryFixture),
    });
    const { result } = renderHook(() =>
      useWorkshopActions({
        schema: schemas[0],
        payload: adversaryFixture,
        valid: false,
        cardRef: { current: null },
        saveBrew: vi.fn(),
        onSaved: vi.fn(),
        onPortableImport,
        onCanvas: vi.fn(),
      }),
    );

    await act(async () => {
      await result.current.importJson(file);
    });

    expect(onPortableImport).toHaveBeenCalledWith(
      expect.objectContaining({ type: "adversary" }),
    );
  });
});

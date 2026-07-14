// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CanvasImage } from "@/components/table-canvas/canvas-image";

const readCanvasImage = vi.fn();

vi.mock("@/lib/canvas-image-storage", () => ({
  readCanvasImage: (...args: unknown[]) => readCanvasImage(...args),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  readCanvasImage.mockReset();
});

describe("CanvasImage", () => {
  it("renders a legacy data URL without touching IndexedDB", () => {
    render(
      <CanvasImage
        legacyImage="data:image/png;base64,legacy"
        alt="Legacy map"
      />,
    );
    expect(
      screen.getByRole("img", { name: "Legacy map" }).getAttribute("src"),
    ).toBe("data:image/png;base64,legacy");
    expect(readCanvasImage).not.toHaveBeenCalled();
  });

  it("owns and revokes the object URL for a stored Blob", async () => {
    readCanvasImage.mockResolvedValue(new Blob(["image"]));
    const createObjectURL = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:canvas");
    const revokeObjectURL = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => undefined);
    const rendered = render(
      <CanvasImage imageId="image-id" alt="Stored map" />,
    );

    await waitFor(() =>
      expect(
        screen.getByRole("img", { name: "Stored map" }).getAttribute("src"),
      ).toBe("blob:canvas"),
    );
    expect(createObjectURL).toHaveBeenCalledOnce();
    rendered.unmount();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:canvas");
  });

  it("revokes the previous Blob URL when the stored image changes", async () => {
    readCanvasImage.mockResolvedValue(new Blob(["image"]));
    vi.spyOn(URL, "createObjectURL")
      .mockReturnValueOnce("blob:first")
      .mockReturnValueOnce("blob:second");
    const revokeObjectURL = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => undefined);
    const rendered = render(
      <CanvasImage imageId="first" alt="Changing map" />,
    );
    await waitFor(() =>
      expect(
        screen.getByRole("img", { name: "Changing map" }).getAttribute("src"),
      ).toBe("blob:first"),
    );

    rendered.rerender(
      <CanvasImage imageId="second" alt="Changing map" />,
    );
    await waitFor(() =>
      expect(
        screen.getByRole("img", { name: "Changing map" }).getAttribute("src"),
      ).toBe("blob:second"),
    );
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:first");
  });

  it("renders nothing when the stored image is missing", async () => {
    readCanvasImage.mockResolvedValue(undefined);
    render(<CanvasImage imageId="missing" alt="Missing map" />);
    await waitFor(() => expect(readCanvasImage).toHaveBeenCalledOnce());
    expect(screen.queryByRole("img", { name: "Missing map" })).toBeNull();
  });
});

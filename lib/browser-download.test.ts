// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BrowserDownloadError,
  downloadFile,
  downloadJsonFile,
} from "@/lib/browser-download";

beforeEach(() => {
  vi.stubGlobal("URL", {
    ...URL,
    createObjectURL: vi.fn(() => "blob:download"),
    revokeObjectURL: vi.fn(),
  });
});

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("downloadJsonFile", () => {
  it("dispatches the owning filename and cleans up temporary objects", () => {
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    downloadJsonFile("brew.json", '{"ok":true}');

    expect(click).toHaveBeenCalledOnce();
    expect(URL.createObjectURL).toHaveBeenCalledOnce();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:download");
    expect(document.body.querySelector("a")).toBeNull();
  });

  it("revokes the object URL and reports a typed error when dispatch throws", () => {
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {
      throw new Error("blocked");
    });

    expect(() => downloadJsonFile("brew.json", "{}")).toThrow(
      BrowserDownloadError,
    );
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:download");
    expect(document.body.querySelector("a")).toBeNull();
  });
});

describe("downloadFile", () => {
  it("hands over a binary file and keeps nothing of it", () => {
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    downloadFile("aster-vale.pdf", new Uint8Array([37, 80, 68, 70]), "application/pdf");

    expect(click).toHaveBeenCalledOnce();
    const blob = vi.mocked(URL.createObjectURL).mock.calls[0][0] as Blob;
    expect(blob.type).toBe("application/pdf");
    expect(blob.size).toBe(4);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:download");
    expect(document.body.querySelector("a")).toBeNull();
  });
});

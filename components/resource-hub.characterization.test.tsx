// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ResourceHub } from "@/components/resource-hub";
import {
  adversaryFixture,
  backupFixture,
  canvasFixture,
  fixtureSource,
  savedBrewFixture,
} from "@/lib/resource-transfer/__fixtures__/portable-resources";
import { serializeBrew } from "@/lib/resource-transfer";
import type { SavedBrew } from "@/lib/storage";

const mocks = vi.hoisted(() => ({
  brews: [] as SavedBrew[],
  exportSession: vi.fn(),
  importSession: vi.fn(),
  remove: vi.fn(),
  save: vi.fn(),
  sessions: [] as Array<{
    id: string;
    name: string;
    createdAt: string;
    updatedAt: string;
  }>,
}));

vi.mock("@/lib/storage", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/storage")>();
  return {
    ...actual,
    useBrews: () => ({
      brews: mocks.brews,
      save: mocks.save,
      remove: mocks.remove,
    }),
  };
});

vi.mock("@/lib/canvas", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/canvas")>();
  return {
    ...actual,
    useCanvas: () => ({
      sessions: mocks.sessions,
      exportSession: mocks.exportSession,
      importSession: mocks.importSession,
    }),
  };
});

const jsonFile = (source: string, name = "resource.json") => {
  const file = new File([source], name, { type: "application/json" });
  Object.defineProperty(file, "text", {
    configurable: true,
    value: async () => source,
  });
  return file;
};

const dropFile = (file: File) => {
  fireEvent.drop(screen.getByRole("button", { name: "Import" }), {
    dataTransfer: { files: [file] },
  });
};

beforeEach(() => {
  mocks.brews = [];
  mocks.sessions = [];
  mocks.exportSession.mockReset();
  mocks.importSession.mockReset();
  mocks.remove.mockReset();
  mocks.save.mockReset();
  mocks.importSession.mockResolvedValue("imported-canvas");
  vi.stubGlobal("URL", {
    ...URL,
    createObjectURL: vi.fn(() => "blob:resource"),
    revokeObjectURL: vi.fn(),
  });
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("ResourceHub characterization", () => {
  it("imports an individual Brew as a collision-safe copy", async () => {
    mocks.brews = [savedBrewFixture];
    render(<ResourceHub />);

    dropFile(jsonFile(serializeBrew(adversaryFixture)));
    await waitFor(() => expect(mocks.save).toHaveBeenCalledOnce());
    const imported = mocks.save.mock.calls[0][0];
    expect(imported).not.toHaveProperty("id");
    expect(imported).toEqual(
      expect.objectContaining({
        data: expect.objectContaining({ name: "Lobo (2)" }),
      }),
    );
    expect(screen.getByRole("status").textContent).toContain("Imported item");
  });

  it("imports a Canvas, adds new embedded Brews, and reports missing images", async () => {
    const source = fixtureSource(canvasFixture);
    render(<ResourceHub />);

    dropFile(jsonFile(source, "crossing.json"));
    await waitFor(() =>
      expect(mocks.importSession).toHaveBeenCalledWith(source),
    );
    expect(mocks.save).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ name: "Lobo" }),
      }),
    );
    expect(screen.getByRole("status").textContent).toContain(
      "No image found (1)",
    );
  });

  it("does not rename or duplicate an embedded Canvas Brew", async () => {
    mocks.brews = [
      {
        ...savedBrewFixture,
        data: { ...savedBrewFixture.data, name: "LOBO" },
      },
    ];
    const source = fixtureSource(canvasFixture);
    render(<ResourceHub />);

    dropFile(jsonFile(source));
    await waitFor(() =>
      expect(mocks.importSession).toHaveBeenCalledWith(source),
    );
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("restores backup Brews by ID and imports Canvas sessions as copies", async () => {
    render(<ResourceHub />);

    dropFile(jsonFile(fixtureSource(backupFixture), "backup.json"));
    await waitFor(() =>
      expect(mocks.save).toHaveBeenCalledWith(savedBrewFixture),
    );
    expect(mocks.importSession).toHaveBeenCalledWith(
      fixtureSource(canvasFixture),
    );
    expect(screen.getByRole("status").textContent).toContain(
      "Backup restored",
    );
  });

  it("reports unsupported files and downloads templates with cleanup", async () => {
    const user = userEvent.setup();
    render(<ResourceHub />);

    dropFile(jsonFile("{}", "unknown.json"));
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toContain(
        "Unrecognized format",
      ),
    );

    await user.click(
      screen.getByRole("button", { name: "Adversary" }),
    );
    expect(URL.createObjectURL).toHaveBeenCalledOnce();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:resource");
  });
});

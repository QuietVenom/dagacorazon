// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BrewCreator } from "@/components/brew-creator";
import { schemas } from "@/lib/creators";
import {
  adversaryFixture,
  equipmentFixture,
  savedBrewFixture,
} from "@/lib/resource-transfer/__fixtures__/portable-resources";
import { serializeBrew } from "@/lib/resource-transfer";
import type { SavedBrew } from "@/lib/storage";

const mocks = vi.hoisted(() => ({
  addElement: vi.fn(),
  brews: [] as SavedBrew[],
  remove: vi.fn(),
  resources: [] as Array<{
    data: Record<string, string>;
    traits: typeof adversaryFixture.traits;
    effects: typeof equipmentFixture.effects;
    segments: typeof adversaryFixture.segments;
    trackers: typeof adversaryFixture.trackers;
    language: "en" | "es" | "pt-br";
    source: string;
  }>,
  save: vi.fn(),
  toPng: vi.fn(async () => "data:image/png;base64,image"),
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
    useCanvas: () => ({ addElement: mocks.addElement }),
  };
});

vi.mock("@/lib/use-resources", () => ({
  useResources: (_type: string, language: "en" | "es" | "pt-br") => ({
    resources: mocks.resources,
    availableLanguages: ["en", "es", "pt-br"],
    selectedLanguage: language,
    isLoading: false,
    error: undefined,
  }),
}));

vi.mock("html-to-image", () => ({ toPng: mocks.toPng }));

const schema = (id: "adversary" | "equipment") => {
  const value = schemas.find((candidate) => candidate.id === id);
  if (!value) throw new Error(`missing-schema:${id}`);
  return value;
};

const resource = (
  fixture: typeof adversaryFixture | typeof equipmentFixture,
  source: string,
) => ({
  data: fixture.data,
  traits: fixture.traits,
  effects: fixture.effects,
  segments: fixture.segments,
  trackers: fixture.trackers,
  language: fixture.language!,
  source,
});

const jsonFile = (source: string, name = "resource.json") => {
  const file = new File([source], name, { type: "application/json" });
  Object.defineProperty(file, "text", {
    configurable: true,
    value: async () => source,
  });
  return file;
};

beforeEach(() => {
  mocks.addElement.mockReset();
  mocks.remove.mockReset();
  mocks.save.mockReset();
  mocks.toPng.mockClear();
  mocks.brews = [];
  mocks.resources = [];
  mocks.save.mockImplementation((brew) => ({
    ...brew,
    id: brew.id ?? "new-brew",
    savedAt: "2026-07-29T00:00:00.000Z",
  }));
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

describe("BrewCreator characterization", () => {
  it("loads a saved Brew with its ID and updates it on save", async () => {
    mocks.brews = [savedBrewFixture];
    const user = userEvent.setup();
    render(<BrewCreator schema={schema("adversary")} />);

    await user.click(screen.getByRole("button", { name: /Library/ }));
    await user.click(screen.getByRole("button", { name: "Load" }));
    const name = screen.getByRole("textbox", {
      name: "Name",
    }) as HTMLInputElement;
    expect(name.value).toBe("Lobo");
    await user.clear(name);
    await user.type(name, "Lobo alfa");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(mocks.save).toHaveBeenLastCalledWith(
      expect.objectContaining({
        id: "saved-lobo",
        data: expect.objectContaining({ name: "Lobo alfa" }),
      }),
    );
  });

  it("starts official and portable resources as new drafts", async () => {
    mocks.resources = [resource(adversaryFixture, "SRD")];
    const user = userEvent.setup();
    const rendered = render(<BrewCreator schema={schema("adversary")} />);

    await user.selectOptions(screen.getByLabelText("Start from"), "0");
    expect(
      (screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement).value,
    ).toBe("Lobo");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(mocks.save).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: undefined }),
    );

    mocks.save.mockClear();
    const input = rendered.container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    await user.upload(input, jsonFile(serializeBrew(adversaryFixture)));
    await waitFor(() => {
      expect(
        (screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement)
          .value,
      ).toBe("Lobo");
    });
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(mocks.save).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: undefined }),
    );
  });

  it("preserves hidden equipment values and canonical enum data", async () => {
    mocks.resources = [resource(equipmentFixture, "SRD")];
    const user = userEvent.setup();
    render(<BrewCreator schema={schema("equipment")} />);

    await user.selectOptions(screen.getByLabelText("Start from"), "0");
    expect(
      (document.getElementById("field-trait") as HTMLSelectElement).value,
    ).toBe("Agility");
    await user.selectOptions(
      document.getElementById("field-category") as HTMLSelectElement,
      "Armor",
    );
    expect(document.getElementById("field-trait")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(mocks.save).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          category: "Armor",
          trait: "Agility",
          damage: "1d8+1",
        }),
      }),
    );
  });

  it("keeps content language independent and blocks invalid effects", async () => {
    mocks.resources = [
      resource(
        {
          ...equipmentFixture,
          effects: [
            {
              ...equipmentFixture.effects![0],
              id: "",
            },
          ],
        },
        "SRD",
      ),
    ];
    const user = userEvent.setup();
    render(<BrewCreator schema={schema("equipment")} />);

    await user.selectOptions(screen.getByLabelText("Start from"), "0");
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Content language" }),
      "en",
    );
    expect(
      (screen.getByRole("button", { name: "Save" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(
      screen
        .getAllByRole("alert")
        .some((alert) => alert.textContent?.includes("Correct this effect")),
    ).toBe(true);
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("exports JSON and sends the same derived draft to the Canvas", async () => {
    mocks.resources = [resource(adversaryFixture, "SRD")];
    const user = userEvent.setup();
    render(<BrewCreator schema={schema("adversary")} />);

    await user.selectOptions(screen.getByLabelText("Start from"), "0");
    await user.click(screen.getByRole("button", { name: "Export JSON" }));
    expect(URL.createObjectURL).toHaveBeenCalledOnce();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:resource");

    await user.click(screen.getByRole("button", { name: "Send to Table" }));
    expect(mocks.addElement).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: "statblock",
        name: "Lobo",
        statblock: expect.objectContaining({
          brewType: "adversary",
          data: adversaryFixture.data,
          language: "es",
        }),
      }),
    );
  });
});

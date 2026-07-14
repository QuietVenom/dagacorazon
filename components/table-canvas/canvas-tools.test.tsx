// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CanvasCatalogSections } from "@/components/table-canvas/canvas-catalog-sections";
import {
  CanvasToolsShell,
  CanvasToolsTrigger,
} from "@/components/table-canvas/canvas-tools-shell";
import { SelectedElementInspector } from "@/components/table-canvas/selected-element-inspector";
import type { CanvasElement } from "@/lib/types";

vi.mock("@/lib/use-canvas-catalog", () => ({
  useCanvasCatalog: () => ({
    adversaryBrews: [
      {
        id: "brew-wolf",
        type: "adversary",
        data: { name: "Workshop Wolf", tier: "1", role: "Skulk" },
        traits: [],
        segments: [],
        trackers: { health: false, countdown: true, token: false },
        language: "en",
      },
    ],
    colossusBrews: [],
    environmentBrews: [],
    equipmentBrews: [],
    officialAdversaries: [
      {
        data: { name: "Dire Wolf" },
        traits: [],
        segments: [],
        language: "en",
      },
    ],
    officialColossi: [
      {
        data: { name: "Titan" },
        traits: [],
        segments: [],
        language: "en",
      },
    ],
    officialEnvironments: [
      {
        data: { name: "Ruins" },
        traits: [],
        segments: [],
        language: "es",
      },
    ],
    officialEquipment: [
      {
        data: { name: "Sword" },
        traits: [],
        segments: [],
        language: "pt",
      },
    ],
    filteredOfficialEquipment: [
      {
        data: { name: "Sword" },
        traits: [],
        segments: [],
        language: "pt",
      },
    ],
    workshopBrews: [
      {
        id: "brew-wolf",
        type: "adversary",
        data: { name: "Workshop Wolf", tier: "1", role: "Skulk" },
        traits: [],
        segments: [],
        trackers: { health: false, countdown: true, token: false },
        language: "en",
      },
    ],
    workshopColossi: [],
    workshopEnvironments: [],
    workshopEquipment: [],
  }),
}));

afterEach(cleanup);

describe("Canvas tools", () => {
  it("mounts exactly one desktop panel or mobile sheet", () => {
    const props = {
      panelOpen: true,
      mobileToolsOpen: true,
      onPanelOpenChange: vi.fn(),
      onMobileToolsOpenChange: vi.fn(),
    };
    const rendered = render(
      <CanvasToolsShell {...props} isDesktop>
        <form aria-label="Canvas tools form" />
      </CanvasToolsShell>,
    );
    expect(screen.getAllByRole("complementary")).toHaveLength(1);
    expect(screen.getAllByRole("form")).toHaveLength(1);

    rendered.rerender(
      <CanvasToolsShell {...props} isDesktop={false}>
        <form aria-label="Canvas tools form" />
      </CanvasToolsShell>,
    );
    expect(screen.getAllByRole("complementary")).toHaveLength(1);
    expect(screen.getAllByRole("form")).toHaveLength(1);
  });

  it("exposes focused desktop and mobile open/close commands", async () => {
    const user = userEvent.setup();
    const onPanelOpenChange = vi.fn();
    const onMobileToolsOpenChange = vi.fn();
    const rendered = render(
      <CanvasToolsTrigger
        isDesktop
        panelOpen={false}
        mobileToolsOpen={false}
        onPanelOpenChange={onPanelOpenChange}
        onMobileToolsOpenChange={onMobileToolsOpenChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Show panel" }));
    expect(onPanelOpenChange).toHaveBeenCalledWith(true);

    rendered.rerender(
      <CanvasToolsTrigger
        isDesktop={false}
        panelOpen={false}
        mobileToolsOpen={false}
        onPanelOpenChange={onPanelOpenChange}
        onMobileToolsOpenChange={onMobileToolsOpenChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Tools" }));
    expect(onMobileToolsOpenChange).toHaveBeenCalledWith(true);
  });

  it("edits the selected token through focused inspector commands", async () => {
    const user = userEvent.setup();
    const patchElement = vi.fn();
    const setTokenType = vi.fn();
    const removeElement = vi.fn();
    const selected: CanvasElement = {
      id: "token",
      kind: "pc-token",
      name: "Hero",
      x: 0,
      y: 0,
    };
    render(
      <SelectedElementInspector
        selected={selected}
        patchElement={patchElement}
        setTokenType={setTokenType}
        removeElement={removeElement}
      />,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Name" }), {
      target: { value: "Scout" },
    });
    expect(patchElement).toHaveBeenLastCalledWith("token", { name: "Scout" });
    await user.click(screen.getByRole("button", { name: "Adversary" }));
    expect(setTokenType).toHaveBeenCalledWith("token", "adversary");
    await user.click(screen.getByRole("button", { name: "Remove" }));
    expect(removeElement).toHaveBeenCalledWith("token");
  });

  it("builds official adversary snapshots with bounded quantity", async () => {
    const user = userEvent.setup();
    const addStatblocks = vi.fn();
    render(<CanvasCatalogSections addStatblocks={addStatblocks} />);

    await user.click(screen.getByRole("button", { name: "Adversaries" }));
    expect(
      (screen.getAllByRole("button", { name: "Add to Table" })[0] as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Official adversary" }),
      "0",
    );
    await user.click(screen.getByRole("button", { name: "+" }));
    await user.click(screen.getByRole("button", { name: "+" }));
    await user.click(
      screen.getAllByRole("button", { name: "Add to Table" })[0],
    );

    expect(addStatblocks).toHaveBeenCalledWith(
      expect.objectContaining({
        brewType: "adversary",
        trackers: { health: true, countdown: true, token: true },
        language: "en",
      }),
      "Dire Wolf",
      3,
    );
  });

  it("preserves resource-specific tracker defaults and Workshop snapshots", async () => {
    const user = userEvent.setup();
    const addStatblocks = vi.fn();
    render(<CanvasCatalogSections addStatblocks={addStatblocks} />);

    await user.click(screen.getByRole("button", { name: "Adversaries" }));
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Your adversaries" }),
      "brew-wolf",
    );
    const adversarySection = screen
      .getByRole("button", { name: "Adversaries" })
      .parentElement!;
    const adversaryAddButtons = within(adversarySection).getAllByRole(
      "button",
      { name: "Add to Table" },
    );
    await user.click(adversaryAddButtons[adversaryAddButtons.length - 1]);
    expect(addStatblocks).toHaveBeenLastCalledWith(
      expect.objectContaining({
        brewType: "adversary",
        trackers: { health: false, countdown: true, token: false },
      }),
      "Workshop Wolf",
      1,
    );

    await user.click(screen.getByRole("button", { name: "Colossi" }));
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Official colossus" }),
      "0",
    );
    const colossusSection = screen
      .getByRole("button", { name: "Colossi" })
      .parentElement!;
    await user.click(
      within(colossusSection).getByRole("button", {
        name: "Add to Table",
      }),
    );
    expect(addStatblocks).toHaveBeenLastCalledWith(
      expect.objectContaining({
        brewType: "colossus",
        trackers: { health: true, countdown: true, token: true },
      }),
      "Titan",
      1,
    );

    await user.click(screen.getByRole("button", { name: "Environments" }));
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Official environment" }),
      "0",
    );
    const environmentSection = screen
      .getByRole("button", { name: "Environments" })
      .parentElement!;
    await user.click(
      within(environmentSection).getByRole("button", {
        name: "Add to Table",
      }),
    );
    expect(addStatblocks).toHaveBeenLastCalledWith(
      expect.objectContaining({
        brewType: "environment",
        language: "es",
        trackers: { health: true, countdown: true, token: true },
      }),
      "Ruins",
      1,
    );

    await user.click(screen.getByRole("button", { name: "Equipment" }));
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Official equipment" }),
      "0",
    );
    const equipmentSection = screen
      .getByRole("button", { name: "Equipment" })
      .parentElement!;
    const category = within(equipmentSection).getByRole("combobox", {
      name: "All categories",
    });
    const categoryOptions = within(category).getAllByRole("option");
    await user.selectOptions(category, (categoryOptions[1] as HTMLOptionElement).value);
    expect(
      (
        within(equipmentSection).getByRole("button", {
          name: "Add to Table",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Official equipment" }),
      "0",
    );
    await user.click(
      within(equipmentSection).getByRole("button", {
        name: "Add to Table",
      }),
    );
    expect(addStatblocks).toHaveBeenLastCalledWith(
      expect.objectContaining({
        brewType: "equipment",
        language: "pt",
        trackers: { health: false, countdown: false, token: false },
      }),
      "Sword",
      1,
    );
  });
});

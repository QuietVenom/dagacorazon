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
import { TableCanvas } from "@/components/table-canvas";
import {
  CANVAS_SESSIONS_KEY,
  canvasSessionKey,
} from "@/lib/canvas-storage";
import type { CanvasElement } from "@/lib/types";

vi.mock("@/lib/use-canvas-catalog", () => ({
  useCanvasCatalog: () => ({
    adversaryBrews: [],
    colossusBrews: [],
    environmentBrews: [],
    equipmentBrews: [],
    officialAdversaries: [],
    officialColossi: [],
    officialEnvironments: [],
    officialEquipment: [],
    filteredOfficialEquipment: [],
    workshopBrews: [],
    workshopColossi: [],
    workshopEnvironments: [],
    workshopEquipment: [],
  }),
}));

const sessionKey = canvasSessionKey("main");

function storedElements() {
  return JSON.parse(localStorage.getItem(sessionKey) ?? "[]") as CanvasElement[];
}

beforeEach(() => {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
  localStorage.clear();
  localStorage.setItem(
    CANVAS_SESSIONS_KEY,
    JSON.stringify({
      activeSessionId: "main",
      sessions: [
        {
          id: "main",
          name: "Main",
          createdAt: "2026-07-28T00:00:00.000Z",
          updatedAt: "2026-07-28T00:00:00.000Z",
        },
      ],
    }),
  );
  localStorage.setItem(
    sessionKey,
    JSON.stringify([
      {
        id: "counter",
        kind: "counter",
        name: "Rounds",
        x: 20,
        y: 20,
        count: 0,
      },
      {
        id: "note",
        kind: "note",
        name: "Clues",
        x: 250,
        y: 20,
        threads: [],
      },
    ]),
  );
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("TableCanvas public composition", () => {
  it("corrects counters rapidly and persists opaque note threads", async () => {
    const user = userEvent.setup();
    render(<TableCanvas />);

    const increment = screen.getByRole("button", { name: "Counter: +" });
    await user.click(increment);
    await user.click(increment);
    await user.click(increment);
    await waitFor(() =>
      expect(
        storedElements().find((element) => element.id === "counter")?.count,
      ).toBe(3),
    );

    await user.click(screen.getByRole("button", { name: "Add thread" }));
    const thread = screen.getByRole("textbox", {
      name: "Write an entry…",
    });
    fireEvent.change(thread, { target: { value: "<opaque>&text" } });
    await waitFor(() =>
      expect(
        storedElements().find((element) => element.id === "note")?.threads?.[0]
          .text,
      ).toBe("<opaque>&text"),
    );
  });

  it("does not delete a selected element while editing a text field", async () => {
    render(<TableCanvas />);
    const input = screen.getByRole("textbox", { name: "Counter name" });
    const card = input.closest(".absolute");
    const handle = card?.firstElementChild;
    expect(handle).toBeTruthy();
    fireEvent.pointerDown(handle!, {
      pointerId: 1,
      clientX: 20,
      clientY: 20,
    });

    input.focus();
    fireEvent.keyDown(input, { key: "Backspace" });
    expect(storedElements().some((element) => element.id === "counter")).toBe(
      true,
    );

    fireEvent.keyDown(document.body, { key: "Delete" });
    await waitFor(() =>
      expect(
        storedElements().some((element) => element.id === "counter"),
      ).toBe(false),
    );
  });
});

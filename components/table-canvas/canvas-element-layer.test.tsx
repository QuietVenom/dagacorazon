// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { CanvasElementLayer } from "@/components/table-canvas/canvas-element-layer";
import {
  canvasElementsFixture,
  createCanvasCommandSpies,
} from "@/components/table-canvas/test/fixtures";

const copy = {
  remove: "Remove",
  resizeImage: "Resize image",
  counter: "Counter",
  counterName: "Counter name",
  note: "Note",
  noteName: "Note title",
  addThread: "Add thread",
  emptyThreads: "No threads",
  threadPlaceholder: "Write an entry",
};

afterEach(cleanup);

describe("CanvasElementLayer", () => {
  it("dispatches counter and selected-element corrections through commands", async () => {
    const user = userEvent.setup();
    const commands = createCanvasCommandSpies();
    render(
      <CanvasElementLayer
        elements={canvasElementsFixture.filter(
          (element) => element.id === "counter",
        )}
        selectedId="counter"
        positionOf={(element) => element}
        imageWidthOf={() => 560}
        imageLeftOf={() => 0}
        formatThreadDate={(value) => value}
        copy={copy}
        commands={commands}
      />,
    );
    const increment = screen.getByRole("button", {
      name: "Counter: +",
    });
    await user.click(increment);
    await user.click(increment);
    expect(commands.adjustCount).toHaveBeenNthCalledWith(
      1,
      "counter",
      1,
    );
    expect(commands.adjustCount).toHaveBeenNthCalledWith(
      2,
      "counter",
      1,
    );
    await user.clear(screen.getByPlaceholderText("Counter name"));
    await user.type(screen.getByPlaceholderText("Counter name"), "Turns");
    expect(commands.patch).toHaveBeenLastCalledWith("counter", {
      name: expect.any(String),
    });
  });

  it("preserves note thread identity and delegates opaque text edits", async () => {
    const user = userEvent.setup();
    const commands = createCanvasCommandSpies();
    render(
      <CanvasElementLayer
        elements={canvasElementsFixture.filter(
          (element) => element.id === "note",
        )}
        selectedId="note"
        positionOf={(element) => element}
        imageWidthOf={() => 560}
        imageLeftOf={() => 0}
        formatThreadDate={() => "July 28"}
        copy={copy}
        commands={commands}
      />,
    );
    expect(screen.getByText("July 28")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Add thread" }));
    expect(commands.addThread).toHaveBeenCalledWith("note");
    await user.clear(screen.getByPlaceholderText("Write an entry"));
    await user.type(screen.getByPlaceholderText("Write an entry"), "Secret");
    expect(commands.updateThread).toHaveBeenLastCalledWith(
      "note",
      "thread",
      expect.any(String),
    );
  });

  it("renders canonical token and statblock kinds without changing snapshots", () => {
    const commands = createCanvasCommandSpies();
    const elements = canvasElementsFixture.filter((element) =>
      ["pc", "statblock"].includes(element.id),
    );
    const snapshots = elements.map((element) => element.statblock);
    render(
      <CanvasElementLayer
        elements={elements}
        selectedId={null}
        positionOf={(element) => element}
        imageWidthOf={() => 560}
        imageLeftOf={() => 0}
        formatThreadDate={(value) => value}
        copy={copy}
        commands={commands}
      />,
    );
    expect(screen.getByRole("button", { name: "Hero" })).toBeTruthy();
    expect(screen.getAllByText("Dire Wolf").length).toBeGreaterThan(0);
    expect(elements.map((element) => element.statblock)).toEqual(snapshots);
  });
});

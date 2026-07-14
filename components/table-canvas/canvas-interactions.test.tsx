// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { useCanvasInteractions } from "@/lib/use-canvas-interactions";
import type { CanvasRangeMeasurement } from "@/lib/canvas-range";
import type { CanvasElement } from "@/lib/types";

afterEach(cleanup);

function InteractionHarness() {
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 });
  const [selection, setSelection] = useState<string | null>(null);
  const [rulerActive, setRulerActive] = useState(false);
  const [measurement, setMeasurement] =
    useState<CanvasRangeMeasurement | null>(null);
  const [elements, setElements] = useState<CanvasElement[]>([
    {
      id: "token",
      kind: "pc-token",
      name: "Hero",
      x: 0,
      y: 0,
    },
    {
      id: "image",
      kind: "image",
      name: "Map",
      x: 100,
      y: 100,
      imageWidth: 400,
    },
  ]);
  const stageRef = useRef<HTMLDivElement>(null);
  const interactions = useCanvasInteractions({
    stageRef,
    view,
    setView,
    rulerActive,
    snapToGrid: false,
    setSelection,
    setRangeMeasurement: setMeasurement,
    setElements,
  });
  const token = elements[0];
  const image = elements[1];

  return (
    <>
      <button type="button" onClick={() => setRulerActive(true)}>
        Ruler on
      </button>
      <button
        type="button"
        onClick={interactions.resetCanvasInteraction}
      >
        Reset
      </button>
      <output aria-label="view">{`${view.x},${view.y},${view.scale}`}</output>
      <output aria-label="token">{`${token.x},${token.y}`}</output>
      <output aria-label="image">{`${image.x},${image.imageWidth}`}</output>
      <output aria-label="selection">{selection ?? "none"}</output>
      <output aria-label="measurement">
        {measurement
          ? `${measurement.start.x},${measurement.start.y}:${measurement.end.x},${measurement.end.y}`
          : "none"}
      </output>
      <div
        ref={stageRef}
        data-testid="stage"
        onPointerDown={interactions.onPointerDownStage}
        onPointerMove={interactions.onPointerMove}
        onPointerUp={interactions.onPointerUp}
        onPointerCancel={interactions.onPointerCancel}
      >
        <button
          type="button"
          onPointerDown={(event) =>
            interactions.onPointerDownElement(event, token)
          }
        >
          Hero
        </button>
        <button
          type="button"
          onPointerDown={(event) =>
            interactions.onPointerDownImageResize(event, image)
          }
          onKeyDown={(event) =>
            interactions.onKeyDownImageResize(event, image)
          }
        >
          Resize map
        </button>
      </div>
    </>
  );
}

describe("Canvas interaction controller", () => {
  it("pans the stage and commits an element drag only on pointer up", () => {
    render(<InteractionHarness />);
    const stage = screen.getByTestId("stage");
    fireEvent.pointerDown(stage, {
      pointerId: 1,
      clientX: 10,
      clientY: 10,
    });
    fireEvent.pointerMove(stage, {
      pointerId: 1,
      clientX: 30,
      clientY: 40,
    });
    expect(screen.getByLabelText("view").textContent).toBe("20,30,1");
    fireEvent.pointerUp(stage, { pointerId: 1 });

    const token = screen.getByRole("button", { name: "Hero" });
    fireEvent.pointerDown(token, {
      pointerId: 2,
      clientX: 0,
      clientY: 0,
    });
    fireEvent.pointerMove(stage, {
      pointerId: 2,
      clientX: 25,
      clientY: 15,
    });
    expect(screen.getByLabelText("token").textContent).toBe("0,0");
    fireEvent.pointerUp(stage, { pointerId: 2 });
    expect(screen.getByLabelText("token").textContent).toBe("25,15");
  });

  it("rolls back a pending drag on pointer cancellation", () => {
    render(<InteractionHarness />);
    const stage = screen.getByTestId("stage");
    const token = screen.getByRole("button", { name: "Hero" });
    fireEvent.pointerDown(token, {
      pointerId: 1,
      clientX: 0,
      clientY: 0,
    });
    fireEvent.pointerMove(stage, {
      pointerId: 1,
      clientX: 40,
      clientY: 40,
    });
    fireEvent.pointerCancel(stage, { pointerId: 1 });
    expect(screen.getByLabelText("token").textContent).toBe("0,0");
  });

  it("gives the ruler priority and clears it through controller reset", () => {
    render(<InteractionHarness />);
    fireEvent.click(screen.getByRole("button", { name: "Ruler on" }));
    const stage = screen.getByTestId("stage");
    fireEvent.pointerDown(stage, {
      pointerId: 1,
      clientX: 10,
      clientY: 10,
    });
    fireEvent.pointerMove(stage, {
      pointerId: 1,
      clientX: 40,
      clientY: 40,
    });
    expect(screen.getByLabelText("view").textContent).toBe("0,0,1");
    expect(screen.getByLabelText("measurement").textContent).not.toBe(
      "none",
    );
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByLabelText("measurement").textContent).toBe("none");
  });

  it("lets a two-pointer pinch replace an in-progress single-pointer gesture", () => {
    render(<InteractionHarness />);
    const stage = screen.getByTestId("stage");
    const token = screen.getByRole("button", { name: "Hero" });
    fireEvent.pointerDown(token, {
      pointerId: 1,
      clientX: 0,
      clientY: 0,
    });
    fireEvent.pointerDown(stage, {
      pointerId: 2,
      clientX: 100,
      clientY: 0,
    });
    fireEvent.pointerMove(stage, {
      pointerId: 2,
      clientX: 200,
      clientY: 0,
    });
    expect(screen.getByLabelText("view").textContent).toContain(",2");
    fireEvent.pointerUp(stage, { pointerId: 2 });
    fireEvent.pointerUp(stage, { pointerId: 1 });
    expect(screen.getByLabelText("token").textContent).toBe("0,0");
  });

  it("drops all transient work when the session controller is reset", () => {
    render(<InteractionHarness />);
    const stage = screen.getByTestId("stage");
    const token = screen.getByRole("button", { name: "Hero" });
    fireEvent.pointerDown(token, {
      pointerId: 7,
      clientX: 0,
      clientY: 0,
    });
    fireEvent.pointerMove(stage, {
      pointerId: 7,
      clientX: 80,
      clientY: 40,
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    fireEvent.pointerUp(stage, { pointerId: 7 });
    expect(screen.getByLabelText("token").textContent).toBe("0,0");
    expect(screen.getByLabelText("selection").textContent).toBe("token");
  });

  it("commits image resize previews and supports keyboard correction", () => {
    render(<InteractionHarness />);
    const stage = screen.getByTestId("stage");
    const resize = screen.getByRole("button", { name: "Resize map" });
    fireEvent.pointerDown(resize, {
      pointerId: 8,
      clientX: 400,
      clientY: 100,
    });
    fireEvent.pointerMove(stage, {
      pointerId: 8,
      clientX: 500,
      clientY: 100,
    });
    expect(screen.getByLabelText("image").textContent).toBe("100,400");
    fireEvent.pointerUp(stage, { pointerId: 8 });
    expect(screen.getByLabelText("image").textContent).toBe("150,500");

    fireEvent.keyDown(resize, { key: "ArrowRight" });
    expect(screen.getByLabelText("image").textContent).toBe("160,520");
  });
});

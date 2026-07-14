import { describe, expect, it } from "vitest";
import {
  DEFAULT_IMAGE_WIDTH,
  MAX_CANVAS_SCALE,
  MAX_IMAGE_WIDTH,
  MIN_CANVAS_SCALE,
  MIN_IMAGE_WIDTH,
  anchoredZoom,
  canvasStageCenter,
  clampCanvasScale,
  clampImageWidth,
  imageLeftFromCenter,
  pinchZoom,
  resizeImageByKeyboard,
  screenToSnappedWorld,
  snapCoordinate,
  transientPosition,
  wheelZoom,
} from "@/lib/canvas-geometry";

describe("Canvas geometry", () => {
  it("clamps scale and image width to the supported bounds", () => {
    expect(clampCanvasScale(0)).toBe(MIN_CANVAS_SCALE);
    expect(clampCanvasScale(8)).toBe(MAX_CANVAS_SCALE);
    expect(clampImageWidth(0)).toBe(MIN_IMAGE_WIDTH);
    expect(clampImageWidth(9000)).toBe(MAX_IMAGE_WIDTH);
  });

  it("converts screen coordinates and snaps them to the Canvas grid", () => {
    expect(
      screenToSnappedWorld(
        170,
        130,
        { left: 10, top: 10 },
        { x: 40, y: 20, scale: 2 },
      ),
    ).toEqual({ x: 56, y: 56 });
    expect(snapCoordinate(41, false)).toBe(41);
  });

  it("resolves stage center and transient positions without mutation", () => {
    expect(
      canvasStageCenter(
        { width: 800, height: 600 },
        { x: 100, y: 50, scale: 2 },
      ),
    ).toEqual({ x: 150, y: 125 });
    expect(transientPosition({ x: 10, y: 20 }, { dx: 4, dy: -2 })).toEqual({
      x: 14,
      y: 18,
    });
  });

  it("keeps cursor-anchored zoom on the same world point", () => {
    const view = { x: 20, y: 30, scale: 1 };
    const next = anchoredZoom(view, 120, 130, 2);
    expect(next).toEqual({ x: -80, y: -70, scale: 2 });
    expect(wheelZoom(view, 120, 130, 1000, 0, 800).scale).toBeLessThan(1);
  });

  it("keeps the original pinch midpoint anchored and follows the fingers", () => {
    const next = pinchZoom(
      {
        startDistance: 100,
        startScale: 1,
        startView: { x: 0, y: 0, scale: 1 },
        startMidpoint: { x: 150, y: 100 },
      },
      200,
      { x: 170, y: 120 },
      { left: 10, top: 20 },
    );
    expect(next).toEqual({ x: -120, y: -60, scale: 2 });
  });

  it("handles a degenerate pinch distance deterministically", () => {
    expect(
      pinchZoom(
        {
          startDistance: 0,
          startScale: 1,
          startView: { x: 0, y: 0, scale: 1 },
          startMidpoint: { x: 0, y: 0 },
        },
        0,
        { x: 0, y: 0 },
        { left: 0, top: 0 },
      ).scale,
    ).toBe(MIN_CANVAS_SCALE);
  });

  it("resizes around the current center using normal and accelerated steps", () => {
    expect(resizeImageByKeyboard(200, 560, 1)).toEqual({
      x: 210,
      width: 580,
    });
    expect(resizeImageByKeyboard(200, MIN_IMAGE_WIDTH, -1)).toEqual({
      x: 200,
      width: MIN_IMAGE_WIDTH,
    });
    expect(resizeImageByKeyboard(200, DEFAULT_IMAGE_WIDTH, 1, true)).toEqual({
      x: 250,
      width: 660,
    });
    expect(imageLeftFromCenter(200, 560, 660)).toBe(-80);
  });
});

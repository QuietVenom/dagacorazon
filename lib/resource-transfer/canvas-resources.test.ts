import { describe, expect, it } from "vitest";
import {
  countMissingCanvasImages,
  extractCanvasBrews,
} from "@/lib/resource-transfer/canvas-resources";
import {
  adversaryFixture,
  canvasFixture,
  fixtureSource,
} from "@/lib/resource-transfer/__fixtures__/portable-resources";

describe("Canvas resource inspection", () => {
  it("extracts canonical embedded Brews without changing the source", () => {
    const source = fixtureSource(canvasFixture);
    expect(extractCanvasBrews(source)).toEqual([
      { name: "Lobo", payload: adversaryFixture },
    ]);
    expect(fixtureSource(canvasFixture)).toBe(source);
  });

  it("counts missing image-bearing elements", () => {
    expect(countMissingCanvasImages(fixtureSource(canvasFixture))).toBe(1);
  });

  it("returns empty inspection results for invalid sources", () => {
    expect(extractCanvasBrews("not-json")).toEqual([]);
    expect(extractCanvasBrews("{}")).toEqual([]);
    expect(countMissingCanvasImages("not-json")).toBe(0);
    expect(countMissingCanvasImages("{}")).toBe(0);
  });
});

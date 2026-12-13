import { describe, expect, it } from "vitest";
import { dropZoneProps, edgeScrollSpeed } from "@/lib/use-pointer-drag";

describe("edgeScrollSpeed", () => {
  it("is still away from the edges", () => {
    expect(edgeScrollSpeed(300, 100, 600)).toBe(0);
  });

  it("scrolls up near the top and down near the bottom, faster closer in", () => {
    expect(edgeScrollSpeed(150, 100, 600)).toBeLessThan(0);
    expect(edgeScrollSpeed(105, 100, 600)).toBeLessThan(edgeScrollSpeed(150, 100, 600));
    expect(edgeScrollSpeed(560, 100, 600)).toBeGreaterThan(0);
    expect(edgeScrollSpeed(598, 100, 600)).toBeGreaterThan(edgeScrollSpeed(560, 100, 600));
  });

  it("stays at its top speed past the edge and off in a list too short for edges", () => {
    expect(edgeScrollSpeed(-40, 100, 600)).toBe(edgeScrollSpeed(100, 100, 600));
    expect(edgeScrollSpeed(120, 100, 180)).toBe(0);
  });
});

describe("dropZoneProps", () => {
  it("names the zone on the element", () => {
    expect(dropZoneProps("vault")).toEqual({ "data-drop-zone": "vault" });
  });
});

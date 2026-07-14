import { describe, expect, it } from "vitest";
import {
  planCanvasEmbeddedBrews,
  planIndividualBrewCopy,
  planResourceImport,
} from "@/lib/resource-import-planning";
import {
  adversaryFixture,
  canvasFixture,
} from "@/lib/resource-transfer/__fixtures__/portable-resources";

describe("resource import planning", () => {
  it("creates case-insensitive individual copies without retaining identity", () => {
    const copy = planIndividualBrewCopy(adversaryFixture, [
      { ...adversaryFixture, id: "one", savedAt: "", data: { ...adversaryFixture.data, name: "lobo" } },
      { ...adversaryFixture, id: "two", savedAt: "", data: { ...adversaryFixture.data, name: "Lobo (2)" } },
    ]);
    expect(copy.data.name).toBe("Lobo (3)");
    expect(copy).not.toHaveProperty("id");
  });

  it("deduplicates Canvas embedded Brews by type and name", () => {
    expect(planCanvasEmbeddedBrews(JSON.stringify(canvasFixture), [
      { ...adversaryFixture, id: "one", savedAt: "" },
    ])).toEqual([]);
  });

  it("preserves backup Brew identities for replacement and Canvas sources as copies", () => {
    const backup = planResourceImport(
      { kind: "backup", brews: [{ ...adversaryFixture, id: "stable", savedAt: "" }], sessions: ["{}"], characters: [] },
      [],
    );
    expect(backup).toMatchObject({ kind: "backup", brews: [{ id: "stable" }] });

    const canvas = planResourceImport(
      { kind: "canvas", source: JSON.stringify(canvasFixture), name: "Scene", missingImages: 1 },
      [],
    );
    expect(canvas).toMatchObject({ kind: "canvas", name: "Scene", missingImages: 1 });
  });
});

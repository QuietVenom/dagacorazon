import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CARD_DEFINITIONS, isHopeFeature } from "@/lib/card-catalog";

describe("isHopeFeature", () => {
  it("finds exactly one Hope Feature on every class", () => {
    const counts = CARD_DEFINITIONS.filter((card) => card.family === "class").map(
      (card) => [card.id, card.features.filter((feature) => isHopeFeature(feature.id)).length],
    );
    expect(counts.length).toBeGreaterThan(0);
    expect(counts.filter(([, count]) => count !== 1)).toEqual([]);
  });

  it("is the one place that reads the prefix of a Hope Feature's ID", () => {
    const files = (directory: string): string[] =>
      readdirSync(directory).flatMap((entry) => {
        const full = path.join(directory, entry);
        if (statSync(full).isDirectory()) return files(full);
        return /\.tsx?$/.test(entry) && !/\.test\.tsx?$/.test(entry) ? [full] : [];
      });
    const offenders = ["lib", "components", "app"]
      .flatMap(files)
      .filter((file) => file !== "lib/card-catalog.ts")
      .filter((file) => /startsWith\(\s*["'`]hope-/.test(readFileSync(file, "utf8")));
    expect(offenders).toEqual([]);
  });
});

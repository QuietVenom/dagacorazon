import { describe, expect, it } from "vitest";
import { buildBackup } from "@/lib/resource-transfer/backups";
import { detectResource } from "@/lib/resource-transfer/detection";
import {
  canvasFixture,
  savedBrewFixture,
} from "@/lib/resource-transfer/__fixtures__/portable-resources";

describe("full backup contract", () => {
  it("keeps version 1, saved IDs, and Canvas documents", () => {
    const source = buildBackup([savedBrewFixture], [canvasFixture]);
    const parsed = JSON.parse(source);
    expect(parsed).toMatchObject({
      format: "dagacorazon-backup",
      version: 1,
      brews: [savedBrewFixture],
      sessions: [canvasFixture],
    });
    const detected = detectResource(source);
    expect(detected.kind).toBe("backup");
    if (detected.kind === "backup") {
      expect(detected.brews[0].id).toBe("saved-lobo");
      expect(detected.sessions).toEqual([JSON.stringify(canvasFixture)]);
    }
  });

  it("rejects unsupported backup versions", () => {
    expect(() =>
      detectResource(
        JSON.stringify({
          format: "dagacorazon-backup",
          version: 2,
          brews: [],
          sessions: [],
        }),
      ),
    ).toThrowError("unsupported-version");
  });
});

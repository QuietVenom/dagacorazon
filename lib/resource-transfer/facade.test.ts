import { describe, expect, it } from "vitest";
import * as transfer from "@/lib/resource-transfer";

describe("resource-transfer public facade", () => {
  it("retains every established runtime export", () => {
    expect(Object.keys(transfer).sort()).toEqual(
      [
        "BACKUP_FORMAT",
        "BREW_FORMAT",
        "BREW_TYPES",
        "BREW_VERSION",
        "CANVAS_FORMAT",
        "brewName",
        "buildBackup",
        "countMissingCanvasImages",
        "detectResource",
        "emptyBrewTemplate",
        "extractCanvasBrews",
        "resourceCodecs",
        "sanitizeBrew",
        "sanitizeBrewPayload",
        "serializeBrew",
      ].sort(),
    );
  });
});

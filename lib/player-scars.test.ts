import { describe, expect, it } from "vitest";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import {
  PLAYER_CHARACTER_REFERENCE_RECORD,
  projectPlayerCharacterRecord,
  validatePlayerCharacterRecord,
} from "@/lib/player-character-record";
import { upgradePlayerCharacterRecordV16 } from "@/lib/player-character-record-upgrade";
import { resolvePlayerCharacterStats } from "@/lib/player-character";
import { SCAR_LIMIT, clampScars, isScarCount } from "@/lib/player-scars";

const context = { equipment: equipmentDefinitions };
const withScars = (scars: number) => ({
  ...structuredClone(PLAYER_CHARACTER_REFERENCE_RECORD),
  scars,
});
const project = (scars: number) =>
  projectPlayerCharacterRecord(withScars(scars), "en", context).character;

describe("scars", () => {
  it("lowers the Hope maximum by one for each scar", () => {
    expect(resolvePlayerCharacterStats(project(0)).maxHope.value).toBe(6);
    expect(resolvePlayerCharacterStats(project(2)).maxHope.value).toBe(4);
    expect(resolvePlayerCharacterStats(project(SCAR_LIMIT)).maxHope.value).toBe(0);
  });

  it("names the scars as a part of the Hope base", () => {
    expect(project(0).baseStatParts?.maxHope).toEqual([{ kind: "start", value: 6 }]);
    expect(project(2).baseStatParts?.maxHope).toEqual([
      { kind: "start", value: 6 },
      { kind: "scars", value: -2 },
    ]);
  });

  it("accepts only a whole count within the Hope slots", () => {
    expect(isScarCount(0)).toBe(true);
    expect(isScarCount(SCAR_LIMIT)).toBe(true);
    expect(isScarCount(SCAR_LIMIT + 1)).toBe(false);
    expect(isScarCount(1.5)).toBe(false);
    expect(clampScars(-3)).toBe(0);
    expect(clampScars(99)).toBe(SCAR_LIMIT);
    expect(() => validatePlayerCharacterRecord(withScars(SCAR_LIMIT + 1))).toThrow();
  });

  it("gives a version 16 record no scars", () => {
    const { scars: _scars, ...rest } = withScars(3);
    void _scars;
    const upgraded = upgradePlayerCharacterRecordV16({ ...rest, schemaVersion: 16 }) as {
      schemaVersion: number;
      scars: number;
    };
    expect(upgraded.schemaVersion).toBe(17);
    expect(upgraded.scars).toBe(0);
  });

  it("lists each level that raised a base value", () => {
    const parts = project(0).baseStatParts ?? {};
    // Proficiency: 1, plus the achievements of the levels reached.
    const reached = [2, 5, 8].filter(
      (level) => PLAYER_CHARACTER_REFERENCE_RECORD.level >= level,
    );
    expect(parts.proficiency?.[0]).toEqual({ kind: "start", value: 1 });
    expect(
      parts.proficiency?.filter((part) => part.kind === "level").length,
    ).toBeGreaterThanOrEqual(reached.length);
    expect(parts.evasion?.[0].kind).toBe("class");
    expect(parts.agility?.[0].kind).toBe("creation");
  });
});

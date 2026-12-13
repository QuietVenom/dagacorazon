import { describe, expect, it } from "vitest";
import { deriveActiveCardModifiers } from "@/lib/card-runtime";
import { alwaysCard, character } from "@/lib/card-runtime-test-helpers";
import { setPlayerCondition } from "@/lib/player-conditions";
import {
  PLAYER_CHARACTER_RECORD_VERSION,
  createEmptyPlayerCharacterRecord,
  projectPlayerCharacterRecord,
  validatePlayerCharacterRecord,
} from "@/lib/player-character-record";
import { upgradePlayerCharacterRecord } from "@/lib/player-character-record-upgrade";
import { planCharacterImport } from "@/lib/player-character-transfer";

describe("player conditions", () => {
  it("keeps the canonical order and each condition once", () => {
    expect(setPlayerCondition(["vulnerable"], "hidden", true)).toEqual(["hidden", "vulnerable"]);
    expect(setPlayerCondition(["hidden", "vulnerable"], "hidden", true)).toEqual(["hidden", "vulnerable"]);
    expect(setPlayerCondition(["hidden", "vulnerable"], "vulnerable", false)).toEqual(["hidden"]);
  });

  it("starts a record with none and projects them to the Sheet", () => {
    const record = createEmptyPlayerCharacterRecord({});
    expect(record.conditions).toEqual([]);
    const projected = projectPlayerCharacterRecord({ ...record, conditions: ["restrained"] }, "en");
    expect(projected.character.conditions).toEqual(["restrained"]);
  });

  it("rejects a condition the SRD does not define, and a repeated one", () => {
    const record = createEmptyPlayerCharacterRecord({});
    for (const conditions of [["stunned"], ["hidden", "hidden"], "hidden"]) {
      expect(() => validatePlayerCharacterRecord({ ...record, conditions })).toThrow(
        "invalid-character-record",
      );
    }
  });

  it("upgrades a version 15 record with no condition set", () => {
    const rest: Record<string, unknown> = { ...createEmptyPlayerCharacterRecord({}) };
    delete rest.conditions;
    const upgraded = upgradePlayerCharacterRecord({ ...rest, schemaVersion: 15 }) as {
      schemaVersion: number;
      conditions: unknown;
    };
    expect(upgraded.schemaVersion).toBe(PLAYER_CHARACTER_RECORD_VERSION);
    expect(upgraded.conditions).toEqual([]);
  });

  it("repairs a loaded file's conditions to the known ones", () => {
    const record = createEmptyPlayerCharacterRecord({});
    const repaired = planCharacterImport({
      ...record,
      conditions: ["vulnerable", "stunned", "vulnerable"],
    });
    expect(repaired.record.conditions).toEqual(["vulnerable"]);
    expect(repaired.report).toContainEqual(
      expect.objectContaining({ kind: "mark-clamped", path: "conditions" }),
    );
  });

  it("adds Adrenaline's Level to damage only while Vulnerable is on", () => {
    const card = alwaysCard("subclass.rogue.nightwalker.specialization");
    const damage = (conditions: Array<"vulnerable" | "hidden">) =>
      deriveActiveCardModifiers({ ...character(), conditions }, [card]).filter(
        (modifier) => modifier.stat === "damageRolls",
      );
    expect(damage([])).toEqual([]);
    expect(damage(["hidden"])).toEqual([]);
    expect(damage(["vulnerable"])).toEqual([
      expect.objectContaining({ stat: "damageRolls", value: character().baseStats.level }),
    ]);
  });
});

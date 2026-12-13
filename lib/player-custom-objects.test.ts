import { describe, expect, it } from "vitest";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import {
  PLAYER_CHARACTER_REFERENCE_RECORD,
  projectPlayerCharacterRecord,
  validatePlayerCharacterRecord,
} from "@/lib/player-character-record";
import { upgradePlayerCharacterRecordV17 } from "@/lib/player-character-record-upgrade";
import { planCharacterImport } from "@/lib/player-character-transfer";
import {
  CUSTOM_OBJECT_LIMIT,
  CUSTOM_OBJECT_NAME_LIMIT,
  addCustomObject,
  isCustomObject,
  removeCustomObject,
} from "@/lib/player-custom-objects";

const record = () => structuredClone(PLAYER_CHARACTER_REFERENCE_RECORD);
const donuts = { name: "Bag of donuts", description: "Six, still warm." };

describe("custom objects", () => {
  it("adds an object with only a name and a description", () => {
    const next = addCustomObject(record(), { name: "  Bag of donuts ", description: " Six. " }, () => "object-1");
    expect(next.customObjects).toEqual([
      { id: "object-1", kind: "custom_object", name: "Bag of donuts", description: "Six." },
    ]);
    expect(() => validatePlayerCharacterRecord(next)).not.toThrow();
  });

  it("lists it in the inventory, unequipped, and removes it", () => {
    const next = addCustomObject(record(), donuts, () => "object-1");
    const entry = projectPlayerCharacterRecord(next, "en", {
      equipment: equipmentDefinitions,
    }).character.inventory?.find((item) => item.customObjectId === "object-1");
    expect(entry).toMatchObject({
      name: "Bag of donuts",
      category: "Custom object",
      description: "Six, still warm.",
    });
    expect(entry?.equipmentInstanceId).toBeUndefined();
    expect(removeCustomObject(next, "object-1").customObjects).toEqual([]);
    expect(() => removeCustomObject(next, "missing")).toThrow("custom-object-not-found");
  });

  it("refuses a missing name, a long name, and one past the limit", () => {
    expect(() => addCustomObject(record(), { name: "  ", description: "" })).toThrow("custom-object-name");
    expect(() =>
      addCustomObject(record(), { name: "x".repeat(CUSTOM_OBJECT_NAME_LIMIT + 1), description: "" }),
    ).toThrow("custom-object-name");
    let full = record();
    for (let index = 0; index < CUSTOM_OBJECT_LIMIT; index += 1) {
      full = addCustomObject(full, donuts, () => `object-${index}`);
    }
    expect(() => addCustomObject(full, donuts)).toThrow("custom-object-limit");
  });

  it("accepts exactly the four fields", () => {
    const valid = { id: "a", kind: "custom_object", ...donuts };
    expect(isCustomObject(valid)).toBe(true);
    expect(isCustomObject({ ...valid, damage: "d12" })).toBe(false);
    expect(isCustomObject({ ...valid, kind: "weapon" })).toBe(false);
    expect(isCustomObject({ id: "a", kind: "custom_object", name: "Donuts" })).toBe(false);
    expect(() =>
      validatePlayerCharacterRecord({
        ...record(),
        customObjects: [{ ...valid, effects: [] }],
      }),
    ).toThrow();
  });

  it("gives a version 17 record an empty list", () => {
    const { customObjects: _dropped, ...rest } = record();
    void _dropped;
    const upgraded = upgradePlayerCharacterRecordV17({ ...rest, schemaVersion: 17 }) as {
      schemaVersion: number;
      customObjects: unknown[];
    };
    expect(upgraded.schemaVersion).toBe(18);
    expect(upgraded.customObjects).toEqual([]);
  });

  it("does not load an object that carries any other field, and says so", () => {
    const valid = { id: "a", kind: "custom_object", ...donuts };
    const loaded = planCharacterImport({
      ...record(),
      customObjects: [
        valid,
        { ...valid, id: "b", damage: "d12+20" },
        { ...valid }, // a repeated ID
        "donuts",
      ],
    });
    expect(loaded.record.customObjects).toEqual([valid]);
    expect(
      loaded.report.filter((entry) => entry.kind === "custom-object-rejected").map((entry) => entry.path),
    ).toEqual(["customObjects.1", "customObjects.2", "customObjects.3"]);
  });
});

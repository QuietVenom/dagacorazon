import { describe, expect, it } from "vitest";
import {
  normalizeEquipmentEffects,
  validateEquipmentEffects,
  type EquipmentEffect,
} from "@/lib/equipment-effects";

const reliable: EquipmentEffect = {
  id: "reliable-attack",
  kind: "stat",
  stat: "attackRolls",
  operation: "add",
  value: 1,
  scope: "self",
};

describe("equipment effect contract", () => {
  it("accepts canonical English keys", () => {
    expect(validateEquipmentEffects([reliable])).toEqual([]);
  });

  it("rejects translated or unknown stat keys", () => {
    expect(
      validateEquipmentEffects([{ ...reliable, stat: "evasión" }]),
    ).toContainEqual({ index: 0, code: "invalid-stat" });
    expect(() =>
      normalizeEquipmentEffects([{ ...reliable, stat: "evasión" }], { strict: true }),
    ).toThrow("invalid-equipment-effects");
  });

  it("rejects duplicate ids, zero values and unsupported resource pairs", () => {
    const errors = validateEquipmentEffects([
      reliable,
      { ...reliable, value: 0 },
      { id: "bad-resource", kind: "resource", resource: "hope", operation: "mark", amount: 0 },
    ]);
    expect(errors).toEqual(expect.arrayContaining([
      { index: 1, code: "duplicate-id" },
      { index: 1, code: "invalid-value" },
      { index: 2, code: "invalid-resource" },
      { index: 2, code: "invalid-amount" },
    ]));
  });

  it("rejects an item-only scope for a character-only stat", () => {
    expect(validateEquipmentEffects([
      { ...reliable, stat: "evasion", scope: "self" },
    ])).toContainEqual({ index: 0, code: "invalid-scope" });
  });

  it("treats a missing effects field as an empty array", () => {
    expect(normalizeEquipmentEffects(undefined, { strict: true })).toEqual([]);
  });
});

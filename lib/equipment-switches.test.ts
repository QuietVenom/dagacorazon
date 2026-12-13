import { describe, expect, it } from "vitest";
import { normalizeEquipmentEffects, validateEquipmentEffects } from "@/lib/equipment-effects";
import { applyEquipmentSwitchEvents, setEquipmentSwitch } from "@/lib/equipment-switches";
import { deriveEquipmentModifiers, type PlayerEquipmentItem } from "@/lib/player-character";
import type { PlayerCharacterRecord } from "@/lib/player-character-record-types";

const effects = normalizeEquipmentEffects(
  [
    {
      id: "reinforced",
      kind: "switch",
      turnsOn: { resource: "armorSlots", event: "full" },
      turnsOff: { resource: "armorSlots", event: "cleared" },
    },
    { id: "major", kind: "stat", stat: "majorThreshold", operation: "add", value: 2, scope: "character", whileSwitch: "reinforced" },
  ],
  { strict: true },
);
const armor: PlayerEquipmentItem = {
  id: "definition",
  name: "Test armor",
  category: "Armor",
  equippedSlot: "armor",
  features: [],
  effects,
};
const context = { equipment: { "armor.test": armor } };
const record = (marked: number, switchesOn?: string[], equippedSlot: "armor" | null = "armor") =>
  ({
    marked: { hp: 0, stress: 0, hope: 0, armorSlots: marked },
    equipment: [{ id: "item", definitionId: "armor.test", equippedSlot, ...(switchesOn ? { switchesOn } : {}) }],
  }) as unknown as PlayerCharacterRecord;
const isOn = (value: PlayerCharacterRecord) =>
  value.equipment[0].switchesOn?.includes("reinforced") ?? false;
const capacity = { armorSlots: 4 };

describe("equipment switches", () => {
  it("applies a switched effect only while the switch is on", () => {
    expect(deriveEquipmentModifiers([armor])).toEqual([]);
    expect(
      deriveEquipmentModifiers([{ ...armor, switchesOn: ["reinforced"] }]).map(
        (modifier) => [modifier.stat, modifier.value],
      ),
    ).toEqual([["majorThreshold", 2]]);
  });

  it("turns on when the last slot is marked and off when one is cleared", () => {
    const full = applyEquipmentSwitchEvents(record(3), record(4), context, capacity);
    expect(isOn(full)).toBe(true);
    expect(isOn(applyEquipmentSwitchEvents(full, record(3, ["reinforced"]), context, capacity))).toBe(false);
  });

  it("does nothing short of the last slot, or for an unequipped item", () => {
    expect(isOn(applyEquipmentSwitchEvents(record(1), record(3), context, capacity))).toBe(false);
    expect(isOn(applyEquipmentSwitchEvents(record(3), record(4, undefined, null), context, capacity))).toBe(false);
  });

  it("keeps the player's manual setting until the next mark event", () => {
    // Turned off by hand while every slot is marked: an unrelated change keeps it off.
    const off = setEquipmentSwitch(record(4, ["reinforced"]).equipment[0], "reinforced", false);
    expect(off.switchesOn).toBeUndefined();
    const before = { ...record(4), equipment: [off] };
    expect(isOn(applyEquipmentSwitchEvents(before, { ...before }, context, capacity))).toBe(false);
    // Turned on by hand with free slots: marking another slot keeps it on.
    const manual = record(1, ["reinforced"]);
    expect(isOn(applyEquipmentSwitchEvents(manual, record(2, ["reinforced"]), context, capacity))).toBe(true);
  });

  it("rejects an effect that waits for an undeclared switch", () => {
    expect(
      validateEquipmentEffects([
        { id: "major", kind: "stat", stat: "majorThreshold", operation: "add", value: 2, scope: "character", whileSwitch: "missing" },
      ]).map((error) => error.code),
    ).toEqual(["invalid-switch"]);
  });
});

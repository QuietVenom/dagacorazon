import { describe, expect, it } from "vitest";
import {
  INVENTORY_ITEM_COPY_LIMIT,
  addEquipmentToInventory,
  ownedEquipmentCounts,
  removeEquipmentFromInventory,
} from "@/lib/player-character-inventory";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import {
  PLAYER_CHARACTER_REFERENCE_RECORD,
  projectPlayerCharacterRecord,
  validatePlayerCharacterRecord,
} from "@/lib/player-character-record";

const context = { equipment: equipmentDefinitions };
const completeCharacterRecord = () => structuredClone(PLAYER_CHARACTER_REFERENCE_RECORD);
const project = (record: typeof PLAYER_CHARACTER_REFERENCE_RECORD) =>
  projectPlayerCharacterRecord(record, "en", context).character;

const SHORTSWORD = "equipment.secondary-weapons.shortsword";
const POTION = "equipment.consumables.stride-potion";

describe("inventory management", () => {
  it("adds any catalogue item unequipped and keeps the record valid", () => {
    const record = completeCharacterRecord();
    const next = addEquipmentToInventory(record, SHORTSWORD, () => "added-1");
    expect(next.equipment.at(-1)).toEqual({
      id: "added-1",
      definitionId: SHORTSWORD,
      equippedSlot: null,
    });
    expect(() => validatePlayerCharacterRecord(next, context)).not.toThrow();
    const sheet = project(next);
    expect(sheet.equipment.find((item) => item.id === "added-1")?.name).toBe("Shortsword");
  });

  it("stacks copies up to the limit", () => {
    let record = completeCharacterRecord();
    for (let index = 0; index < INVENTORY_ITEM_COPY_LIMIT; index += 1) {
      record = addEquipmentToInventory(record, POTION, () => `potion-${index}`);
    }
    expect(ownedEquipmentCounts(record).get(POTION)).toBe(INVENTORY_ITEM_COPY_LIMIT);
    expect(() => addEquipmentToInventory(record, POTION)).toThrow("inventory-copy-limit");
  });

  it("rejects an item the catalogue does not have", () => {
    expect(() =>
      addEquipmentToInventory(completeCharacterRecord(), "equipment.loot.no-such-item"),
    ).toThrow("unknown-equipment");
  });

  it("removes any item the character is not using", () => {
    const record = completeCharacterRecord();
    const next = addEquipmentToInventory(record, SHORTSWORD, () => "added-1");
    expect(removeEquipmentFromInventory(next, "added-1").equipment).toEqual(record.equipment);
    expect(() => removeEquipmentFromInventory(next, "missing")).toThrow("equipment-not-found");
    // An item in use is unequipped first.
    const inUse = next.equipment.find((item) => item.equippedSlot !== null);
    if (inUse) {
      expect(() => removeEquipmentFromInventory(next, inUse.id)).toThrow("equipment-equipped");
    }
  });

  it("removes starting equipment like any other item and keeps the build complete", () => {
    const record = completeCharacterRecord();
    const chosen = {
      ...addEquipmentToInventory(record, SHORTSWORD, () => "start-secondary"),
    };
    chosen.creation = {
      ...chosen.creation,
      equipment: { ...chosen.creation.equipment, secondaryWeaponId: "start-secondary" },
    };
    const before = projectPlayerCharacterRecord(chosen, "en", context).assessment;
    const removed = removeEquipmentFromInventory(chosen, "start-secondary");
    // The creation choice still names the item: chosen, then removed.
    expect(removed.creation.equipment.secondaryWeaponId).toBe("start-secondary");
    expect(removed.equipment.some((item) => item.id === "start-secondary")).toBe(false);
    expect(() => validatePlayerCharacterRecord(removed)).not.toThrow();
    const after = projectPlayerCharacterRecord(removed, "en", context).assessment;
    expect(after.summary).toEqual(before.summary);
  });

  it("is unarmored with an empty armor slot once the starting armor was chosen", () => {
    const record = completeCharacterRecord();
    const armored = addEquipmentToInventory(
      record,
      "equipment.armor.full-plate-armor",
      () => "plate",
    );
    const chosen = {
      ...armored,
      creation: {
        ...armored.creation,
        equipment: { ...armored.creation.equipment, armorId: "plate" },
      },
    };
    const stats = project(chosen).baseStats;
    expect(stats.armorScore).toBe(0);
    expect(stats.majorThreshold).toBe(chosen.level);
    expect(stats.severeThreshold).toBe(chosen.level * 2);
  });

  it("takes the armor base values from the armor in the armor slot", () => {
    const record = completeCharacterRecord();
    const before = project(record).baseStats;
    const added = addEquipmentToInventory(
      record,
      "equipment.armor.full-plate-armor",
      () => "plate",
    );
    const equipped = {
      ...added,
      equipment: added.equipment.map((item) => ({
        ...item,
        equippedSlot:
          item.id === "plate" ? ("armor" as const) : item.equippedSlot === "armor" ? null : item.equippedSlot,
      })),
    };
    const after = project(equipped).baseStats;
    expect(after.armorScore).toBe(4);
    expect(after.majorThreshold).toBe(8 + record.level);
    expect(before.armorScore).not.toBe(4);
  });
});

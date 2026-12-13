import { equipmentDefinitions } from "@/lib/equipment-catalog";
import { createId } from "@/lib/id";
import type { PlayerCharacterRecord } from "@/lib/player-character-record-types";

/** The most copies of one item a character carries. */
export const INVENTORY_ITEM_COPY_LIMIT = 20;

export type InventoryError =
  | "unknown-equipment"
  | "inventory-copy-limit"
  | "equipment-not-found"
  | "equipment-equipped";

const fail = (code: InventoryError): never => {
  throw new Error(code);
};

/** How many copies of each catalogue item the character carries. */
export function ownedEquipmentCounts(
  record: Pick<PlayerCharacterRecord, "equipment">,
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of record.equipment) {
    counts.set(item.definitionId, (counts.get(item.definitionId) ?? 0) + 1);
  }
  return counts;
}

/**
 * Adds one catalogue item to the inventory, unequipped. Any item of the game
 * can be added: the table decides how the character obtained it.
 */
export function addEquipmentToInventory(
  record: PlayerCharacterRecord,
  definitionId: string,
  newId: () => string = createId,
): PlayerCharacterRecord {
  if (!equipmentDefinitions[definitionId]) fail("unknown-equipment");
  if (
    (ownedEquipmentCounts(record).get(definitionId) ?? 0) >=
    INVENTORY_ITEM_COPY_LIMIT
  ) {
    fail("inventory-copy-limit");
  }
  return {
    ...record,
    equipment: [
      ...record.equipment,
      { id: newId(), definitionId, equippedSlot: null },
    ],
  };
}

/**
 * Removes one inventory item the character is not using. No item is special:
 * equipment chosen at creation is removed like any other, and the creation
 * choice keeps naming it, which reads as "chosen, then removed".
 */
export function removeEquipmentFromInventory(
  record: PlayerCharacterRecord,
  id: string,
): PlayerCharacterRecord {
  const item = record.equipment.find((entry) => entry.id === id);
  if (!item) return fail("equipment-not-found");
  if (item.equippedSlot !== null) return fail("equipment-equipped");
  return {
    ...record,
    equipment: record.equipment.filter((entry) => entry.id !== id),
  };
}

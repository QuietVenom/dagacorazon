import type { EquipmentMarkEvent } from "@/lib/equipment-effects";
import type {
  PlayerCharacterDefinitionContext,
  PlayerCharacterRecord,
  PlayerEquipmentReference,
} from "@/lib/player-character-record-types";

type MarkCapacity = Partial<Record<EquipmentMarkEvent["resource"], number>>;

const happened = (
  event: EquipmentMarkEvent | undefined,
  before: PlayerCharacterRecord["marked"],
  after: PlayerCharacterRecord["marked"],
  capacity: MarkCapacity,
): boolean => {
  if (!event) return false;
  const was = before[event.resource];
  const is = after[event.resource];
  if (event.event === "cleared") return is < was;
  const maximum = capacity[event.resource];
  return maximum !== undefined && maximum > 0 && is > was && is >= maximum;
};

/** Sets one declared switch of an item; the player's own control. */
export function setEquipmentSwitch(
  reference: PlayerEquipmentReference,
  switchId: string,
  on: boolean,
): PlayerEquipmentReference {
  const { switchesOn = [], ...rest } = reference;
  const next = switchesOn.filter((id) => id !== switchId);
  if (on) next.push(switchId);
  return next.length > 0 ? { ...rest, switchesOn: next } : rest;
}

/**
 * Moves the switches of equipped items whose declared mark event just
 * happened between two states of the character: marking the last free slot,
 * or clearing one. It reads the change, not the level, so a switch the player
 * set by hand stays as they left it until the next such change.
 */
export function applyEquipmentSwitchEvents(
  previous: PlayerCharacterRecord,
  next: PlayerCharacterRecord,
  context: PlayerCharacterDefinitionContext,
  capacity: MarkCapacity,
): PlayerCharacterRecord {
  let changed = false;
  const equipment = next.equipment.map((reference) => {
    if (reference.equippedSlot === null) return reference;
    let result = reference;
    for (const effect of context.equipment[reference.definitionId]?.effects ?? []) {
      if (effect.kind !== "switch") continue;
      const isOn = result.switchesOn?.includes(effect.id) ?? false;
      if (!isOn && happened(effect.turnsOn, previous.marked, next.marked, capacity)) {
        result = setEquipmentSwitch(result, effect.id, true);
      } else if (
        isOn &&
        happened(effect.turnsOff, previous.marked, next.marked, capacity)
      ) {
        result = setEquipmentSwitch(result, effect.id, false);
      }
    }
    if (result !== reference) changed = true;
    return result;
  });
  return changed ? { ...next, equipment } : next;
}

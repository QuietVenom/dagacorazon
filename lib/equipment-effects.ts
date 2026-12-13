import { isPlayerStatKey, type PlayerStatKey } from "@/lib/player-stat";

export const EQUIPMENT_EFFECT_SCOPES = [
  "character",
  "self",
  "primaryWeapon",
  "secondaryWeapon",
  "allWeapons",
] as const;

export type EquipmentEffectScope = (typeof EQUIPMENT_EFFECT_SCOPES)[number];

/** Attack ranges, nearest first. */
export const EQUIPMENT_RANGES = [
  "Melee",
  "Very Close",
  "Close",
  "Far",
  "Very Far",
] as const;
export type EquipmentRange = (typeof EQUIPMENT_RANGES)[number];

const isRange = (value: unknown): value is EquipmentRange =>
  EQUIPMENT_RANGES.includes(value as EquipmentRange);

/** True when a weapon of range `weaponRange` only reaches targets within `limit`. */
export function rangeIsWithin(
  weaponRange: string | undefined,
  limit: EquipmentRange,
): boolean {
  const reach = EQUIPMENT_RANGES.indexOf(weaponRange as EquipmentRange);
  return reach !== -1 && reach <= EQUIPMENT_RANGES.indexOf(limit);
}

export interface EquipmentStatEffect {
  id: string;
  kind: "stat";
  stat: PlayerStatKey;
  operation: "add";
  value: number;
  scope: EquipmentEffectScope;
  /**
   * The amount is `value` times this resolved stat ("a bonus equal to your
   * Level"). Without it the amount is `value`.
   */
  valueStat?: PlayerStatKey;
  /**
   * The bonus applies to targets within this range. The Sheet does not know
   * the target, so it applies the bonus when the affected weapon reaches no
   * farther and gives nothing to a weapon of a longer range.
   */
  withinRange?: EquipmentRange;
  /**
   * The effect counts only while this switch of the same item is on. The
   * switch is declared beside it as a `switch` effect.
   */
  whileSwitch?: string;
}

/** A change of one of the character's own marks. */
export interface EquipmentMarkEvent {
  resource: "armorSlots" | "hp" | "stress";
  /** `full`: the last free slot was just marked. `cleared`: one or more were cleared. */
  event: "full" | "cleared";
}

/**
 * A switch the player keeps on an equipped item. It is theirs: it can be
 * turned on or off at any time. A declared mark event may also move it, once,
 * when it happens; it never locks the switch.
 */
export interface EquipmentSwitchEffect {
  id: string;
  kind: "switch";
  turnsOn?: EquipmentMarkEvent;
  turnsOff?: EquipmentMarkEvent;
}

export interface EquipmentResourceEffect {
  id: string;
  kind: "resource";
  resource: "stress" | "hope";
  operation: "mark" | "spend";
  amount: number;
}

export type EquipmentEffect =
  | EquipmentStatEffect
  | EquipmentResourceEffect
  | EquipmentSwitchEffect;

const MARK_EVENT_RESOURCES = ["armorSlots", "hp", "stress"];
const isMarkEvent = (value: unknown): value is EquipmentMarkEvent =>
  typeof value === "object" &&
  value !== null &&
  MARK_EVENT_RESOURCES.includes((value as EquipmentMarkEvent).resource) &&
  ["full", "cleared"].includes((value as EquipmentMarkEvent).event);

/** True when the effect has no switch, or its switch is on for this item. */
export function equipmentEffectIsOn(
  item: { switchesOn?: readonly string[] },
  effect: EquipmentEffect,
): boolean {
  if (effect.kind !== "stat" || effect.whileSwitch === undefined) return true;
  return item.switchesOn?.includes(effect.whileSwitch) ?? false;
}

export type EquipmentEffectErrorCode =
  | "duplicate-id"
  | "invalid-id"
  | "invalid-kind"
  | "invalid-stat"
  | "invalid-operation"
  | "invalid-value"
  | "invalid-scope"
  | "invalid-resource"
  | "invalid-amount"
  | "invalid-switch";

export interface EquipmentEffectError {
  index: number;
  code: EquipmentEffectErrorCode;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isScope = (value: unknown): value is EquipmentEffectScope =>
  typeof value === "string" &&
  EQUIPMENT_EFFECT_SCOPES.includes(value as EquipmentEffectScope);

const WEAPON_SCOPED_STATS = new Set<PlayerStatKey>([
  "attackRolls",
  "damageRolls",
  "spellcastRolls",
  "proficiency",
  "agility",
  "strength",
  "finesse",
  "instinct",
  "presence",
  "knowledge",
]);

const isCompatibleScope = (stat: PlayerStatKey, scope: EquipmentEffectScope) =>
  scope === "character" || WEAPON_SCOPED_STATS.has(stat);

export function validateEquipmentEffects(
  effects: readonly unknown[],
): EquipmentEffectError[] {
  const errors: EquipmentEffectError[] = [];
  const ids = new Set<string>();

  effects.forEach((effect, index) => {
    if (!isRecord(effect)) {
      errors.push({ index, code: "invalid-kind" });
      return;
    }

    const id = typeof effect.id === "string" ? effect.id.trim() : "";
    if (!id) errors.push({ index, code: "invalid-id" });
    else if (ids.has(id)) errors.push({ index, code: "duplicate-id" });
    else ids.add(id);

    if (effect.kind === "stat") {
      if (!isPlayerStatKey(effect.stat)) {
        errors.push({ index, code: "invalid-stat" });
      }
      if (effect.operation !== "add") {
        errors.push({ index, code: "invalid-operation" });
      }
      if (
        typeof effect.value !== "number" ||
        !Number.isFinite(effect.value) ||
        effect.value === 0
      ) {
        errors.push({ index, code: "invalid-value" });
      }
      if (
        !isScope(effect.scope) ||
        (isPlayerStatKey(effect.stat) && !isCompatibleScope(effect.stat, effect.scope))
      ) {
        errors.push({ index, code: "invalid-scope" });
      }
      if (effect.valueStat !== undefined && !isPlayerStatKey(effect.valueStat)) {
        errors.push({ index, code: "invalid-stat" });
      }
      // A range condition is read against a weapon, so it needs a weapon scope.
      if (
        effect.withinRange !== undefined &&
        (!isRange(effect.withinRange) || effect.scope === "character")
      ) {
        errors.push({ index, code: "invalid-scope" });
      }
      // The switch an effect waits for is declared on the same item.
      if (
        effect.whileSwitch !== undefined &&
        !effects.some(
          (candidate) =>
            isRecord(candidate) &&
            candidate.kind === "switch" &&
            candidate.id === effect.whileSwitch,
        )
      ) {
        errors.push({ index, code: "invalid-switch" });
      }
      return;
    }

    if (effect.kind === "switch") {
      if (
        (effect.turnsOn !== undefined && !isMarkEvent(effect.turnsOn)) ||
        (effect.turnsOff !== undefined && !isMarkEvent(effect.turnsOff))
      ) {
        errors.push({ index, code: "invalid-switch" });
      }
      return;
    }

    if (effect.kind === "resource") {
      const validResourceOperation =
        (effect.resource === "stress" && effect.operation === "mark") ||
        (effect.resource === "hope" && effect.operation === "spend");
      if (!validResourceOperation) {
        errors.push({ index, code: "invalid-resource" });
      }
      if (!Number.isInteger(effect.amount) || Number(effect.amount) <= 0) {
        errors.push({ index, code: "invalid-amount" });
      }
      return;
    }

    errors.push({ index, code: "invalid-kind" });
  });

  return errors;
}

export function normalizeEquipmentEffects(
  value: unknown,
  options: { strict?: boolean } = {},
): EquipmentEffect[] {
  if (value == null) return [];
  if (!Array.isArray(value)) {
    if (options.strict) throw new Error("invalid-equipment-effects");
    return [];
  }

  const normalized = value.map((raw, index) => {
    if (!isRecord(raw)) return raw;
    return {
      ...raw,
      id:
        typeof raw.id === "string" && raw.id.trim()
          ? raw.id.trim()
          : `effect-${index + 1}`,
    };
  });
  const errors = validateEquipmentEffects(normalized);
  if (errors.length > 0) {
    if (options.strict) throw new Error("invalid-equipment-effects");
    const invalid = new Set(errors.map((error) => error.index));
    return normalized.filter((_, index) => !invalid.has(index)) as EquipmentEffect[];
  }
  return normalized as EquipmentEffect[];
}

export const emptyStatEffect = (id: string): EquipmentStatEffect => ({
  id,
  kind: "stat",
  stat: "evasion",
  operation: "add",
  value: 1,
  scope: "character",
});

export const emptyResourceEffect = (id: string): EquipmentResourceEffect => ({
  id,
  kind: "resource",
  resource: "stress",
  operation: "mark",
  amount: 1,
});

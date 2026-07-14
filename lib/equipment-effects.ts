import { isPlayerStatKey, type PlayerStatKey } from "@/lib/player-stat";

export const EQUIPMENT_EFFECT_SCOPES = [
  "character",
  "self",
  "primaryWeapon",
  "secondaryWeapon",
  "allWeapons",
] as const;

export type EquipmentEffectScope = (typeof EQUIPMENT_EFFECT_SCOPES)[number];

export interface EquipmentStatEffect {
  id: string;
  kind: "stat";
  stat: PlayerStatKey;
  operation: "add";
  value: number;
  scope: EquipmentEffectScope;
}

export interface EquipmentResourceEffect {
  id: string;
  kind: "resource";
  resource: "stress" | "hope";
  operation: "mark" | "spend";
  amount: number;
}

export type EquipmentEffect = EquipmentStatEffect | EquipmentResourceEffect;

export type EquipmentEffectErrorCode =
  | "duplicate-id"
  | "invalid-id"
  | "invalid-kind"
  | "invalid-stat"
  | "invalid-operation"
  | "invalid-value"
  | "invalid-scope"
  | "invalid-resource"
  | "invalid-amount";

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

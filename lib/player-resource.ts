import {
  resolvePlayerCharacterStats,
  type PlayerCharacterSheet,
  type ResolvedPlayerStats,
} from "@/lib/player-character";

export const PLAYER_RESOURCES = ["hope", "stress", "hp", "armorSlots"] as const;
export type PlayerResource = (typeof PLAYER_RESOURCES)[number];

export const PLAYER_RESOURCE_OPERATIONS = ["spend", "mark", "gain", "clear"] as const;
export type PlayerResourceOperation = (typeof PLAYER_RESOURCE_OPERATIONS)[number];

export type PlayerResourceErrorCode =
  | "invalid-state"
  | "missing-character-context"
  | "insufficient-hope"
  | "stress-limit"
  | "hp-limit"
  | "armor-limit";

export class PlayerResourceError extends Error {
  constructor(public readonly code: PlayerResourceErrorCode) {
    super(code);
    this.name = "PlayerResourceError";
  }
}

export const isPlayerResourceOperation = (
  resource: unknown,
  operation: unknown,
): resource is PlayerResource =>
  typeof resource === "string" &&
  PLAYER_RESOURCES.includes(resource as PlayerResource) &&
  typeof operation === "string" &&
  PLAYER_RESOURCE_OPERATIONS.includes(operation as PlayerResourceOperation) &&
  (resource === "hope"
    ? operation === "gain" || operation === "spend"
    : operation === "mark" || operation === "clear");

const resourceMaximum = (
  resource: PlayerResource,
  stats: ResolvedPlayerStats,
): number => {
  if (resource === "hope") return stats.maxHope.value;
  if (resource === "stress") return stats.maxStress.value;
  if (resource === "hp") return stats.maxHp.value;
  return stats.armorSlots.value;
};

const resourceMaximumAvailable = (
  resource: PlayerResource,
  stats: ResolvedPlayerStats,
): boolean => {
  if (resource === "hope") return stats.maxHope.available;
  if (resource === "stress") return stats.maxStress.available;
  if (resource === "hp") return stats.maxHp.available;
  return stats.armorSlots.available;
};

export function getPlayerResourceError(
  character: PlayerCharacterSheet,
  resource: PlayerResource,
  operation: PlayerResourceOperation,
  amount: number,
  stats: ResolvedPlayerStats = resolvePlayerCharacterStats(character),
): PlayerResourceErrorCode | undefined {
  if (!Number.isSafeInteger(amount) || amount < 0 || !isPlayerResourceOperation(resource, operation)) {
    return "invalid-state";
  }
  const current = character.marked[resource];
  if (operation === "spend" && current < amount) return "insufficient-hope";
  if (
    (operation === "mark" || operation === "gain") &&
    !resourceMaximumAvailable(resource, stats)
  ) {
    return "missing-character-context";
  }
  if (operation !== "mark" || current + amount <= resourceMaximum(resource, stats)) {
    return undefined;
  }
  if (resource === "stress") return "stress-limit";
  if (resource === "hp") return "hp-limit";
  return "armor-limit";
}

export function applyPlayerResourceChange(
  character: PlayerCharacterSheet,
  resource: PlayerResource,
  operation: PlayerResourceOperation,
  amount: number,
  stats: ResolvedPlayerStats = resolvePlayerCharacterStats(character),
): PlayerCharacterSheet {
  const error = getPlayerResourceError(character, resource, operation, amount, stats);
  if (error) throw new PlayerResourceError(error);

  const current = character.marked[resource];
  const next =
    operation === "clear" || operation === "spend"
      ? Math.max(0, current - amount)
      : operation === "gain"
        ? Math.min(resourceMaximum(resource, stats), current + amount)
        : current + amount;

  return {
    ...character,
    marked: { ...character.marked, [resource]: next },
  };
}

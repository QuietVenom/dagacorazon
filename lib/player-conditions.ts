/**
 * The conditions a player character can have (SRD, "Conditions"). They are
 * marks the player sets and clears on the Sheet: nothing infers one from a
 * roll or an outside event. Stored values are these English keys; only the
 * label shown is localized.
 */
export const PLAYER_CONDITION_KEYS = ["hidden", "restrained", "vulnerable"] as const;
export type PlayerConditionKey = (typeof PLAYER_CONDITION_KEYS)[number];

export function isPlayerConditionKey(value: unknown): value is PlayerConditionKey {
  return PLAYER_CONDITION_KEYS.includes(value as PlayerConditionKey);
}

/** A valid stored list: known keys, each once. */
export function isPlayerConditionList(value: unknown): value is PlayerConditionKey[] {
  return (
    Array.isArray(value) &&
    value.every(isPlayerConditionKey) &&
    new Set(value).size === value.length
  );
}

/** The list in canonical order with `condition` switched on or off. */
export function setPlayerCondition(
  current: readonly PlayerConditionKey[],
  condition: PlayerConditionKey,
  on: boolean,
): PlayerConditionKey[] {
  return PLAYER_CONDITION_KEYS.filter((key) =>
    key === condition ? on : current.includes(key),
  );
}

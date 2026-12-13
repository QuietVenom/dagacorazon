export const PLAYER_STAT_KEYS = [
  "level",
  "evasion",
  "armorScore",
  "armorSlots",
  "majorThreshold",
  "severeThreshold",
  "maxHp",
  "maxStress",
  "maxHope",
  "proficiency",
  // Every action and reaction roll: a Trait, an attack, a Spellcast Roll.
  "actionRolls",
  "attackRolls",
  "spellcastRolls",
  "damageRolls",
  "physicalDamageRolls",
  "agility",
  "strength",
  "finesse",
  "instinct",
  "presence",
  "knowledge",
] as const;

export type PlayerStatKey = (typeof PLAYER_STAT_KEYS)[number];

export function isPlayerStatKey(value: unknown): value is PlayerStatKey {
  return (
    typeof value === "string" &&
    PLAYER_STAT_KEYS.includes(value as PlayerStatKey)
  );
}

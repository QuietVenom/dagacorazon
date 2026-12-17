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
  // Advantage (+1) and disadvantage (−1) a Duality Roll arrives with: every
  // roll, attack rolls, rolls made with Agility. Read by `lib/roll-bonuses.ts`.
  "rollEdge",
  "attackRollEdge",
  "agilityRollEdge",
  // Above 0: a disadvantage does not arrive on a roll made with Agility.
  "agilityRollIgnoresDisadvantage",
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

import type {
  AppliedPlayerStatModifier,
  PlayerStatKey,
  ResolvedPlayerStats,
} from "@/lib/player-character";

/**
 * What a prepared roll receives from the character's stats, by the kind the
 * roll declares. Every roll the Sheet prepares, and every place that shows a
 * roll before it is made, takes its bonuses from here; nothing else reads the
 * roll bonus stats.
 *
 * | Kind                    | Receives                                   |
 * | ----------------------- | ------------------------------------------ |
 * | Trait Roll              | every roll                                 |
 * | Attack Roll             | every roll, attack rolls                   |
 * | Spellcast Roll          | every roll, Spellcast Rolls                |
 * | Spellcast Roll (Attack) | every roll, attack rolls, Spellcast Rolls  |
 * | Damage Roll             | damage rolls; physical damage when physical |
 * | Feature Roll            | nothing                                    |
 *
 * This file imports types only, so anything may import it.
 */

/** The stats that hold a bonus to a roll. */
export const ROLL_BONUS_STATS = [
  "actionRolls",
  "attackRolls",
  "spellcastRolls",
  "damageRolls",
  "physicalDamageRolls",
] as const satisfies readonly PlayerStatKey[];

export type RollBonusStat = (typeof ROLL_BONUS_STATS)[number];

/** One bonus a roll receives, with where it comes from. */
export interface RollBonusPart {
  stat: RollBonusStat;
  value: number;
  source: AppliedPlayerStatModifier["source"];
}

export interface RollBonus {
  total: number;
  parts: RollBonusPart[];
}

export const NO_ROLL_BONUS: RollBonus = { total: 0, parts: [] };

/** What a Duality Roll is, beyond a roll with a trait. */
export interface DualityRollKind {
  /** An Attack Roll: a weapon's, a form's, a feature's, or a spell's. */
  attack?: boolean;
  /** A Spellcast Roll. */
  spellcast?: boolean;
}

function collect(stats: ResolvedPlayerStats, keys: readonly RollBonusStat[]): RollBonus {
  const parts: RollBonusPart[] = [];
  let total = 0;
  for (const key of keys) {
    const stat = stats[key];
    if (!stat.available) continue;
    total += stat.value;
    for (const modifier of stat.applied) {
      if (modifier.operation === "add" && modifier.value !== 0) {
        parts.push({ stat: key, value: modifier.value, source: modifier.source });
      }
    }
  }
  return { total, parts };
}

/** The bonuses of a Duality Roll of this kind, each once. */
export function dualityRollBonus(
  stats: ResolvedPlayerStats,
  kind: DualityRollKind = {},
): RollBonus {
  return collect(stats, [
    "actionRolls",
    ...(kind.attack ? (["attackRolls"] as const) : []),
    ...(kind.spellcast ? (["spellcastRolls"] as const) : []),
  ]);
}

/** The bonuses of a Damage Roll of this damage type. */
export function damageRollBonus(
  stats: ResolvedPlayerStats,
  damageType?: string,
): RollBonus {
  return collect(stats, [
    "damageRolls",
    ...(damageType && /phy/i.test(damageType)
      ? (["physicalDamageRolls"] as const)
      : []),
  ]);
}

/** One trait a roll can be made with, when the rule leaves it to the player. */
export interface RollTraitChoice {
  trait: TraitKey;
  value: number;
  recommended?: boolean;
}

/** The six traits, in the order the Sheet shows them. */
export const ROLL_TRAITS = [
  "agility",
  "strength",
  "finesse",
  "instinct",
  "presence",
  "knowledge",
] as const;

type TraitKey = (typeof ROLL_TRAITS)[number];

/**
 * The traits offered for a roll whose trait the player picks. The highest of
 * `preferred` arrives recommended; a tie recommends none, so the player
 * chooses. Any offered trait can be picked.
 */
export function traitChoicesFor(
  stats: ResolvedPlayerStats,
  offered: readonly TraitKey[],
  preferred: readonly TraitKey[] = offered,
): RollTraitChoice[] {
  const available = offered.filter((trait) => stats[trait].available);
  const candidates = preferred.filter((trait) => available.includes(trait));
  const highest = Math.max(...candidates.map((trait) => stats[trait].value));
  const top = candidates.filter((trait) => stats[trait].value === highest);
  return available.map((trait) => ({
    trait,
    value: stats[trait].value,
    recommended: top.length === 1 && top[0] === trait,
  }));
}

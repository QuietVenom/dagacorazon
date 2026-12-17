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

/** The stats that hold the advantage or disadvantage a roll arrives with. */
export const ROLL_EDGE_STATS = [
  "rollEdge",
  "attackRollEdge",
  "agilityRollEdge",
  "agilityRollIgnoresDisadvantage",
] as const satisfies readonly PlayerStatKey[];

export type RollEdgeKind = "advantage" | "disadvantage" | "ignoreDisadvantage";

/**
 * One source of advantage or disadvantage on a Duality Roll. With `trait` it
 * counts only while the roll is made with that trait, which the player may
 * pick in the dice interface.
 */
export interface RollEdge {
  id: string;
  /** The name shown under the control; the sender of the roll writes it. */
  label: string;
  edge: RollEdgeKind;
  trait?: TraitKey;
  source?: AppliedPlayerStatModifier["source"];
}

function edgesOf(
  stats: ResolvedPlayerStats,
  key: (typeof ROLL_EDGE_STATS)[number],
  trait?: TraitKey,
): RollEdge[] {
  const stat = stats[key];
  if (!stat.available) return [];
  return stat.applied
    .filter((modifier) => modifier.operation === "add" && modifier.value !== 0)
    .map((modifier) => ({
      id: modifier.id,
      label: modifier.source.label,
      edge:
        key === "agilityRollIgnoresDisadvantage"
          ? ("ignoreDisadvantage" as const)
          : modifier.value > 0
            ? ("advantage" as const)
            : ("disadvantage" as const),
      trait,
      source: modifier.source,
    }));
}

/**
 * The advantage and disadvantage a Duality Roll of this kind arrives with,
 * from state the Sheet holds. Nothing here reads a roll's result.
 */
export function dualityRollEdges(
  stats: ResolvedPlayerStats,
  kind: DualityRollKind = {},
): RollEdge[] {
  return [
    ...edgesOf(stats, "rollEdge"),
    ...(kind.attack ? edgesOf(stats, "attackRollEdge") : []),
    ...edgesOf(stats, "agilityRollEdge", "agility"),
    ...edgesOf(stats, "agilityRollIgnoresDisadvantage", "agility"),
  ];
}

export type RollEdgePosition = "none" | "advantage" | "disadvantage";

/** The sources that count for a roll made with this trait. */
export function rollEdgesFor(
  edges: readonly RollEdge[] | undefined,
  trait?: string,
): RollEdge[] {
  const counted = (edges ?? []).filter((edge) => !edge.trait || edge.trait === trait);
  return counted.some((edge) => edge.edge === "ignoreDisadvantage")
    ? counted.filter((edge) => edge.edge !== "disadvantage")
    : counted;
}

/**
 * What the control arrives on: each advantage cancels one disadvantage, and
 * at most one d6 is rolled (SRD, "Advantage & Disadvantage").
 */
export function netRollEdge(
  edges: readonly RollEdge[] | undefined,
  trait?: string,
): RollEdgePosition {
  const net = rollEdgesFor(edges, trait).reduce(
    (sum, edge) =>
      sum + (edge.edge === "advantage" ? 1 : edge.edge === "disadvantage" ? -1 : 0),
    0,
  );
  return net > 0 ? "advantage" : net < 0 ? "disadvantage" : "none";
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

import type {
  PlayerCharacterSheet,
  ResolvedPlayerStats,
} from "@/lib/player-character";
import { applyPlayerResourceChange } from "@/lib/player-resource";

/**
 * The damage calculator of the Sheet: the SRD's rule that turns the damage a
 * character takes into marks. It computes and forgets: nothing about the hit
 * is stored, and no rule of the Sheet reads its severity.
 */

/** Every severity, from none to the worst. An Armor Slot steps one down. */
export const DAMAGE_SEVERITIES = ["none", "minor", "major", "severe"] as const;
export type DamageSeverity = (typeof DAMAGE_SEVERITIES)[number];

/** The Hit Points each severity marks. */
export const SEVERITY_HIT_POINTS: Record<DamageSeverity, number> = {
  none: 0,
  minor: 1,
  major: 2,
  severe: 3,
};

export type DamageInput = {
  damage: number;
  resistance: boolean;
  armorSlot: boolean;
  thresholds: { major: number; severe: number };
};

export type DamageOutcome = {
  /** The damage compared with the thresholds: halved, rounded up, by resistance. */
  finalDamage: number;
  /** After the Armor Slot. */
  severity: DamageSeverity;
  hitPoints: number;
  armorSlots: number;
};

function severityOf(
  damage: number,
  thresholds: DamageInput["thresholds"],
): DamageSeverity {
  if (damage <= 0) return "none";
  if (damage >= thresholds.severe) return "severe";
  return damage >= thresholds.major ? "major" : "minor";
}

/**
 * Resistance first, then the thresholds, then the Armor Slot, as the SRD
 * orders them. An Armor Slot is marked only when there is damage to reduce.
 */
export function damageOutcome(input: DamageInput): DamageOutcome {
  const finalDamage = input.resistance
    ? Math.ceil(input.damage / 2)
    : input.damage;
  const taken = severityOf(finalDamage, input.thresholds);
  const armorSlots = input.armorSlot && taken !== "none" ? 1 : 0;
  const severity =
    DAMAGE_SEVERITIES[DAMAGE_SEVERITIES.indexOf(taken) - armorSlots];
  return {
    finalDamage,
    severity,
    hitPoints: SEVERITY_HIT_POINTS[severity],
    armorSlots,
  };
}

const freeSlots = (marked: number, maximum: number) =>
  Math.max(0, maximum - marked);

export const freeArmorSlots = (
  character: PlayerCharacterSheet,
  stats: ResolvedPlayerStats,
) => freeSlots(character.marked.armorSlots, stats.armorSlots.value);

export const freeHitPoints = (
  character: PlayerCharacterSheet,
  stats: ResolvedPlayerStats,
) => freeSlots(character.marked.hp, stats.maxHp.value);

/** The marks an outcome makes on this character. */
export type DamageMarks = { hitPoints: number; armorSlots: number };

/**
 * What fits: Hit Points that are not free are lost, so the last free one is
 * marked and no more.
 */
export const damageMarks = (
  character: PlayerCharacterSheet,
  outcome: DamageOutcome,
  stats: ResolvedPlayerStats,
): DamageMarks => ({
  hitPoints: Math.min(outcome.hitPoints, freeHitPoints(character, stats)),
  armorSlots: outcome.armorSlots,
});

export type AppliedDamage = DamageMarks & { character: PlayerCharacterSheet };

/**
 * Marks the outcome's Armor Slot and Hit Points as one change, with the
 * Sheet's own writer of marks.
 */
export function applyDamageOutcome(
  character: PlayerCharacterSheet,
  outcome: DamageOutcome,
  stats: ResolvedPlayerStats,
): AppliedDamage {
  const marks = damageMarks(character, outcome, stats);
  const armored = applyPlayerResourceChange(
    character,
    "armorSlots",
    "mark",
    marks.armorSlots,
    stats,
  );
  return {
    ...marks,
    character: applyPlayerResourceChange(armored, "hp", "mark", marks.hitPoints, stats),
  };
}

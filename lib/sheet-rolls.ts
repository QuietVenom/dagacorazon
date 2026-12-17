import type { CardRollRequest } from "@/lib/card-runtime";
import { parseDamageExpression } from "@/lib/dice";
import type { PlayerTraitKey, ResolvedPlayerStats } from "@/lib/player-character";
import { dualityRollEdges, type RollEdge } from "@/lib/roll-bonuses";

/**
 * Rolls the Character Sheet prepares for the shared dice interface from its
 * own controls: a trait, an attack, a damage plate, an Experience. Each one
 * is a request; the dice interface makes the roll and nothing is resolved.
 */

/** Definition IDs of the Sheet's own roll sources (they are not cards). */
const SHEET_ROLL_SOURCE = {
  trait: "sheet.trait",
  attack: "sheet.attack",
  damage: "sheet.damage",
  experience: "sheet.experience",
} as const;

const SHEET_INSTANCE_ID = "sheet";

function duality(): CardRollRequest["dice"] {
  return [
    { sides: 12, tone: "hope" },
    { sides: 12, tone: "fear" },
  ];
}

function source(
  definitionId: string,
  featureId: string,
): CardRollRequest["source"] {
  return {
    instanceId: SHEET_INSTANCE_ID,
    definitionId,
    featureId,
    actionId: "roll",
    mechanicId: "roll",
  };
}

/** A Duality Roll with a trait: an action roll or a reaction roll. */
export function sheetTraitRoll(input: {
  characterId: string;
  trait: PlayerTraitKey;
  modifier: number;
  label: string;
}): CardRollRequest {
  return {
    id: `${input.characterId}:${SHEET_ROLL_SOURCE.trait}:${input.trait}`,
    characterId: input.characterId,
    rollType: "trait",
    trait: input.trait,
    dice: duality(),
    modifier: input.modifier,
    label: input.label,
    source: source(SHEET_ROLL_SOURCE.trait, input.trait),
  };
}

/** A Duality Roll for an attack: a weapon's or a Beastform's. */
export function sheetAttackRoll(input: {
  characterId: string;
  /** The weapon's ID, or the Beastform's. */
  sourceId: string;
  /** Omitted when the player picks the trait at the roll (`traitChoices`). */
  trait?: PlayerTraitKey;
  /** Every attack modifier, with the trait when it is fixed. */
  modifier: number;
  label: string;
  /** The traits offered in the dice interface; their value is not in `modifier`. */
  traitChoices?: CardRollRequest["traitChoices"];
}): CardRollRequest {
  return {
    id: `${input.characterId}:${SHEET_ROLL_SOURCE.attack}:${input.sourceId}`,
    characterId: input.characterId,
    rollType: "attack",
    trait: input.trait,
    traitChoices: input.traitChoices,
    dice: duality(),
    modifier: input.modifier,
    label: input.label,
    source: source(SHEET_ROLL_SOURCE.attack, input.sourceId),
  };
}

/**
 * A damage roll: one die of the expression per point of Proficiency, plus the
 * expression's flat modifier and the bonus. Null when the expression is not
 * dice the app can roll.
 */
export function sheetDamageRoll(input: {
  characterId: string;
  sourceId: string;
  proficiency: number;
  /** The item's damage, for example `d10+3`. */
  damage: string;
  /** Flat bonuses from the character's stats. */
  bonus: number;
  damageType: string;
  label: string;
}): CardRollRequest | null {
  const parsed = parseDamageExpression(input.damage);
  if (!parsed || input.proficiency < 1) return null;
  const count = parsed.count * input.proficiency;
  const type = input.damageType.toLowerCase();
  return {
    id: `${input.characterId}:${SHEET_ROLL_SOURCE.damage}:${input.sourceId}`,
    characterId: input.characterId,
    rollType: "damage",
    dice: Array.from({ length: count }, () => ({
      sides: parsed.sides,
      tone: "damage" as const,
    })),
    modifier: parsed.modifier + input.bonus,
    damageType: type.includes("magic") ? "magic" : type.includes("physical") ? "physical" : undefined,
    label: input.label,
    source: source(SHEET_ROLL_SOURCE.damage, input.sourceId),
  };
}

/** A bonus the player adds to the roll being prepared: an Experience. */
export interface SheetRollBonus {
  id: string;
  label: string;
  value: number;
}

/**
 * The Duality Roll an Experience prepares when no roll is waiting: the
 * Experience alone. A trait or attack pressed next keeps the bonus.
 */
export function sheetExperienceRoll(input: {
  characterId: string;
  bonus: SheetRollBonus;
}): CardRollRequest {
  return {
    id: `${input.characterId}:${SHEET_ROLL_SOURCE.experience}:${input.bonus.id}`,
    characterId: input.characterId,
    rollType: "trait",
    dice: duality(),
    modifier: input.bonus.value,
    label: input.bonus.label,
    bonuses: [{ ...input.bonus }],
    bonusOnly: true,
    source: source(SHEET_ROLL_SOURCE.experience, input.bonus.id),
  };
}

/** True for a roll of two Duality Dice, which a bonus or an edge can join. */
export function isDualityRequest(request: CardRollRequest): boolean {
  return (
    request.rollType !== "damage" &&
    request.dice.length === 2 &&
    request.dice[0].tone === "hope" &&
    request.dice[1].tone === "fear"
  );
}

/** Adds a source of advantage or disadvantage to a prepared roll. */
function withRollEdge(request: CardRollRequest, edge: RollEdge): CardRollRequest {
  // A source the Sheet's state prepares counts once, however the roll was
  // put together; a button pressed twice counts twice.
  if (edge.source && request.edges?.some((item) => item.id === edge.id)) {
    return request;
  }
  return { ...request, edges: [...(request.edges ?? []), { ...edge }] };
}

/** Adds a bonus to a prepared roll. */
function withRollBonus(
  request: CardRollRequest,
  bonus: SheetRollBonus,
): CardRollRequest {
  return {
    ...request,
    modifier: request.modifier + bonus.value,
    bonuses: [...(request.bonuses ?? []), { ...bonus }],
  };
}

/**
 * The roll to prepare when `incoming` arrives while `current` is waiting: a
 * new Duality Roll keeps the bonuses of a roll that held nothing else.
 */
export function mergePreparedRoll(
  current: CardRollRequest | null,
  incoming: CardRollRequest,
): CardRollRequest {
  if (
    !current?.bonusOnly ||
    incoming.bonusOnly ||
    !isDualityRequest(incoming) ||
    incoming.characterId !== current.characterId
  ) {
    return incoming;
  }
  return (current.edges ?? []).reduce(
    withRollEdge,
    (current.bonuses ?? []).reduce(withRollBonus, incoming),
  );
}

/**
 * Adds a bonus, or a source of advantage or disadvantage, to the roll being
 * prepared, or prepares `fallback` (the addition alone) when no Duality Roll
 * of this character is waiting.
 */
export function applyRollBonus(
  current: CardRollRequest | null,
  addition: { bonus?: SheetRollBonus; edge?: RollEdge },
  fallback: CardRollRequest,
): CardRollRequest {
  if (
    !current ||
    !isDualityRequest(current) ||
    current.characterId !== fallback.characterId
  ) {
    return fallback;
  }
  const withBonus = addition.bonus ? withRollBonus(current, addition.bonus) : current;
  return addition.edge ? withRollEdge(withBonus, addition.edge) : withBonus;
}

/**
 * The attack every character has without a weapon (SRD, "Attacking"): the
 * roll uses Strength or Finesse as the GM decides, and a hit deals
 * [Proficiency]d4 physical damage in Melee.
 */
export const UNARMED_ATTACK = {
  sourceId: "unarmed",
  traits: ["strength", "finesse"],
  range: "Melee",
  damage: "d4",
  damageType: "Physical",
} as const;

/**
 * The roll with the advantage and disadvantage it arrives with, from state
 * the Sheet holds. Every sender of a Duality Roll passes through here; any
 * other roll is returned as it is. `name` writes a source as the player
 * reads it.
 */
export function withRollEdges(
  request: CardRollRequest,
  stats: ResolvedPlayerStats,
  name: (source: NonNullable<RollEdge["source"]>) => string,
): CardRollRequest {
  if (!isDualityRequest(request)) return request;
  const prepared = dualityRollEdges(stats, {
    attack: request.rollType === "attack" || request.attack === true,
    spellcast: request.rollType === "spellcast",
  }).map((edge) => ({
    ...edge,
    label: edge.source ? name(edge.source) : edge.label,
  }));
  if (prepared.length === 0) return request;
  return { ...request, edges: [...prepared, ...(request.edges ?? [])] };
}

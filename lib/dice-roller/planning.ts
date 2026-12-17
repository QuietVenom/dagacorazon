import type { CardRollRequest } from "@/lib/card-runtime";
import { completeCardRollRequest } from "@/lib/card-roll-bridge";
import {
  DIE_SIDES,
  normalizeDamage,
  parseDamageExpression,
} from "@/lib/dice";
import type {
  CompletedRollAttempt,
  DicePool,
  DiceRollResult,
  DiceSpec,
  DiceTone,
  RollAttempt,
  RollEdgeDie,
  VisualDie,
} from "@/lib/dice-roller/contracts";

export const MAX_VISUAL_DICE = 12;
export const MIN_ROLL_MODIFIER = -99;
export const MAX_ROLL_MODIFIER = 99;
export const MAX_DICE_PER_SIDE = 99;

type RandomSource = () => number;

interface PlanOptions {
  id: string;
  random?: RandomSource;
  /** Advantage or disadvantage; counts only on a Duality Roll. */
  edge?: RollEdgeDie;
}

/** The d6 of advantage or disadvantage, rolled with the Duality Dice. */
function edgeDie(edge: RollEdgeDie): DiceSpec {
  return { sides: 6, tone: edge };
}

function edgeExpression(expression: string, edge?: RollEdgeDie): string {
  return edge ? `${expression} ${edge === "advantage" ? "+" : "−"} 1d6` : expression;
}

interface DualityPlanOptions extends PlanOptions {
  hopeLabel?: string;
  fearLabel?: string;
  /** The Mod set in the dice panel, added to the two dice. */
  modifier?: number;
}

function randomDie(sides: number, random: RandomSource): number {
  return Math.floor(random() * sides) + 1;
}

function cloneRequest(request: CardRollRequest): CardRollRequest {
  return {
    ...request,
    dice: request.dice.map((die) => ({ ...die })),
    source: { ...request.source },
    selectedDice: request.selectedDice ? [...request.selectedDice] : undefined,
    additionalDiceSources: request.additionalDiceSources?.map((source) => ({
      ...source,
    })),
    modifierSources: request.modifierSources?.map((source) => ({ ...source })),
    spellcastSources: request.spellcastSources?.map((source) => ({
      ...source,
    })),
    selectedSpellcastSource: request.selectedSpellcastSource
      ? { ...request.selectedSpellcastSource }
      : undefined,
    bonuses: request.bonuses?.map((bonus) => ({ ...bonus })),
    edges: request.edges?.map((edge) => ({ ...edge })),
  };
}

function splitVisualDice(
  dice: readonly DiceSpec[],
  attemptId: string,
  random: RandomSource,
): Pick<RollAttempt, "visualDice" | "extraValues"> {
  const visualDice: VisualDie[] = dice
    .slice(0, MAX_VISUAL_DICE)
    .map((die, index) => ({
      ...die,
      id: `${attemptId}:${index}`,
    }));
  const extraValues = dice
    .slice(MAX_VISUAL_DICE)
    .map((die) => randomDie(die.sides, random));
  return { visualDice, extraValues };
}

function buildAttempt(
  attempt: Omit<RollAttempt, "visualDice" | "extraValues">,
  random: RandomSource,
): RollAttempt {
  return {
    ...attempt,
    ...splitVisualDice(attempt.dice, attempt.id, random),
  };
}

export function clampRollModifier(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(
    MAX_ROLL_MODIFIER,
    Math.max(MIN_ROLL_MODIFIER, Math.trunc(value)),
  );
}

export function activeDiceSides(pool: DicePool): number[] {
  return DIE_SIDES.filter((sides) => (pool[sides] ?? 0) > 0);
}

export function poolDiceCount(pool: DicePool): number {
  return DIE_SIDES.reduce(
    (total, sides) => total + Math.max(0, pool[sides] ?? 0),
    0,
  );
}

export function poolToDice(
  pool: DicePool,
  tone: DiceTone = "neutral",
): DiceSpec[] {
  const dice: DiceSpec[] = [];
  for (const sides of DIE_SIDES) {
    const count = Math.min(
      MAX_DICE_PER_SIDE,
      Math.max(0, Math.trunc(pool[sides] ?? 0)),
    );
    for (let index = 0; index < count; index += 1) {
      dice.push({ sides, tone });
    }
  }
  return dice;
}

export function diceExpression(
  dice: readonly Pick<DiceSpec, "sides">[],
  modifier: number,
): string {
  const counts = new Map<number, number>();
  const order: number[] = [];
  for (const die of dice) {
    if (!counts.has(die.sides)) order.push(die.sides);
    counts.set(die.sides, (counts.get(die.sides) ?? 0) + 1);
  }
  let expression = order
    .map((sides) => `${counts.get(sides)}d${sides}`)
    .join(" + ");
  if (modifier > 0) expression += ` + ${modifier}`;
  if (modifier < 0) expression += ` − ${Math.abs(modifier)}`;
  return expression;
}

export function poolExpression(pool: DicePool, modifier: number): string {
  return diceExpression(poolToDice(pool), clampRollModifier(modifier));
}

/**
 * The two Duality Dice and nothing else: a pool the player builds by hand
 * with exactly these is a Duality Roll, like the one the Duality button makes.
 */
export function isDualityPool(pool: DicePool): boolean {
  const sides = activeDiceSides(pool);
  return sides.length === 1 && sides[0] === 12 && pool[12] === 2;
}

export function planManualPool(
  pool: DicePool,
  modifier: number,
  { id, random = Math.random }: PlanOptions,
): RollAttempt | null {
  const dice = poolToDice(pool);
  if (dice.length === 0) return null;
  const nextModifier = clampRollModifier(modifier);
  return buildAttempt(
    {
      id,
      origin: "manual",
      presentation: "pool",
      expression: diceExpression(dice, nextModifier),
      modifier: nextModifier,
      dice,
    },
    random,
  );
}

export function planDuality({
  id,
  random = Math.random,
  hopeLabel,
  fearLabel,
  modifier = 0,
  edge,
}: DualityPlanOptions): RollAttempt {
  const nextModifier = clampRollModifier(modifier);
  const duality: DiceSpec[] = [
    { sides: 12, tone: "hope", label: hopeLabel },
    { sides: 12, tone: "fear", label: fearLabel },
  ];
  return buildAttempt(
    {
      id,
      origin: "duality",
      presentation: "duality",
      expression: edgeExpression(diceExpression(duality, nextModifier), edge),
      modifier: nextModifier,
      dice: edge ? [...duality, edgeDie(edge)] : duality,
      edge,
    },
    random,
  );
}

export function planDamage(
  expression: string,
  { id, random = Math.random }: PlanOptions,
): RollAttempt | null {
  const parsed = parseDamageExpression(expression);
  if (!parsed) return null;
  const dice = Array.from({ length: parsed.count }, () => ({
    sides: parsed.sides,
    tone: "damage" as const,
  }));
  return buildAttempt(
    {
      id,
      origin: "damage",
      presentation: "damage",
      expression: normalizeDamage(expression),
      modifier: parsed.modifier,
      dice,
    },
    random,
  );
}

export function planCardRequest(
  request: CardRollRequest,
  { id, random = Math.random, edge }: PlanOptions,
): RollAttempt | null {
  if (request.dice.length === 0) return null;
  const snapshot = cloneRequest(request);
  const requested: DiceSpec[] = snapshot.dice.map((die) => ({
    sides: die.sides,
    tone: die.tone ?? "neutral",
  }));
  const duality =
    snapshot.rollType !== "damage" &&
    requested.length === 2 &&
    requested[0].tone === "hope" &&
    requested[1].tone === "fear";
  // The d6 belongs to a Duality Roll only; the request keeps its own dice.
  const rolledEdge = duality ? edge : undefined;
  const dice = rolledEdge ? [...requested, edgeDie(rolledEdge)] : requested;
  return buildAttempt(
    {
      id,
      origin: "card",
      presentation:
        snapshot.rollType === "damage"
          ? "damage"
          : duality
            ? "duality"
            : "pool",
      expression: edgeExpression(
        diceExpression(requested, snapshot.modifier),
        rolledEdge,
      ),
      modifier: snapshot.modifier,
      dice,
      edge: rolledEdge,
      request: snapshot,
    },
    random,
  );
}

function validateValues(
  dice: readonly DiceSpec[],
  values: readonly number[],
): void {
  if (
    dice.length !== values.length ||
    values.some(
      (value, index) =>
        !Number.isInteger(value) || value < 1 || value > dice[index].sides,
    )
  ) {
    throw new RangeError("Dice values do not match the roll attempt.");
  }
}

export function randomVisualValues(
  attempt: RollAttempt,
  random: RandomSource = Math.random,
): number[] {
  return attempt.visualDice.map((die) => randomDie(die.sides, random));
}

export function completeRollAttempt(
  attempt: RollAttempt,
  visualValues: readonly number[],
  resultId: string,
): CompletedRollAttempt {
  validateValues(attempt.visualDice, visualValues);
  const values = [...visualValues, ...attempt.extraValues];
  validateValues(attempt.dice, values);

  let result: DiceRollResult;
  if (attempt.presentation === "duality") {
    // The modifier counts for a Duality Roll like for any other roll, whoever
    // asked for it: a card, the Companion, or the player's own Mod.
    // Hope, Fear, and a critical are read from the two Duality Dice alone.
    const edge = attempt.edge
      ? { kind: attempt.edge, value: values[2] }
      : undefined;
    result = {
      kind: "duality",
      hope: values[0],
      fear: values[1],
      modifier: attempt.modifier,
      edge,
      total:
        values[0] +
        values[1] +
        attempt.modifier +
        (edge ? (edge.kind === "advantage" ? edge.value : -edge.value) : 0),
    };
  } else {
    const rolls = [...values];
    result = {
      kind: attempt.presentation,
      expr: attempt.expression,
      rolls,
      modifier: attempt.modifier,
      total:
        rolls.reduce((total, value) => total + value, 0) + attempt.modifier,
    };
  }

  return {
    result,
    cardResult: attempt.request
      ? completeCardRollRequest(
          attempt.request,
          attempt.edge ? values.slice(0, -1) : values,
          resultId,
          attempt.edge
            ? { kind: attempt.edge, value: values[values.length - 1] }
            : undefined,
        )
      : undefined,
  };
}

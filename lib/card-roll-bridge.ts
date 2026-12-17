import type {
  CardCompletedRollResult,
  CardRollRequest,
} from "@/lib/card-runtime";

export const CARD_ROLL_REQUEST_EVENT = "dagacorazon:card-roll-request";
export const CARD_ROLL_RESULT_EVENT = "dagacorazon:card-roll-result";
export const CARD_ROLL_BONUS_EVENT = "dagacorazon:card-roll-bonus";

/**
 * A bonus, or a source of advantage or disadvantage, for the roll being
 * prepared, and the roll to prepare when none is.
 */
export interface CardRollBonusRequest {
  bonus?: { id: string; label: string; value: number };
  edge?: NonNullable<CardRollRequest["edges"]>[number];
  fallback: CardRollRequest;
}

export function completeCardRollRequest(
  request: CardRollRequest,
  values: readonly number[],
  resultId: string,
  /** The d6 of advantage or disadvantage rolled with a Duality Roll. */
  edge?: CardCompletedRollResult["edge"],
): CardCompletedRollResult {
  if (
    values.length !== request.dice.length ||
    values.some(
      (value, index) =>
        !Number.isInteger(value) || value < 1 || value > request.dice[index].sides,
    )
  ) {
    throw new RangeError("Card roll values do not match the request.");
  }
  const dice = request.dice.map((die, index) => ({
    ...die,
    value: values[index],
  }));
  const total =
    values.reduce((sum, value) => sum + value, request.modifier) +
    (edge ? (edge.kind === "advantage" ? edge.value : -edge.value) : 0);
  const duality =
    dice.length === 2 &&
    dice[0].tone === "hope" &&
    dice[1].tone === "fear";
  const critical = duality && values[0] === values[1];
  return {
    id: resultId,
    characterId: request.characterId,
    rollType: request.rollType,
    dice,
    modifier: request.modifier,
    edge,
    total,
    outcome: critical
      ? "critical"
      : request.difficulty === undefined
        ? undefined
        : total >= request.difficulty
          ? "success"
          : "failure",
    trait: request.trait,
    damageType: request.damageType,
    summary: request.summary,
    summaryValue: request.summary === "highest" ? Math.max(...values) : undefined,
    source: request.source,
    selectedSpellcastSource: request.selectedSpellcastSource,
  };
}

export function requestCardRoll(request: CardRollRequest): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<CardRollRequest>(CARD_ROLL_REQUEST_EVENT, {
      detail: request,
    }),
  );
}

/** Ask the dice interface to add a bonus to the roll it is preparing. */
export function requestCardRollBonus(request: CardRollBonusRequest): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<CardRollBonusRequest>(CARD_ROLL_BONUS_EVENT, {
      detail: request,
    }),
  );
}

export function publishCardRollResult(result: CardCompletedRollResult): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<CardCompletedRollResult>(CARD_ROLL_RESULT_EVENT, {
      detail: result,
    }),
  );
}

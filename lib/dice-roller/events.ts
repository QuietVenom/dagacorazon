import type {
  CardCompletedRollResult,
  CardRollRequest,
} from "@/lib/card-runtime";
import {
  CARD_ROLL_BONUS_EVENT,
  CARD_ROLL_REQUEST_EVENT,
  publishCardRollResult,
  type CardRollBonusRequest,
} from "@/lib/card-roll-bridge";
import { RULER_ACTIVE_EVENT } from "@/lib/canvas-range";
import { DAMAGE_ROLL_EVENT } from "@/lib/dice";

type Cleanup = () => void;

function subscribe<T>(
  eventName: string,
  listener: (detail: T) => void,
): Cleanup {
  const handler = (event: Event) =>
    listener((event as CustomEvent<T>).detail);
  window.addEventListener(eventName, handler);
  return () => window.removeEventListener(eventName, handler);
}

export function subscribeToDamageRolls(
  listener: (expression: string) => void,
): Cleanup {
  return subscribe(DAMAGE_ROLL_EVENT, listener);
}

export function subscribeToCardRolls(
  listener: (request: CardRollRequest) => void,
): Cleanup {
  return subscribe(CARD_ROLL_REQUEST_EVENT, listener);
}

export function subscribeToCardRollBonuses(
  listener: (request: CardRollBonusRequest) => void,
): Cleanup {
  return subscribe(CARD_ROLL_BONUS_EVENT, listener);
}

export function subscribeToRulerActivity(
  listener: (active: boolean) => void,
): Cleanup {
  return subscribe(RULER_ACTIVE_EVENT, listener);
}

export function publishSourcedRollResult(
  result: CardCompletedRollResult,
): void {
  publishCardRollResult(result);
}

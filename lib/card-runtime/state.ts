import type {
  CardStateDefinition,
} from "@/lib/card-types/features";
import type { NumericExpression } from "@/lib/card-types/primitives";
import type { PlayerCharacterSheet } from "@/lib/player-character";
import {
  CardActionError,
  cardStateKey,
  type CharacterCardInstance,
  type CharacterCardStateValue,
} from "@/lib/card-runtime/contracts";
import {
  assertValidCharacterCardCollection,
  initialStateValue,
  resolveEffectiveCardFeatures,
} from "@/lib/card-runtime/collection";
import {
  evaluateCardNumericExpression,
  resolveCardStateDie,
  resolveCardUsageLimit,
  resolveWhenCharacterContextAvailable,
  type EvaluationContext,
} from "@/lib/card-runtime/evaluation";

export type CardStateOperation =
  | "set"
  | "clear"
  | "increment"
  | "decrement"
  | "spend"
  | "advance"
  | "store"
  | "roll";

/**
 * Upper bound for a state change. Removing from a pool never needs the bound,
 * so that correction stays possible while a Trait-derived bound is unresolved;
 * every other operation still requires it.
 */
function upperBound(
  expression: NumericExpression,
  context: EvaluationContext,
  operation: CardStateOperation,
): number {
  if (operation !== "decrement" && operation !== "spend") {
    return evaluateCardNumericExpression(expression, context);
  }
  return (
    resolveWhenCharacterContextAvailable(() =>
      evaluateCardNumericExpression(expression, context),
    ) ?? Number.POSITIVE_INFINITY
  );
}

export function mutateCardState(input: {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  instanceId: string;
  featureId: string;
  stateId: string;
  operation: CardStateOperation;
  value?: number | string | boolean | string[];
  amount?: number;
  values?: number[];
  random?: () => number;
  lifecycleWindow?: "longRest";
}): CharacterCardInstance[] {
  assertValidCharacterCardCollection(input.cards);
  const index = input.cards.findIndex((card) => card.id === input.instanceId);
  const instance = input.cards[index];
  if (!instance) throw new CardActionError("card-not-found");
  const feature = resolveEffectiveCardFeatures(instance).find(
    (candidate) => candidate.feature.id === input.featureId,
  )?.feature;
  const definition = feature?.states.find(
    (candidate) => candidate.id === input.stateId,
  );
  const key = cardStateKey(input.featureId, input.stateId);
  const current = instance.states[key];
  if (!feature || !definition || !current) {
    throw new CardActionError("invalid-state");
  }

  const context: EvaluationContext = {
    character: input.character,
    cards: input.cards,
    source: instance,
    feature,
  };
  const amount = input.amount ?? 1;
  const random = input.random ?? Math.random;
  let next: CharacterCardStateValue;

  if (input.operation === "clear") {
    next = initialStateValue(definition);
  } else if (definition.kind === "counter" || definition.kind === "tokens") {
    if (current.kind !== definition.kind) throw new CardActionError("invalid-state");
    const requested =
      input.operation === "set"
        ? Number(input.value)
        : input.operation === "increment"
          ? current.value + amount
          : input.operation === "decrement" || input.operation === "spend"
            ? current.value - amount
            : Number.NaN;
    const minimum = definition.minimum ?? 0;
    const maximum = definition.maximum
      ? upperBound(definition.maximum, context, input.operation)
      : Number.POSITIVE_INFINITY;
    const correctingExcess =
      current.value > maximum &&
      (input.operation === "decrement" || input.operation === "spend") &&
      requested < current.value;
    if (!Number.isSafeInteger(requested) || requested < minimum || (requested > maximum && !correctingExcess)) {
      throw new CardActionError("invalid-state");
    }
    next = { kind: definition.kind, value: requested };
  } else if (definition.kind === "storedResults") {
    if (current.kind !== "storedResults") throw new CardActionError("invalid-state");
    if (input.operation !== "store" && input.operation !== "roll" && input.operation !== "spend") {
      throw new CardActionError("invalid-state");
    }
    if (input.operation === "spend") {
      if (!Number.isInteger(input.value) || !current.values.includes(Number(input.value))) {
        throw new CardActionError("invalid-state");
      }
      const spendIndex = current.values.indexOf(Number(input.value));
      next = {
        kind: "storedResults",
        values: current.values.filter((_, valueIndex) => valueIndex !== spendIndex),
      };
    } else {
      const additions =
        input.operation === "roll"
          ? Array.from({ length: amount }, () => Math.floor(random() * definition.die) + 1)
          : (input.values ?? []);
      if (additions.some((value) => !Number.isInteger(value) || value < 1 || value > definition.die)) {
        throw new CardActionError("invalid-state");
      }
      const capacity = evaluateCardNumericExpression(definition.capacity, context);
      if (current.values.length + additions.length > capacity) {
        throw new CardActionError("invalid-state");
      }
      next = { kind: "storedResults", values: [...current.values, ...additions] };
    }
  } else if (definition.kind === "dicePool") {
    if (current.kind !== "dicePool") throw new CardActionError("invalid-state");
    const requested =
      input.operation === "set"
        ? Number(input.value)
        : input.operation === "increment"
          ? current.remaining + amount
          : input.operation === "decrement" || input.operation === "spend"
            ? current.remaining - amount
            : Number.NaN;
    const maximum = definition.capacity
      ? upperBound(definition.capacity, context, input.operation)
      : Number.POSITIVE_INFINITY;
    if (!Number.isFinite(requested) || requested < 0 || requested > maximum) {
      throw new CardActionError("invalid-state");
    }
    next = { kind: "dicePool", remaining: requested };
  } else if (definition.kind === "stepDie") {
    if (current.kind !== "stepDie") throw new CardActionError("invalid-state");
    const requested =
      input.operation === "set"
        ? Number(input.value)
        : input.operation === "advance" || input.operation === "increment"
          ? current.face + amount
          : input.operation === "decrement"
            ? current.face - amount
            : Number.NaN;
    const maximum = resolveCardStateDie(definition, input.character, input.cards);
    if (
      requested > maximum &&
      (input.operation === "advance" || input.operation === "increment") &&
      definition.overflow
    ) {
      const overflowDefinition = feature.states.find(
        (candidate): candidate is Extract<CardStateDefinition, { kind: "mode" }> =>
          candidate.id === definition.overflow?.stateId && candidate.kind === "mode",
      );
      if (!overflowDefinition || !overflowDefinition.options.includes(definition.overflow.value)) {
        throw new CardActionError("invalid-state");
      }
      return input.cards.map((card, cardIndex) => cardIndex === index ? {
        ...card,
        states: {
          ...card.states,
          [key]: { kind: "stepDie", face: definition.initialFace },
          [cardStateKey(input.featureId, overflowDefinition.id)]: { kind: "mode", value: definition.overflow!.value },
        },
      } : card);
    }
    if (
      !Number.isInteger(requested) ||
      requested < 1 ||
      requested > maximum
    ) {
      throw new CardActionError("invalid-state");
    }
    next = { kind: "stepDie", face: requested };
  } else if (definition.kind === "toggle") {
    if (input.operation !== "set" || typeof input.value !== "boolean") {
      throw new CardActionError("invalid-state");
    }
    next = { kind: "toggle", value: input.value };
  } else if (definition.kind === "mode") {
    if (
      input.operation !== "set" ||
      typeof input.value !== "string" ||
      !definition.options.includes(input.value)
    ) {
      throw new CardActionError("invalid-state");
    }
    // NOTE (possible generalization, not applied; owner decision 2026-12-13):
    // Transcendence is the one card with two choices that exclude each other.
    // A mode could declare "not the value of that other mode" instead. Worth
    // doing when a second case exists (tasks 23.14l).
    if (
      instance.definitionId === "subclass.sorcerer.elemental-origin.mastery" &&
      input.featureId === "transcendence" &&
      (input.stateId === "first-benefit" || input.stateId === "second-benefit")
    ) {
      const active = instance.states[cardStateKey(input.featureId, "transcendence")];
      const otherStateId = input.stateId === "first-benefit" ? "second-benefit" : "first-benefit";
      const other = instance.states[cardStateKey(input.featureId, otherStateId)];
      if (
        active?.kind === "mode" &&
        active.value === "active" &&
        (input.value === "none" || (other?.kind === "mode" && other.value === input.value))
      ) {
        throw new CardActionError("invalid-state");
      }
    }
    next = { kind: "mode", value: input.value };
  } else if (definition.kind === "selectedValue") {
    const value = Number(input.value);
    if (
      input.operation !== "set" ||
      (definition.changeWindow !== undefined && input.lifecycleWindow !== definition.changeWindow) ||
      !Number.isFinite(value) ||
      value < definition.minimum ||
      value > definition.maximum
    ) {
      throw new CardActionError("invalid-state");
    }
    next = { kind: "selectedValue", value };
  } else if (definition.kind === "beastform") {
    throw new CardActionError("invalid-state");
  } else if (definition.kind === "textNote") {
    if (current.kind !== "textNote" || input.operation !== "set" || typeof input.value !== "string" || input.value.length > definition.maximumLength) {
      throw new CardActionError("invalid-state");
    }
    next = { kind: "textNote", value: input.value };
  } else if (definition.kind === "multiSelect") {
    const values = input.value;
    if (
      current.kind !== "multiSelect" ||
      input.operation !== "set" ||
      !Array.isArray(values) ||
      values.length !== definition.exact ||
      new Set(values).size !== values.length ||
      values.some((value) => !definition.options.includes(value))
    ) {
      throw new CardActionError("invalid-state");
    }
    next = { kind: "multiSelect", values: [...values] };
  } else if (definition.kind === "experienceBonus") {
    const ids = input.value;
    const owned = new Set(input.character.experiences.map((experience) => experience.id));
    if (
      current.kind !== "experienceBonus" ||
      input.operation !== "set" ||
      !Array.isArray(ids) ||
      !definition.tiers.some((tier) => tier.count === ids.length) ||
      new Set(ids).size !== ids.length ||
      ids.some((id) => typeof id !== "string" || !owned.has(id))
    ) {
      throw new CardActionError("invalid-state");
    }
    next = { kind: "experienceBonus", experienceIds: [...ids] };
  } else {
    if (definition.kind !== "usage" || current.kind !== "usage") {
      throw new CardActionError("invalid-state");
    }
    const requested =
      input.operation === "set"
        ? Number(input.value)
        : input.operation === "increment"
          ? current.used + amount
          : input.operation === "decrement"
            ? current.used - amount
            : Number.NaN;
    const limit = resolveCardUsageLimit(
      input.character,
      input.cards,
      instance,
      feature,
      definition,
    );
    if (!Number.isFinite(requested) || requested < 0 || requested > limit) {
      throw new CardActionError("invalid-state");
    }
    next = { kind: "usage", used: requested };
  }

  return input.cards.map((card, cardIndex) =>
    cardIndex === index
      ? { ...card, states: { ...card.states, [key]: next } }
      : card,
  );
}

/** Whether a declared limited use of a card the character holds is spent. */
export function cardUseSpent(
  cards: readonly CharacterCardInstance[],
  use: { definitionId: string; featureId: string; stateId: string },
): boolean {
  const state = cards.find((card) => card.definitionId === use.definitionId)?.states[
    cardStateKey(use.featureId, use.stateId)
  ];
  return state?.kind === "usage" && state.used > 0;
}

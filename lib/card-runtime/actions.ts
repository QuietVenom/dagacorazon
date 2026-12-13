import type { CardCondition } from "@/lib/card-types/primitives";
import type {
  CardActionDefinition,
  CardFeatureDefinition,
} from "@/lib/card-types/features";
import type {
  PlayerCharacterSheet,
} from "@/lib/player-character";
import {
  CardActionError,
  cardStateKey,
  type CardActionErrorCode,
  type AppliedCardRollModifier,
  type AppliedCardTriggerMutation,
  type CardCompletedRollResult,
  type CardExternalInstruction,
  type CardManualRollChange,
  type CardRollRequest,
  type CharacterCardInstance,
  type ExecuteCardActionInput,
  type ExecuteCardActionResult,
} from "@/lib/card-runtime/contracts";
import {
  assertValidCharacterCardCollection,
  isCardInstanceActive,
} from "@/lib/card-runtime/collection";
import {
  conditionMatches,
  firstUnmetCondition,
  evaluateCardNumericExpression,
  resolveCardUsageLimit,
  type EvaluationContext,
} from "@/lib/card-runtime/evaluation";
import {
  isDomainActionRestrictedByBeastform,
} from "@/lib/card-runtime/beastform-profile";
import {
  actionSteps,
  findAction,
  selectedCard,
  triggerContext,
  usageState,
} from "@/lib/card-runtime/action-context";
import { executeActionSteps } from "@/lib/card-runtime/action-steps";

export function executeCardAction(
  input: ExecuteCardActionInput,
): ExecuteCardActionResult {
  assertValidCharacterCardCollection(input.cards);
  const { source, definition, feature, action } = findAction(input);
  if (!isCardInstanceActive(source)) throw new CardActionError("inactive-card");
  if (isDomainActionRestrictedByBeastform(input.cards, input.character, definition)) {
    throw new CardActionError("beastform-restricted");
  }
  const trigger = triggerContext(input);
  const context: EvaluationContext = {
    character: input.character,
    cards: input.cards,
    source,
    feature,
    trigger,
    selections: input.selections,
    completedRoll: input.completedRoll,
    inputs: input.inputs,
  };
  const unmet =
    firstUnmetCondition(feature.activation, context) ??
    firstUnmetCondition(action.condition, context);
  if (unmet) throw new CardActionError("condition-not-met", unmet);
  for (const declared of action.inputs ?? []) {
    const value = input.inputs?.[declared.id];
    const minimum = evaluateCardNumericExpression(declared.minimum, context);
    const maximum = evaluateCardNumericExpression(declared.maximum, context);
    if (!Number.isSafeInteger(value) || Number(value) < minimum || Number(value) > maximum) {
      throw new CardActionError("invalid-action-input");
    }
  }
  if (
    action.completedRollSourceActionId &&
    input.completedRoll?.source?.actionId !== action.completedRollSourceActionId
  ) {
    throw new CardActionError("invalid-roll-context");
  }

  // NOTE (possible generalization, not applied; owner decision 2026-12-13):
  // see the same note on Transcendence in `state.ts` (tasks 23.14l).
  if (
    definition.id === "subclass.sorcerer.elemental-origin.mastery" &&
    feature.id === "transcendence" &&
    action.id === "become-transcendent"
  ) {
    const first = source.states[cardStateKey(feature.id, "first-benefit")];
    const second = source.states[cardStateKey(feature.id, "second-benefit")];
    if (
      first?.kind !== "mode" ||
      second?.kind !== "mode" ||
      first.value === "none" ||
      second.value === "none" ||
      first.value === second.value
    ) {
      throw new CardActionError("invalid-selection");
    }
  }

  const usage = usageState(source, feature, action);
  if (
    usage &&
    usage.value.used >=
      resolveCardUsageLimit(input.character, input.cards, source, feature, usage.definition)
  ) {
    throw new CardActionError("usage-exhausted");
  }

  for (const selection of action.selections) {
    selectedCard(input, selection.id, selection.zone);
  }
  const steps = actionSteps(action, input.alternativeId, context);

  let character: PlayerCharacterSheet = {
    ...input.character,
    marked: { ...input.character.marked },
  };
  let cards = input.cards.map((card) => ({
    ...card,
    location: { ...card.location },
    states: { ...card.states },
  })) as CharacterCardInstance[];
  const rollModifiers: AppliedCardRollModifier[] = [];
  const triggerMutations: AppliedCardTriggerMutation[] = [];
  const rollRequests: CardRollRequest[] = [];
  const transformedRolls: CardCompletedRollResult[] = [];
  const externalInstructions: CardExternalInstruction[] = [];
  const manualRollChanges: CardManualRollChange[] = [];

  const draft = executeActionSteps({
    command: input,
    definition,
    feature,
    action,
    source,
    trigger,
    context,
    steps,
    draft: {
      character,
      cards,
      rollModifiers,
      triggerMutations,
      rollRequests,
      transformedRolls,
      externalInstructions,
      manualRollChanges,
    },
  });
  character = draft.character;
  cards = draft.cards;

  if (usage && usage.definition.consume !== "manual") {
    const sourceIndex = cards.findIndex((card) => card.id === source.id);
    const key = cardStateKey(feature.id, usage.definition.id);
    const current = cards[sourceIndex]?.states[key];
    if (sourceIndex < 0 || current?.kind !== "usage") {
      throw new CardActionError("action-not-found");
    }
    cards[sourceIndex] = {
      ...cards[sourceIndex],
      states: {
        ...cards[sourceIndex].states,
        [key]: { kind: "usage", used: current.used + 1 },
      },
    };
  }

  return {
    character,
    cards,
    rollModifiers,
    triggerMutations,
    rollRequests,
    transformedRolls,
    externalInstructions,
    manualRollChanges,
  };
}

export function getCardActionAvailability(
  input: ExecuteCardActionInput,
): { available: true } | { available: false; reason: CardActionErrorCode; condition?: CardCondition } {
  try {
    executeCardAction(input);
    return { available: true };
  } catch (error) {
    if (error instanceof CardActionError) {
      return { available: false, reason: error.code, condition: error.condition };
    }
    throw error;
  }
}

export function isCardActionConditionMet(input: {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  source: CharacterCardInstance;
  feature: CardFeatureDefinition;
  action: CardActionDefinition;
}): boolean {
  return conditionMatches(input.action.condition, {
    character: input.character,
    cards: input.cards,
    source: input.source,
    feature: input.feature,
  });
}

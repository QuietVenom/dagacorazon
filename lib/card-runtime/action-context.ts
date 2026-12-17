import type {
  CardActionDefinition,
  CardFeatureDefinition,
  CardStateDefinition,
} from "@/lib/card-types/features";
import type { CardDefinition } from "@/lib/card-types/catalog";
import {
  CardActionError,
  cardStateKey,
  type CardRuntimeSource,
  type CardTriggerContext,
  type CharacterCardInstance,
  type CharacterCardStateValue,
  type ExecuteCardActionInput,
} from "@/lib/card-runtime/contracts";
import {
  definitionFor,
  resolveEffectiveCardFeatures,
} from "@/lib/card-runtime/collection";
import {
  conditionMatches,
  type EvaluationContext,
} from "@/lib/card-runtime/evaluation";

export function findAction(input: ExecuteCardActionInput): {
  source: CharacterCardInstance;
  definition: CardDefinition;
  feature: CardFeatureDefinition;
  action: CardActionDefinition;
} {
  const source = input.cards.find((card) => card.id === input.sourceInstanceId);
  if (!source) throw new CardActionError("card-not-found");
  const resolved = resolveEffectiveCardFeatures(source).find(
    ({ feature }) => feature.id === input.featureId,
  );
  const definition = resolved?.definition;
  const feature = resolved?.feature;
  const action = feature?.actions.find((item) => item.id === input.actionId);
  if (!definition || !feature || !action) {
    throw new CardActionError("action-not-found");
  }
  return { source, definition, feature, action };
}

export function triggerContext(input: ExecuteCardActionInput): CardTriggerContext | undefined {
  if (input.trigger) return input.trigger;
  if (input.completedRoll && input.completedRoll.rollType !== "duality") {
    return {
      id: input.completedRoll.id,
      kind: "roll",
      rollType: input.completedRoll.rollType,
      timing: "resolved",
    };
  }
  if (!input.roll) return undefined;
  return {
    id: input.roll.id,
    kind: "roll",
    rollType: input.roll.rollType,
    timing: input.roll.status,
  };
}

export function selectedCard(
  input: ExecuteCardActionInput,
  selectionId: string,
  zone: "loadout" | "vault" = "vault",
): CharacterCardInstance {
  const instanceId = input.selections?.[selectionId];
  const selected = input.cards.find((card) => card.id === instanceId);
  if (
    !selected ||
    selected.location.kind !== "domain" ||
    selected.location.zone !== zone ||
    definitionFor(selected).family !== "domain"
  ) {
    throw new CardActionError("invalid-selection");
  }
  return selected;
}

export function runtimeSource(
  source: CharacterCardInstance,
  definition: CardDefinition,
  feature: CardFeatureDefinition,
  action: CardActionDefinition,
  mechanicId: string,
): CardRuntimeSource {
  return {
    instanceId: source.id,
    definitionId: definition.id,
    featureId: feature.id,
    actionId: action.id,
    mechanicId,
  };
}

export function usageState(
  source: CharacterCardInstance,
  feature: CardFeatureDefinition,
  action: CardActionDefinition,
): { definition: Extract<CardStateDefinition, { kind: "usage" }>; value: Extract<CharacterCardStateValue, { kind: "usage" }> } | undefined {
  if (!action.usageStateId) return undefined;
  const definition = feature.states.find(
    (state): state is Extract<CardStateDefinition, { kind: "usage" }> =>
      state.id === action.usageStateId && state.kind === "usage",
  );
  const value = source.states[cardStateKey(feature.id, action.usageStateId)];
  if (!definition || value?.kind !== "usage") {
    throw new CardActionError("action-not-found");
  }
  return { definition, value };
}

export function actionSteps(
  action: CardActionDefinition,
  alternativeId: string | undefined,
  context: EvaluationContext,
  alternativeIds?: readonly string[],
): CardActionDefinition["steps"] {
  const alternatives = action.alternatives ?? [];
  if (alternatives.length === 0) {
    if (alternativeId !== undefined) {
      throw new CardActionError("invalid-alternative");
    }
    return action.steps;
  }
  if (action.alternativeChoice === "several") {
    // One or more, none twice; the action's own steps run once for each.
    const picked = alternativeIds ?? [];
    if (picked.length === 0 || new Set(picked).size !== picked.length) {
      throw new CardActionError("invalid-alternative");
    }
    return alternatives
      .filter((item) => picked.includes(item.id))
      .flatMap((item, _index, chosen) => {
        if (chosen.length !== picked.length || !conditionMatches(item.condition, context)) {
          throw new CardActionError("invalid-alternative");
        }
        return [...action.steps, ...item.steps];
      });
  }
  const alternative = alternatives.find((item) => item.id === alternativeId);
  if (!alternative || !conditionMatches(alternative.condition, context)) {
    throw new CardActionError("invalid-alternative");
  }
  return [...action.steps, ...alternative.steps];
}

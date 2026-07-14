import type {
  CardResource,
  CardResourceOperation,
} from "@/lib/card-types/primitives";
import type { PlayerCharacterSheet } from "@/lib/player-character";
import {
  PlayerResourceError,
  applyPlayerResourceChange,
} from "@/lib/player-resource";
import {
  CardActionError,
  type CharacterCardInstance,
} from "@/lib/card-runtime/contracts";
import {
  getActiveCardInstances,
  resolveEffectiveCardFeatures,
} from "@/lib/card-runtime/collection";
import {
  conditionMatches,
  resolvePlayerCharacterStatsWithCards,
  type EvaluationContext,
} from "@/lib/card-runtime/evaluation";

export function applyCharacterResource(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
  resource: CardResource,
  operation: CardResourceOperation,
  amount: number,
): PlayerCharacterSheet {
  if (isCardResourceOperationRestricted(character, cards, resource, operation)) {
    throw new CardActionError("resource-restricted");
  }
  try {
    return applyPlayerResourceChange(
      character,
      resource,
      operation,
      amount,
      resolvePlayerCharacterStatsWithCards(character, cards),
    );
  } catch (error) {
    if (error instanceof PlayerResourceError) throw new CardActionError(error.code);
    throw error;
  }
}

export function isCardResourceOperationRestricted(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
  resource: CardResource,
  operation: CardResourceOperation,
): boolean {
  return getActiveCardInstances(cards).some((source) => {
    return resolveEffectiveCardFeatures(source).some(({ feature }) => {
      const context: EvaluationContext = { character, cards, source, feature };
      return conditionMatches(feature.activation, context) && feature.mechanics.some(
        (mechanic) =>
          mechanic.kind === "resourceRestriction" &&
          mechanic.resource === resource &&
          mechanic.operation === operation &&
          conditionMatches(mechanic.condition, context),
      );
    });
  });
}

import { getCardDefinition } from "@/lib/card-catalog";
import type {
  CardFeatureDefinition,
  CardStateDefinition,
} from "@/lib/card-types";

export function feature(
  cardId: string,
  featureId = "main",
): CardFeatureDefinition {
  const card = getCardDefinition(cardId);
  if (!card) throw new Error(`Missing test card ${cardId}`);
  const result = card.features.find((candidate) => candidate.id === featureId);
  if (!result) {
    throw new Error(`Missing test feature ${cardId}#${featureId}`);
  }
  return result;
}

export function state(
  cardId: string,
  stateId: string,
  featureId = "main",
): CardStateDefinition {
  const result = feature(cardId, featureId).states.find(
    (candidate) => candidate.id === stateId,
  );
  if (!result) {
    throw new Error(`Missing test state ${cardId}#${stateId}`);
  }
  return result;
}


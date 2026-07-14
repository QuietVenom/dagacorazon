import type { CardFeatureDefinition } from "@/lib/card-types";

/**
 * How useful a feature is during play, read from its definition:
 * - `actionable`: it has an action or a player-owned state to operate.
 * - `reminder`: rules text to remember, with nothing to operate.
 * - `passive`: only modifiers already applied to the character's numbers.
 */
export type CardFeatureGroup = "actionable" | "reminder" | "passive";

export const CARD_FEATURE_GROUP_ORDER: readonly CardFeatureGroup[] = [
  "actionable",
  "reminder",
  "passive",
];

export function classifyCardFeature(
  feature: Pick<CardFeatureDefinition, "actions" | "states" | "mechanics">,
): CardFeatureGroup {
  if (feature.actions.length > 0 || feature.states.length > 0) {
    return "actionable";
  }
  return feature.mechanics.length > 0 ? "passive" : "reminder";
}

/** A card belongs to the most useful group among its features. */
export function classifyCard(
  features: readonly Pick<
    CardFeatureDefinition,
    "actions" | "states" | "mechanics"
  >[],
): CardFeatureGroup {
  const groups = features.map(classifyCardFeature);
  return (
    CARD_FEATURE_GROUP_ORDER.find((group) => groups.includes(group)) ??
    "reminder"
  );
}

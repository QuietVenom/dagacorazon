import type { CardFeatureDefinition } from "@/lib/card-types/features";

/** An identifier as words: "rift-open" reads "Rift Open". */
export const humanizeId = (value: string) =>
  value.replace(/[-_]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

/**
 * The key of each label a feature's controls show. A language version of a
 * card holds one text per key in the feature's `labels`; the English text is
 * built from the definition (`englishFeatureLabels`), never written by hand.
 */
export const cardLabelKey = {
  action: (actionId: string) => `action.${actionId}`,
  state: (stateId: string) => `state.${stateId}`,
  option: (stateId: string, value: string) => `option.${stateId}.${value}`,
  input: (actionId: string, inputId: string) => `input.${actionId}.${inputId}`,
  alternative: (actionId: string, alternativeId: string) =>
    `alternative.${actionId}.${alternativeId}`,
  /** What the player tells the table: an external effect of the feature. */
  effect: (effect: string) => `effect.${effect}`,
};

/**
 * The English label of every control a feature declares, by key. It is what
 * the Sheet showed before labels had languages: an action, an option, and an
 * effect read as their identifier in words; a state, an input, and an
 * alternative carry the label their definition gives them.
 */
export function englishFeatureLabels(feature: CardFeatureDefinition): Record<string, string> {
  const labels: Record<string, string> = {};
  for (const state of feature.states) {
    labels[cardLabelKey.state(state.id)] = state.label;
    if ("options" in state) {
      for (const option of state.options) {
        labels[cardLabelKey.option(state.id, option)] = humanizeId(option);
      }
    }
  }
  for (const action of feature.actions) {
    labels[cardLabelKey.action(action.id)] = humanizeId(action.id);
    for (const input of action.inputs ?? []) {
      labels[cardLabelKey.input(action.id, input.id)] = input.label;
    }
    for (const alternative of action.alternatives ?? []) {
      labels[cardLabelKey.alternative(action.id, alternative.id)] = alternative.label;
    }
  }
  for (const mechanic of feature.mechanics) {
    if (mechanic.kind === "external") {
      labels[cardLabelKey.effect(mechanic.effect)] = humanizeId(mechanic.effect);
    }
  }
  return labels;
}

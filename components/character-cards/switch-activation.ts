import { copy } from "@/components/character-cards/copy";
import { fixedActionCosts } from "@/lib/card-chips";
import {
  getCardActionAvailability,
  type CharacterCardInstance,
  type ExecuteCardActionInput,
} from "@/lib/card-runtime";
import type { FeatureSwitches } from "@/lib/card-switches";
import type { CardFeatureDefinition, CardStateDefinition } from "@/lib/card-types";
import { cardActionErrorText } from "@/lib/card-ui";
import { t, type Language } from "@/lib/i18n-core";
import type { PlayerCharacterSheet } from "@/lib/player-character";

const costLabel = {
  hope: copy.chipHope,
  stress: copy.chipStress,
  hp: copy.chipHp,
  armorSlots: copy.chipArmorSlots,
} as const;

/**
 * What a card's switch needs when turning it on runs an action: the action's
 * fixed cost as text, the reason it cannot run now, and the call that runs it.
 * Undefined for a switch that is a plain change of its state.
 */
export function switchActivation({
  language,
  character,
  cards,
  instance,
  feature,
  state,
  switches,
  onExecute,
}: {
  language: Language;
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  instance: CharacterCardInstance;
  feature: CardFeatureDefinition;
  state: CardStateDefinition;
  switches: FeatureSwitches;
  onExecute: (input: ExecuteCardActionInput) => void;
}) {
  const actionId = switches.switches.find(
    (item) => item.stateId === state.id,
  )?.activationActionId;
  const action = feature.actions.find((item) => item.id === actionId);
  if (!action) return undefined;
  const input: ExecuteCardActionInput = {
    character,
    cards,
    sourceInstanceId: instance.id,
    featureId: feature.id,
    actionId: action.id,
    selectedDice: [],
    selections: {},
    inputs: {},
  };
  const availability = getCardActionAvailability(input);
  const cost = fixedActionCosts(feature, action)
    .map((item) => `${item.amount} ${t(costLabel[item.resource], language)}`)
    .join(" + ");
  return {
    cost: cost || undefined,
    disabledReason: availability.available
      ? undefined
      : cardActionErrorText(availability.reason, language, {
          condition: availability.condition,
          feature,
        }),
    onActivate: () => onExecute(input),
  };
}

import { getCard } from "@/lib/card-catalog";
import {
  cardStateKey,
  getActiveBeastform,
  getActiveCardInstances,
  resolveEffectiveCardFeatures,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import { EMPTY_MODE_OPTION, switchPositions } from "@/lib/card-switches";
import type { CardStateDefinition } from "@/lib/card-types/features";
import { playerConditionLabel } from "@/lib/card-ui";
import { resourceLanguage, t, type Language } from "@/lib/i18n-core";
import type { PlayerCharacterSheet } from "@/lib/player-character";

type StoredState = CharacterCardInstance["states"][string] | undefined;

/**
 * Whether a declared state is on: a switch that rests off and is on now, or a
 * mode with an empty position that holds a choice made on the card. A switch
 * that rests on (a charge that a use spends) is a mark, not a mode.
 */
function isOn(state: CardStateDefinition, stored: StoredState): boolean {
  if (stored?.kind !== "toggle" && stored?.kind !== "mode") return false;
  if (state.kind !== "toggle" && state.kind !== "mode") return false;
  const positions = switchPositions(state);
  if (positions) {
    return state.default === positions.off && stored.value === positions.on;
  }
  return (
    state.kind === "mode" &&
    state.control === undefined &&
    state.default === EMPTY_MODE_OPTION &&
    stored.value !== EMPTY_MODE_OPTION
  );
}

/**
 * The names of what is on while the PDF is made and can change its numbers:
 * the switches and modes of active cards, the switches of equipped items, an
 * active Beastform, and the character's conditions. The PDF holds the numbers
 * the Sheet shows, so the player is told what they include.
 */
export function activeModes(input: {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  language: Language;
}): string[] {
  const { character, cards, language } = input;
  const content = resourceLanguage(language);
  const fromCards = getActiveCardInstances(cards).flatMap((instance) =>
    resolveEffectiveCardFeatures(instance)
      .filter(({ feature }) =>
        feature.states.some((state) =>
          isOn(state, instance.states[cardStateKey(feature.id, state.id)]),
        ),
      )
      .map(({ definition, feature }) => {
        const card = getCard(definition.id, content)?.content;
        const name = card?.features.find((entry) => entry.id === feature.id)?.name;
        return name && name !== card?.name ? `${card?.name} · ${name}` : (card?.name ?? feature.id);
      }),
  );
  const beastform = getActiveBeastform(cards, character, content);
  return [
    ...(beastform ? [beastform.name] : []),
    ...fromCards,
    ...character.equipment
      .filter((item) => item.equippedSlot && (item.switchesOn?.length ?? 0) > 0)
      .map((item) => item.name),
    ...(character.conditions ?? []).map((condition) =>
      t(playerConditionLabel[condition], language),
    ),
  ];
}

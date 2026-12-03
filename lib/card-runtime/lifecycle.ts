import type { CardStateDefinition } from "@/lib/card-types/features";
import type { CardLifecycleEvent } from "@/lib/card-types/primitives";
import type { PlayerCharacterSheet } from "@/lib/player-character";
import {
  CardActionError,
  cardStateKey,
  type CharacterCardInstance,
  type CharacterCardStateValue,
} from "@/lib/card-runtime/contracts";
import {
  initialStateValue,
  isCardInstanceActive,
  resolveEffectiveCardFeatures,
} from "@/lib/card-runtime/collection";
import {
  evaluateCardNumericExpression,
  resolveCardDiceSize,
  type EvaluationContext,
} from "@/lib/card-runtime/evaluation";
import { executeCardAction } from "@/lib/card-runtime/actions";

function refreshMatches(
  refresh: Extract<CardStateDefinition, { kind: "usage" }>["refresh"],
  event: CardLifecycleEvent,
): boolean {
  if (refresh === "rest") return event === "shortRest" || event === "longRest";
  if (refresh === "shortRest") return event === "shortRest";
  if (refresh === "longRest") return event === "longRest";
  if (refresh === "session") return event === "sessionStart";
  return false;
}

export function applyCardLifecycleEvent(
  cards: readonly CharacterCardInstance[],
  event: CardLifecycleEvent,
  options: {
    character?: PlayerCharacterSheet;
    random?: () => number;
    /** Run only the use refreshes or only the declared transitions. */
    phase?: "refresh" | "transitions";
  } = {},
): CharacterCardInstance[] {
  const refreshes = options.phase !== "transitions";
  const transitions = options.phase !== "refresh";
  return cards.map((instance) => {
    let states = instance.states;
    for (const { feature } of resolveEffectiveCardFeatures(instance)) {
      for (const state of feature.states) {
        const key = cardStateKey(feature.id, state.id);
        const current = states[key];
        if (
          refreshes &&
          state.kind === "beastform" &&
          current?.kind === "beastform" &&
          current.selection?.usedActionIds?.length &&
          (event === "shortRest" || event === "longRest")
        ) {
          states = {
            ...states,
            [key]: {
              kind: "beastform",
              selection: { ...current.selection, usedActionIds: [] },
            },
          };
        }
        if (refreshes && state.kind === "usage" && refreshMatches(state.refresh, event)) {
          if (current?.kind === "usage" && current.used !== 0) {
            states = { ...states, [key]: { kind: "usage", used: 0 } };
          }
        }
        for (const transition of transitions ? state.transitions ?? [] : []) {
          if (
            transition.event !== event &&
            !(
              transition.event === "rest" &&
              (event === "shortRest" || event === "longRest")
            )
          ) continue;
          let next: CharacterCardStateValue;
          if (transition.operation === "clear") {
            next = initialStateValue(state);
          } else if (transition.operation === "decrement") {
            if ((state.kind !== "counter" && state.kind !== "tokens") || current?.kind !== state.kind) throw new CardActionError("invalid-state");
            next = { kind: state.kind, value: Math.max(state.minimum ?? 0, current.value - transition.amount) };
          } else {
            if (!options.character) continue;
            // A gain (tokens placed, dice rolled) belongs to a card in play:
            // "Vault cards are inactive and do not influence play" (SRD,
            // Loadout & Vault). Refreshes and clears above still run, so a
            // vaulted card never keeps a spent use past its rest.
            if (!isCardInstanceActive(instance)) continue;
            const source = { ...instance, states };
            const context: EvaluationContext = {
              character: options.character,
              cards,
              source,
              feature,
            };
            if (transition.operation === "set") {
              const value = evaluateCardNumericExpression(transition.value, context);
              if (state.kind === "counter" || state.kind === "tokens") {
                next = { kind: state.kind, value };
              } else if (state.kind === "dicePool") {
                next = { kind: "dicePool", remaining: value };
              } else if (state.kind === "stepDie") {
                next = { kind: "stepDie", face: value };
              } else if (state.kind === "selectedValue") {
                next = { kind: "selectedValue", value };
              } else {
                throw new CardActionError("invalid-state");
              }
            } else {
              if (state.kind !== "storedResults") {
                throw new CardActionError("invalid-state");
              }
              const count = Math.max(
                0,
                Math.floor(evaluateCardNumericExpression(transition.dice.count, context)),
              );
              const random = options.random ?? Math.random;
              next = {
                kind: "storedResults",
                values: Array.from(
                  { length: count },
                  () => Math.floor(random() * resolveCardDiceSize(transition.dice, context.character, cards)) + 1,
                ),
              };
            }
          }
          states = { ...states, [key]: next };
        }
      }
    }
    return states === instance.states ? instance : { ...instance, states };
  });
}

/**
 * Runs a lifecycle event on the cards and the character. Actions that declare
 * the event run between the use refreshes and the transitions: a per-session
 * use is fresh when its action consumes it, and an amount read from stored
 * state is resolved before that state is cleared. An action that cannot run
 * (its use is spent, its condition is not met) is skipped.
 */
export function applyCardLifecycleEventWithCharacter(
  cards: readonly CharacterCardInstance[],
  event: CardLifecycleEvent,
  character: PlayerCharacterSheet,
  options: { random?: () => number } = {},
): { character: PlayerCharacterSheet; cards: CharacterCardInstance[] } {
  let nextCards = applyCardLifecycleEvent(cards, event, { character, phase: "refresh" });
  let nextCharacter = character;
  for (const instance of cards) {
    if (!isCardInstanceActive(instance)) continue;
    for (const { feature } of resolveEffectiveCardFeatures(instance)) {
      for (const action of feature.actions) {
        if (action.lifecycleEvent !== event) continue;
        try {
          const result = executeCardAction({
            character: nextCharacter,
            cards: nextCards,
            sourceInstanceId: instance.id,
            featureId: feature.id,
            actionId: action.id,
          });
          nextCharacter = result.character;
          nextCards = result.cards;
        } catch (error) {
          if (!(error instanceof CardActionError)) throw error;
        }
      }
    }
  }
  return {
    character: nextCharacter,
    cards: applyCardLifecycleEvent(nextCards, event, {
      character,
      random: options.random,
      phase: "transitions",
    }),
  };
}

export function completeShortRest(
  cards: readonly CharacterCardInstance[],
  character?: PlayerCharacterSheet,
): CharacterCardInstance[] {
  return applyCardLifecycleEvent(cards, "shortRest", { character });
}

export function completeLongRest(
  cards: readonly CharacterCardInstance[],
  character?: PlayerCharacterSheet,
): CharacterCardInstance[] {
  return applyCardLifecycleEvent(cards, "longRest", { character });
}

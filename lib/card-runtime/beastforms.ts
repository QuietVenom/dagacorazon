import {
  getBeastformDefinition,
  isValidBeastformFavorites,
  resolveBeastformSelection,
} from "@/lib/beastform-catalog";
import type {
  BeastformFavorite,
  BeastformSelection,
  ResolvedBeastform,
} from "@/lib/beastform-types";
import {
  characterTier,
  resolvePlayerCharacterStats,
  type PlayerCharacterSheet,
  type PlayerTraitKey,
} from "@/lib/player-character";
import {
  CardActionError,
  cardStateKey,
  type CardActionResult,
  type CardRollRequest,
  type CardRuntimeSource,
  type CharacterCardInstance,
} from "@/lib/card-runtime/contracts";
import {
  assertValidCharacterCardCollection,
} from "@/lib/card-runtime/collection";
import {
  deriveActiveCardModifiers,
} from "@/lib/card-runtime/evaluation";
import {
  deriveBeastformModifiers,
  druidCard,
  BEASTFORM_STATE_KEY,
  EVOLUTION_TRAIT_KEY,
  getActiveBeastform,
  leaveBeastform,
} from "@/lib/card-runtime/beastform-profile";
import { applyCharacterResource } from "@/lib/card-runtime/resources";

export interface EnterBeastformInput {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  selection: BeastformSelection;
  evolutionTrait?: PlayerTraitKey;
}

export function enterBeastform(input: EnterBeastformInput): {
  character: PlayerCharacterSheet;
  cards: CharacterCardInstance[];
  beastform: ResolvedBeastform;
} {
  assertValidCharacterCardCollection(input.cards);
  const source = druidCard(input.cards);
  const state = source?.states[BEASTFORM_STATE_KEY];
  if (!source || state?.kind !== "beastform" || state.selection) {
    throw new CardActionError("invalid-state");
  }
  if (!getBeastformDefinition(input.selection.definitionId)) {
    throw new CardActionError("invalid-selection");
  }
  let beastform: ResolvedBeastform;
  try {
    beastform = resolveBeastformSelection(
      input.selection,
      characterTier(resolvePlayerCharacterStats(input.character).level.value),
    );
  } catch {
    throw new CardActionError("invalid-selection");
  }
  const evolution = input.evolutionTrait !== undefined;
  const hopeCost = evolution ? 3 : 0;
  const stressCost = (evolution ? 0 : 1) + beastform.additionalStress;
  let character = applyCharacterResource(
    input.character,
    input.cards,
    "hope",
    "spend",
    hopeCost,
  );
  character = applyCharacterResource(
    character,
    input.cards,
    "stress",
    "mark",
    stressCost,
  );
  const cards = input.cards.map((card) =>
    card.id !== source.id
      ? { ...card, states: { ...card.states } }
      : {
          ...card,
          states: {
            ...card.states,
            [BEASTFORM_STATE_KEY]: { ...state, selection: structuredClone(input.selection) },
            [EVOLUTION_TRAIT_KEY]: {
              kind: "mode" as const,
              value: input.evolutionTrait ?? "none",
            },
          },
        },
  );
  return { character, cards, beastform };
}


export function applyBeastformCharacterEvent(input: {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  event: { kind: "damageCompleted"; severity: "minor" | "major" | "severe" } | { kind: "resourceChanged" };
}): CharacterCardInstance[] {
  let cards = input.cards.map((card) => ({ ...card, states: { ...card.states } }));
  if (input.event.kind === "damageCompleted" && input.event.severity === "severe") {
    cards = cards.map((card) => {
      if (card.definitionId !== "subclass.druid.warden-of-the-elements.foundation") return card;
      const key = cardStateKey("elemental-incarnation", "channeling");
      return card.states[key]?.kind === "mode"
        ? { ...card, states: { ...card.states, [key]: { kind: "mode" as const, value: "none" } } }
        : card;
    });
  }
  const active = getActiveBeastform(cards, input.character);
  if (!active) return cards;
  const maxHp = resolvePlayerCharacterStats(input.character, [
    ...deriveActiveCardModifiers(input.character, input.cards),
    ...deriveBeastformModifiers(input.cards, input.character),
  ]).maxHp.value;
  const lastHp = input.character.marked.hp >= maxHp;
  const fragile = active.features.some((feature) =>
    feature.effects.some(
      (effect) =>
        effect.kind === "exitOnDamage" &&
        input.event.kind === "damageCompleted" &&
        (input.event.severity === "major" || input.event.severity === "severe"),
    ),
  );
  return lastHp || fragile ? leaveBeastform(cards) : cards;
}

export function executeBeastformFeatureAction(input: {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  featureId: string;
  actionId: string;
}): CardActionResult {
  const active = getActiveBeastform(input.cards, input.character);
  const feature = active?.features.find((candidate) => candidate.id === input.featureId);
  const action = feature?.actions.find((candidate) => candidate.id === input.actionId);
  if (!active || !feature || !action) throw new CardActionError("action-not-found");
  const actionKey = `${feature.id}#${action.id}`;
  const sourceCard = druidCard(input.cards);
  const state = sourceCard?.states[BEASTFORM_STATE_KEY];
  if (!sourceCard || state?.kind !== "beastform" || !state.selection) throw new CardActionError("invalid-state");
  if (action.refresh === "rest" && state.selection.usedActionIds?.includes(actionKey)) {
    throw new CardActionError("usage-exhausted");
  }

  let character = input.character;
  for (const cost of action.costs) {
    character = applyCharacterResource(
      character,
      input.cards,
      cost.resource,
      cost.operation,
      cost.amount,
    );
  }
  const runtimeActionId = `beastform-${action.id}`;
  const source = (mechanicId: string): CardRuntimeSource => ({
    instanceId: sourceCard.id,
    definitionId: active.definitionId,
    featureId: feature.id,
    actionId: runtimeActionId,
    mechanicId,
  });
  const rollRequests: CardRollRequest[] = action.roll ? [{
    id: `${sourceCard.id}:${active.definitionId}:${feature.id}:${action.id}`,
    characterId: character.id,
    rollType: action.roll.rollType,
    dice: Array.from({ length: action.roll.count ?? 1 }, () => ({
      sides: action.roll!.die,
      tone: action.roll!.rollType === "damage" ? "damage" as const : "neutral" as const,
    })),
    modifier: 0,
    source: source("roll"),
  }] : [];
  const externalInstructions = action.instructions.map((instruction, index) => ({
    id: `${sourceCard.id}:${active.definitionId}:${feature.id}:${action.id}:${index}`,
    target: instruction.target,
    effect: instruction.effect,
    source: source(`instruction-${index + 1}`),
  }));
  const cards = action.refresh !== "rest" ? input.cards.map((card) => ({ ...card, states: { ...card.states } })) : input.cards.map((card) => {
    if (card.id !== sourceCard.id) return { ...card, states: { ...card.states } };
    const selection = state.selection!;
    return {
      ...card,
      states: {
        ...card.states,
        [BEASTFORM_STATE_KEY]: {
          ...state,
          selection: { ...selection, usedActionIds: [...(selection.usedActionIds ?? []), actionKey] },
        },
      },
    };
  });
  return { character, cards, rollRequests, externalInstructions };
}

export function restoreBeastformActionUse(
  cards: readonly CharacterCardInstance[],
  featureId: string,
  actionId: string,
): CharacterCardInstance[] {
  const druid = druidCard(cards);
  const state = druid?.states[BEASTFORM_STATE_KEY];
  if (!druid || state?.kind !== "beastform" || !state.selection) {
    throw new CardActionError("invalid-state");
  }
  const selection = state.selection;
  const actionKey = `${featureId}#${actionId}`;
  const usedActionIds = selection.usedActionIds;
  if (!usedActionIds?.includes(actionKey)) {
    throw new CardActionError("invalid-state");
  }
  return cards.map((card) =>
    card.id === druid.id
      ? {
          ...card,
          states: {
            ...card.states,
            [BEASTFORM_STATE_KEY]: {
              ...state,
              selection: {
                ...selection,
                usedActionIds: usedActionIds.filter((key) => key !== actionKey),
              },
            },
          },
        }
      : card,
  );
}

function withBeastformFavorites(
  cards: readonly CharacterCardInstance[],
  change: (favorites: BeastformFavorite[]) => BeastformFavorite[],
): CharacterCardInstance[] {
  const druid = druidCard(cards);
  const state = druid?.states[BEASTFORM_STATE_KEY];
  if (!druid || state?.kind !== "beastform") throw new CardActionError("invalid-state");
  const favorites = change(structuredClone(state.favorites ?? []));
  if (!isValidBeastformFavorites(favorites)) throw new CardActionError("invalid-state");
  return cards.map((card) =>
    card.id === druid.id
      ? {
          ...card,
          states: {
            ...card.states,
            [BEASTFORM_STATE_KEY]: { ...state, favorites },
          },
        }
      : { ...card, states: { ...card.states } },
  );
}

/**
 * Saves a build under a name for the form picker. A build already saved under
 * that name is replaced. It costs nothing and enters no form.
 */
export function saveBeastformFavorite(
  cards: readonly CharacterCardInstance[],
  name: string,
  selection: BeastformSelection,
): CharacterCardInstance[] {
  const favorite: BeastformFavorite = {
    name: name.trim(),
    selection: {
      definitionId: selection.definitionId,
      sourceDefinitionIds: [...selection.sourceDefinitionIds],
      advantageIds: [...selection.advantageIds],
      featureIds: [...selection.featureIds],
    },
  };
  return withBeastformFavorites(cards, (favorites) =>
    favorites.some((item) => item.name === favorite.name)
      ? favorites.map((item) => (item.name === favorite.name ? favorite : item))
      : [...favorites, favorite],
  );
}

export function removeBeastformFavorite(
  cards: readonly CharacterCardInstance[],
  name: string,
): CharacterCardInstance[] {
  return withBeastformFavorites(cards, (favorites) => {
    if (!favorites.some((item) => item.name === name)) {
      throw new CardActionError("invalid-state");
    }
    return favorites.filter((item) => item.name !== name);
  });
}

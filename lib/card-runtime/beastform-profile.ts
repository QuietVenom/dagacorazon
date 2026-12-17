import type { ResourceLanguage } from "@/lib/resource-types";
import { resolveBeastformSelection } from "@/lib/beastform-catalog";
import type { ResolvedBeastform } from "@/lib/beastform-types";
import type { CardDefinition } from "@/lib/card-types/catalog";
import {
  characterTier,
  resolvePlayerCharacterStats,
  type PlayerCharacterSheet,
  type PlayerStatModifier,
} from "@/lib/player-character";
import {
  cardStateKey,
  type CharacterCardInstance,
} from "@/lib/card-runtime/contracts";

export const BEASTFORM_STATE_KEY = cardStateKey("beastform", "beastform");
export const EVOLUTION_TRAIT_KEY = cardStateKey("hope-evolution", "evolution-trait");

/**
 * NOTE (possible generalization, not applied; owner decision 2026-12-13):
 * the Druid is the one class that takes a Beastform, so its card is found by
 * name. A class feature could declare that it holds the Beastform state.
 * Worth doing when a second class transforms (tasks 23.14l).
 */
export function druidCard(cards: readonly CharacterCardInstance[]): CharacterCardInstance | undefined {
  return cards.find((card) => card.definitionId === "class.druid");
}

/** The Beastform state the character holds, on the card that declares it. */
export function getBeastformState(
  cards: readonly CharacterCardInstance[],
): Extract<CharacterCardInstance["states"][string], { kind: "beastform" }> | undefined {
  const state = druidCard(cards)?.states[BEASTFORM_STATE_KEY];
  return state?.kind === "beastform" ? state : undefined;
}

/** Whether this card is the one that carries the character's Beastform. */
export function isBeastformSourceCard(
  cards: readonly CharacterCardInstance[],
  instance: CharacterCardInstance,
): boolean {
  return druidCard(cards)?.id === instance.id;
}

export function getActiveBeastform(
  cards: readonly CharacterCardInstance[],
  character: PlayerCharacterSheet,
  language: ResourceLanguage = "en",
): ResolvedBeastform | undefined {
  const state = druidCard(cards)?.states[BEASTFORM_STATE_KEY];
  if (state?.kind !== "beastform" || !state.selection) return undefined;
  return resolveBeastformSelection(
    state.selection,
    characterTier(resolvePlayerCharacterStats(character).level.value),
    language,
  );
}


export function leaveBeastform(cards: readonly CharacterCardInstance[]): CharacterCardInstance[] {
  const source = druidCard(cards);
  if (!source) return cards.map((card) => ({ ...card, states: { ...card.states } }));
  const held = source.states[BEASTFORM_STATE_KEY];
  return cards.map((card) =>
    card.id !== source.id
      ? { ...card, states: { ...card.states } }
      : {
          ...card,
          states: {
            ...card.states,
            [BEASTFORM_STATE_KEY]: {
              ...(held?.kind === "beastform" ? held : { kind: "beastform" as const }),
              selection: null,
            },
            [EVOLUTION_TRAIT_KEY]: { kind: "mode" as const, value: "none" },
          },
        },
  );
}

export function deriveBeastformModifiers(
  cards: readonly CharacterCardInstance[],
  character: PlayerCharacterSheet,
): PlayerStatModifier[] {
  const active = getActiveBeastform(cards, character);
  if (!active) return [];
  const source = (id: string, label: string): PlayerStatModifier["source"] => ({
    id,
    type: "feature",
    label,
    definitionId: active.definitionId,
    featureId: "beastform",
    mechanicId: id,
  });
  const modifiers: PlayerStatModifier[] = [
    { id: `${active.definitionId}-trait`, stat: active.trait, operation: "add", value: active.traitBonus, active: true, source: source("trait", active.name) },
    { id: `${active.definitionId}-evasion`, stat: "evasion", operation: "add", value: active.evasionBonus, active: true, source: source("evasion", active.name) },
  ];
  if (active.damageRollBonus) {
    modifiers.push({ id: `${active.definitionId}-damage-rolls`, stat: "damageRolls", operation: "add", value: active.damageRollBonus, active: true, source: source("damage-rolls", active.name) });
  }
  for (const feature of active.features) {
    for (const effect of feature.effects) {
      if (effect.kind !== "thresholdModifier") continue;
      modifiers.push(
        { id: `${active.definitionId}-${feature.id}-major`, stat: "majorThreshold", operation: "add", value: effect.value, active: true, source: source(`${feature.id}-major`, `${active.name} · ${feature.name}`) },
        { id: `${active.definitionId}-${feature.id}-severe`, stat: "severeThreshold", operation: "add", value: effect.value, active: true, source: source(`${feature.id}-severe`, `${active.name} · ${feature.name}`) },
      );
    }
  }
  return modifiers;
}

export function isDomainActionRestrictedByBeastform(
  cards: readonly CharacterCardInstance[],
  character: PlayerCharacterSheet,
  definition: CardDefinition,
): boolean {
  return Boolean(
    getActiveBeastform(cards, character) &&
      definition.family === "domain" &&
      (definition.cardType === "spell" || definition.cardType === "grimoire"),
  );
}

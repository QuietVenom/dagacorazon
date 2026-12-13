import { getCardDefinition } from "@/lib/card-catalog";
import { resolvePlayerCharacterStats } from "@/lib/player-character";
import type { PlayerCharacterSheet } from "@/lib/player-character";
import {
  CardActionError,
  type CharacterCardInstance,
} from "@/lib/card-runtime/contracts";
import {
  assertValidCharacterCardCollection,
  canEnterVault,
  createCharacterCardInstance,
  definitionFor,
  domainDefinitionFor,
} from "@/lib/card-runtime/collection";
import { deriveRecallCostReductions } from "@/lib/card-runtime/passive-effects";
import { applyCharacterResource } from "@/lib/card-runtime/resources";

export function swapDomainCards(
  cards: readonly CharacterCardInstance[],
  outgoingInstanceId: string,
  incomingInstanceId: string,
): CharacterCardInstance[] {
  const outgoing = cards.find((card) => card.id === outgoingInstanceId);
  const incoming = cards.find((card) => card.id === incomingInstanceId);
  if (!outgoing || !incoming || outgoing.id === incoming.id) {
    throw new CardActionError("invalid-selection");
  }
  if (
    outgoing.location.kind !== "domain" ||
    outgoing.location.zone !== "loadout" ||
    incoming.location.kind !== "domain" ||
    incoming.location.zone !== "vault" ||
    definitionFor(outgoing).family !== "domain" ||
    definitionFor(incoming).family !== "domain" ||
    !canEnterVault(outgoing)
  ) {
    throw new CardActionError("invalid-selection");
  }

  const next = cards.map((card) => {
    if (card.id === outgoing.id) {
      return { ...card, location: { kind: "domain", zone: "vault" } };
    }
    if (card.id === incoming.id) {
      return { ...card, location: { kind: "domain", zone: "loadout" } };
    }
    return card;
  }) as CharacterCardInstance[];
  assertValidCharacterCardCollection(next);
  return next;
}

export function updateDomainLocations(
  cards: readonly CharacterCardInstance[],
  updates: Readonly<Record<string, "loadout" | "vault">>,
): CharacterCardInstance[] {
  const known = new Set(cards.map((card) => card.id));
  for (const instanceId of Object.keys(updates)) {
    if (!known.has(instanceId)) throw new CardActionError("card-not-found");
  }
  const next = cards.map((card) => {
    const zone = updates[card.id];
    if (!zone) return card;
    if (card.location.kind !== "domain") {
      throw new CardActionError("invalid-card-location");
    }
    return { ...card, location: { kind: "domain", zone } as const };
  });
  assertValidCharacterCardCollection(next);
  return next;
}

export function recallDomainCard(input: {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  incomingInstanceId: string;
  outgoingInstanceId?: string;
  perfectRecall?: boolean;
}): { character: PlayerCharacterSheet; cards: CharacterCardInstance[] } {
  assertValidCharacterCardCollection(input.cards);
  const incoming = input.cards.find((card) => card.id === input.incomingInstanceId);
  if (
    !incoming ||
    incoming.location.kind !== "domain" ||
    incoming.location.zone !== "vault" ||
    domainDefinitionFor(incoming).loadoutPolicy.vaultPermanent === true
  ) {
    throw new CardActionError("invalid-selection");
  }
  const updates: Record<string, "loadout" | "vault"> = {
    [incoming.id]: "loadout",
  };
  if (input.outgoingInstanceId) {
    const outgoing = input.cards.find(
      (card) => card.id === input.outgoingInstanceId,
    );
    if (
      !outgoing ||
      outgoing.location.kind !== "domain" ||
      outgoing.location.zone !== "loadout" ||
      !canEnterVault(outgoing)
    ) {
      throw new CardActionError("invalid-selection");
    }
    updates[outgoing.id] = "vault";
  }
  let cards = updateDomainLocations(input.cards, updates);
  let cost = domainDefinitionFor(incoming).recallCost;
  if (input.perfectRecall) {
    // The declared reduction with a use left; the player asked for it.
    const reductions = deriveRecallCostReductions(input.character, cards);
    const reduction = reductions.find((item) => item.remaining > 0);
    if (!reduction) {
      throw new CardActionError(
        reductions.length > 0 ? "usage-exhausted" : "invalid-selection",
      );
    }
    cards = cards.map((card) => {
      const use = card.states[reduction.stateKey];
      return card.id === reduction.instanceId && use?.kind === "usage"
        ? {
            ...card,
            states: {
              ...card.states,
              [reduction.stateKey]: { kind: "usage" as const, used: use.used + 1 },
            },
          }
        : card;
    });
    cost = Math.max(0, cost - reduction.amount);
  }
  const character = applyCharacterResource(
    { ...input.character, marked: { ...input.character.marked } },
    input.cards,
    "stress",
    "mark",
    cost,
  );
  return { character, cards };
}

export function rearrangeDomainCardsForRest(
  cards: readonly CharacterCardInstance[],
  locations: Readonly<Record<string, "loadout" | "vault">>,
): CharacterCardInstance[] {
  assertValidCharacterCardCollection(cards);
  return updateDomainLocations(cards, locations);
}

export function acquireDomainCard(input: {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  instanceId: string;
  definitionId: string;
  destination: "loadout" | "vault";
  outgoingInstanceId?: string;
}): CharacterCardInstance[] {
  assertValidCharacterCardCollection(input.cards);
  const definition = getCardDefinition(input.definitionId);
  const level = resolvePlayerCharacterStats(input.character).level.value;
  if (
    !definition ||
    definition.family !== "domain" ||
    definition.level > level ||
    !input.character.domains.includes(definition.domain) ||
    input.cards.some(
      (card) => card.id === input.instanceId || card.definitionId === input.definitionId,
    )
  ) {
    throw new CardActionError("invalid-selection");
  }
  if (definition.loadoutPolicy.vaultPermanent === true && input.destination !== "vault") {
    throw new CardActionError("invalid-card-location");
  }
  let cards = [...input.cards];
  if (input.destination === "loadout" && input.outgoingInstanceId) {
    cards = updateDomainLocations(cards, {
      [input.outgoingInstanceId]: "vault",
    });
  }
  cards.push(
    createCharacterCardInstance({
      id: input.instanceId,
      definitionId: input.definitionId,
      location: { kind: "domain", zone: input.destination },
    }),
  );
  assertValidCharacterCardCollection(cards);
  return cards;
}

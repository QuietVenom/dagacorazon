import { getCardDefinition } from "@/lib/card-catalog";
import { createCharacterCardInstance } from "@/lib/card-runtime";
import { createId } from "@/lib/id";
import { extraCardInstanceIds } from "@/lib/player-character-card-references";
import type { PlayerCharacterRecord } from "@/lib/player-character-record-types";
import { validatePlayerCharacterRecord } from "@/lib/player-character-record-validation";

export { extraCardInstanceIds };

export type ExtraCardErrorCode =
  | "card-not-found"
  | "not-a-domain-card"
  | "card-already-owned"
  | "not-extraCards"
  | "card-not-in-vault";

export class ExtraCardError extends Error {
  constructor(public readonly code: ExtraCardErrorCode) {
    super(code);
    this.name = "ExtraCardError";
  }
}

/** Whether the record holds any addition made outside the build rules. */
export function hasExtraCards(
  record: Pick<PlayerCharacterRecord, "extraCards">,
): boolean {
  return record.extraCards.vault.length > 0;
}

/** Definitions the character owns, including cards saved in hidden Levels. */
export function ownedCardDefinitionIds(
  record: Pick<PlayerCharacterRecord, "cards" | "dormantProgression">,
): Set<string> {
  return new Set(
    [...record.cards, ...record.dormantProgression.cards].map(
      (card) => card.definitionId,
    ),
  );
}

/**
 * Adds a Domain Card outside the build rules: a new instance in the Vault and
 * the `extra.vault` entry that vouches for it. Any Domain and Level is
 * accepted; a card the character already owns is not. A card that cannot be
 * vaulted arrives in the Loadout, which is the only place it can be.
 */
export function addExtraDomainCard(
  record: PlayerCharacterRecord,
  definitionId: string,
  createIdentifier: () => string = createId,
): { record: PlayerCharacterRecord; instanceId: string } {
  const definition = getCardDefinition(definitionId);
  if (!definition) throw new ExtraCardError("card-not-found");
  if (definition.family !== "domain") {
    throw new ExtraCardError("not-a-domain-card");
  }
  if (ownedCardDefinitionIds(record).has(definitionId)) {
    throw new ExtraCardError("card-already-owned");
  }
  const instance = createCharacterCardInstance({
    id: createIdentifier(),
    definitionId,
    location: {
      kind: "domain",
      zone: definition.loadoutPolicy.vaultable ? "vault" : "loadout",
    },
  });
  return {
    record: validatePlayerCharacterRecord({
      ...record,
      cards: [...record.cards, instance],
      extraCards: {
        ...record.extraCards,
        vault: [
          ...record.extraCards.vault,
          { definitionId, cardInstanceId: instance.id },
        ],
      },
    }),
    instanceId: instance.id,
  };
}

/**
 * Removes a extra Domain Card with its state. The card must be in the
 * Vault, so an active card is never deleted in one step; a card that cannot be
 * vaulted is removed from where it is.
 */
export function removeExtraDomainCard(
  record: PlayerCharacterRecord,
  instanceId: string,
): PlayerCharacterRecord {
  if (!extraCardInstanceIds(record).has(instanceId)) {
    throw new ExtraCardError("not-extraCards");
  }
  const card = record.cards.find((item) => item.id === instanceId);
  const definition = card ? getCardDefinition(card.definitionId) : undefined;
  const vaultable =
    definition?.family === "domain" ? definition.loadoutPolicy.vaultable : true;
  if (
    vaultable &&
    !(card?.location.kind === "domain" && card.location.zone === "vault")
  ) {
    throw new ExtraCardError("card-not-in-vault");
  }
  return validatePlayerCharacterRecord({
    ...record,
    cards: record.cards.filter((item) => item.id !== instanceId),
    extraCards: {
      ...record.extraCards,
      vault: record.extraCards.vault.filter(
        (entry) => entry.cardInstanceId !== instanceId,
      ),
    },
  });
}

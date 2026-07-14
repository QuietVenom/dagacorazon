import { getCardDefinition } from "@/lib/card-catalog";
import { createCharacterCardInstance } from "@/lib/card-runtime";
import { createId } from "@/lib/id";
import { homebrewCardInstanceIds } from "@/lib/player-character-card-references";
import type { PlayerCharacterRecord } from "@/lib/player-character-record-types";
import { validatePlayerCharacterRecord } from "@/lib/player-character-record-validation";

export { homebrewCardInstanceIds };

export type HomebrewCardErrorCode =
  | "card-not-found"
  | "not-a-domain-card"
  | "card-already-owned"
  | "not-homebrew"
  | "card-not-in-vault";

export class HomebrewCardError extends Error {
  constructor(public readonly code: HomebrewCardErrorCode) {
    super(code);
    this.name = "HomebrewCardError";
  }
}

/** Whether the record holds any addition made outside the build rules. */
export function hasHomebrew(
  record: Pick<PlayerCharacterRecord, "homebrew">,
): boolean {
  return record.homebrew.vault.length > 0;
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
 * the `homebrew.vault` entry that vouches for it. Any Domain and Level is
 * accepted; a card the character already owns is not. A card that cannot be
 * vaulted arrives in the Loadout, which is the only place it can be.
 */
export function addHomebrewDomainCard(
  record: PlayerCharacterRecord,
  definitionId: string,
  createIdentifier: () => string = createId,
): { record: PlayerCharacterRecord; instanceId: string } {
  const definition = getCardDefinition(definitionId);
  if (!definition) throw new HomebrewCardError("card-not-found");
  if (definition.family !== "domain") {
    throw new HomebrewCardError("not-a-domain-card");
  }
  if (ownedCardDefinitionIds(record).has(definitionId)) {
    throw new HomebrewCardError("card-already-owned");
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
      homebrew: {
        ...record.homebrew,
        vault: [
          ...record.homebrew.vault,
          { definitionId, cardInstanceId: instance.id },
        ],
      },
    }),
    instanceId: instance.id,
  };
}

/**
 * Removes a homebrew Domain Card with its state. The card must be in the
 * Vault, so an active card is never deleted in one step; a card that cannot be
 * vaulted is removed from where it is.
 */
export function removeHomebrewDomainCard(
  record: PlayerCharacterRecord,
  instanceId: string,
): PlayerCharacterRecord {
  if (!homebrewCardInstanceIds(record).has(instanceId)) {
    throw new HomebrewCardError("not-homebrew");
  }
  const card = record.cards.find((item) => item.id === instanceId);
  const definition = card ? getCardDefinition(card.definitionId) : undefined;
  const vaultable =
    definition?.family === "domain" ? definition.loadoutPolicy.vaultable : true;
  if (
    vaultable &&
    !(card?.location.kind === "domain" && card.location.zone === "vault")
  ) {
    throw new HomebrewCardError("card-not-in-vault");
  }
  return validatePlayerCharacterRecord({
    ...record,
    cards: record.cards.filter((item) => item.id !== instanceId),
    homebrew: {
      ...record.homebrew,
      vault: record.homebrew.vault.filter(
        (entry) => entry.cardInstanceId !== instanceId,
      ),
    },
  });
}

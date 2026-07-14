import { getCardDefinition } from "@/lib/card-catalog";
import {
  MAX_DOMAIN_LOADOUT_SIZE,
  canEnterVault,
  countDomainCardsTowardLoadoutLimit,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import type {
  PlayerCharacterDomainGrant,
  PlayerCharacterRecord,
} from "@/lib/player-character-record-types";

/** How many Domain Card choices a canonical feature grants; 0 when none. */
export function domainCardGrantCount(
  sourceDefinitionId: string,
  featureId: string,
): number {
  const definition = getCardDefinition(sourceDefinitionId);
  if (definition?.family !== "subclass") return 0;
  return (
    definition.features.find((feature) => feature.id === featureId)
      ?.domainCardGrants ?? 0
  );
}

export interface DeclaredDomainGrant {
  sourceCardInstanceId: string;
  sourceDefinitionId: string;
  featureId: string;
  grantIndex: number;
}

/** Every grant slot the given owned source card declares. */
export function declaredDomainGrants(
  source: Pick<CharacterCardInstance, "id" | "definitionId">,
): DeclaredDomainGrant[] {
  const definition = getCardDefinition(source.definitionId);
  if (definition?.family !== "subclass") return [];
  return definition.features.flatMap((feature) =>
    Array.from({ length: feature.domainCardGrants ?? 0 }, (_, grantIndex) => ({
      sourceCardInstanceId: source.id,
      sourceDefinitionId: source.definitionId,
      featureId: feature.id,
      grantIndex,
    })),
  );
}

export const sameDomainGrant = (
  grant: Pick<
    PlayerCharacterDomainGrant,
    "sourceDefinitionId" | "featureId" | "grantIndex"
  >,
  other: Pick<
    PlayerCharacterDomainGrant,
    "sourceDefinitionId" | "featureId" | "grantIndex"
  >,
) =>
  grant.sourceDefinitionId === other.sourceDefinitionId &&
  grant.featureId === other.featureId &&
  grant.grantIndex === other.grantIndex;

export function findDomainGrant(
  record: PlayerCharacterRecord,
  key: Pick<
    PlayerCharacterDomainGrant,
    "sourceDefinitionId" | "featureId" | "grantIndex"
  >,
): PlayerCharacterDomainGrant | undefined {
  return record.domainGrants.find((grant) => sameDomainGrant(grant, key));
}

/**
 * Keeps grant choices consistent with source ownership. A choice whose source
 * card is hidden or no longer owned is parked with its card in the dormant
 * store, so no active orphan card remains; a parked choice returns, with its
 * card identity and state, when the same source is owned again. Idempotent.
 */
export function reconcileDomainGrants(
  record: PlayerCharacterRecord,
): PlayerCharacterRecord {
  const dormant = record.dormantProgression;
  const sourceFor = (grant: PlayerCharacterDomainGrant) =>
    record.cards.find((card) => card.id === grant.sourceCardInstanceId) ??
    record.cards.find((card) => card.definitionId === grant.sourceDefinitionId);
  const hasActiveSource = (grant: PlayerCharacterDomainGrant) => {
    const source = sourceFor(grant);
    return (
      source?.definitionId === grant.sourceDefinitionId &&
      grant.grantIndex <
        domainCardGrantCount(grant.sourceDefinitionId, grant.featureId)
    );
  };

  const parking = record.domainGrants.filter((grant) => !hasActiveSource(grant));
  const returning = dormant.domainGrants.filter(
    (grant) =>
      hasActiveSource(grant) &&
      !record.domainGrants.some((active) => sameDomainGrant(active, grant)),
  );
  if (parking.length === 0 && returning.length === 0) return record;

  const parkedCardIds = new Set(
    parking.flatMap((grant) => (grant.cardInstanceId ? [grant.cardInstanceId] : [])),
  );
  let cards = record.cards.filter((card) => !parkedCardIds.has(card.id));
  const parkedCards = record.cards.filter((card) => parkedCardIds.has(card.id));
  const restored: PlayerCharacterDomainGrant[] = [];
  const consumedDormantCardIds = new Set<string>();
  for (const grant of returning) {
    const card = dormant.cards.find((item) => item.id === grant.cardInstanceId);
    consumedDormantCardIds.add(grant.cardInstanceId ?? "");
    // The same card may have been acquired another way meanwhile; the grant
    // then returns as pending instead of duplicating ownership.
    if (!card || cards.some((item) => item.definitionId === card.definitionId)) {
      continue;
    }
    const overflows =
      card.location.kind === "domain" &&
      card.location.zone === "loadout" &&
      countDomainCardsTowardLoadoutLimit(cards) >= MAX_DOMAIN_LOADOUT_SIZE &&
      canEnterVault(card);
    cards = [
      ...cards,
      overflows
        ? { ...card, location: { kind: "domain", zone: "vault" } }
        : card,
    ];
    restored.push({
      ...grant,
      sourceCardInstanceId: sourceFor(grant)!.id,
    });
  }

  return {
    ...record,
    cards,
    domainGrants: [
      ...record.domainGrants.filter((grant) => hasActiveSource(grant)),
      ...restored,
    ],
    dormantProgression: {
      ...dormant,
      cards: [
        ...dormant.cards.filter((card) => !consumedDormantCardIds.has(card.id)),
        ...parkedCards,
      ],
      domainGrants: [
        ...dormant.domainGrants.filter(
          (grant) =>
            !returning.includes(grant) &&
            // A newly parked choice replaces an older parked one for the slot.
            !parking.some((parked) => sameDomainGrant(parked, grant)),
        ),
        ...parking.filter((grant) => grant.cardInstanceId !== null),
      ],
    },
  };
}

import { getCardDefinition, getCards } from "@/lib/card-catalog";
import type {
  CardContent,
  DomainCardDefinition,
} from "@/lib/card-types";
import { CANONICAL_CLASS_IDS } from "@/lib/character-creation-catalog";
import type { PlayerDomain } from "@/lib/player-character";
import type { ResourceLanguage } from "@/lib/resource-types";

export const INITIAL_DOMAIN_CARDS_PER_DOMAIN = 3;
export const INITIAL_DOMAIN_CARDS_PER_CLASS =
  INITIAL_DOMAIN_CARDS_PER_DOMAIN * 2;

export type InitialDomainCardOption = DomainCardDefinition & {
  contentLanguage: ResourceLanguage;
  content: CardContent;
  /** The English name, only when the card is served in another language. */
  englishName?: string;
};

/**
 * The two Domains granted by a primary Class, read from its canonical card
 * definition so no second hand-written Class-to-Domain mapping exists.
 */
export function classDomainPair(
  classDefinitionId: string,
): readonly [PlayerDomain, PlayerDomain] | undefined {
  const definition = getCardDefinition(classDefinitionId);
  return definition?.family === "class" ? definition.domains : undefined;
}

/**
 * Every Level 1 Domain Card eligible as an initial pick for the Class,
 * ordered by the Class's Domain pair and then by card name.
 */
export function initialDomainCardOptions(
  classDefinitionId: string,
  language: ResourceLanguage,
): InitialDomainCardOption[] {
  const domains = classDomainPair(classDefinitionId);
  if (!domains) return [];
  return getCards(language, { family: "domain", level: 1 })
    .filter(
      (card): card is InitialDomainCardOption =>
        card.family === "domain" && domains.includes(card.domain),
    )
    .sort(
      (left, right) =>
        domains.indexOf(left.domain) - domains.indexOf(right.domain) ||
        left.content.name.localeCompare(right.content.name),
    );
}

/**
 * Confirms that every canonical primary Class resolves two distinct Domains
 * and six distinct, complete Level 1 Domain Cards (three per Domain), each
 * with canonical metadata and nonempty official feature text.
 */
export function assertCompleteInitialDomainCatalog(): void {
  for (const classId of CANONICAL_CLASS_IDS) {
    const domains = classDomainPair(classId);
    if (!domains || domains[0] === domains[1]) {
      throw new Error(`invalid-class-domain-pair:${classId}`);
    }
    const options = initialDomainCardOptions(classId, "en");
    const ids = new Set(options.map((card) => card.id));
    if (
      options.length !== INITIAL_DOMAIN_CARDS_PER_CLASS ||
      ids.size !== INITIAL_DOMAIN_CARDS_PER_CLASS
    ) {
      throw new Error(`invalid-initial-domain-card-count:${classId}`);
    }
    for (const domain of domains) {
      const perDomain = options.filter((card) => card.domain === domain);
      if (perDomain.length !== INITIAL_DOMAIN_CARDS_PER_DOMAIN) {
        throw new Error(
          `invalid-initial-domain-card-count:${classId}:${domain}`,
        );
      }
    }
    for (const card of options) {
      const complete =
        card.level === 1 &&
        card.cardType.length > 0 &&
        Number.isSafeInteger(card.recallCost) &&
        card.recallCost >= 0 &&
        card.content.name.trim().length > 0 &&
        card.content.features.some(
          (feature) =>
            feature.name.trim().length > 0 &&
            feature.rulesText.trim().length > 0,
        );
      if (!complete) {
        throw new Error(`incomplete-initial-domain-card:${card.id}`);
      }
    }
  }
}

assertCompleteInitialDomainCatalog();

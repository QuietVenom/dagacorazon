import ancestryDefinitions from "@/resources/cards/definitions/ancestries.json";
import classDefinitions from "@/resources/cards/definitions/classes.json";
import communityDefinitions from "@/resources/cards/definitions/communities.json";
import transformationDefinitions from "@/resources/cards/definitions/transformations.json";
import arcanaDefinitions from "@/resources/cards/definitions/domain-arcana.json";
import bladeDefinitions from "@/resources/cards/definitions/domain-blade.json";
import boneDefinitions from "@/resources/cards/definitions/domain-bone.json";
import codexDefinitions from "@/resources/cards/definitions/domain-codex.json";
import graceDefinitions from "@/resources/cards/definitions/domain-grace.json";
import midnightDefinitions from "@/resources/cards/definitions/domain-midnight.json";
import sageDefinitions from "@/resources/cards/definitions/domain-sage.json";
import splendorDefinitions from "@/resources/cards/definitions/domain-splendor.json";
import valorDefinitions from "@/resources/cards/definitions/domain-valor.json";
import subclassDefinitions from "@/resources/cards/definitions/subclasses.json";
import ancestryContentEn from "@/resources/cards/content/en/ancestries.json";
import classContentEn from "@/resources/cards/content/en/classes.json";
import communityContentEn from "@/resources/cards/content/en/communities.json";
import transformationContentEn from "@/resources/cards/content/en/transformations.json";
import arcanaContentEn from "@/resources/cards/content/en/domain-arcana.json";
import bladeContentEn from "@/resources/cards/content/en/domain-blade.json";
import boneContentEn from "@/resources/cards/content/en/domain-bone.json";
import codexContentEn from "@/resources/cards/content/en/domain-codex.json";
import graceContentEn from "@/resources/cards/content/en/domain-grace.json";
import midnightContentEn from "@/resources/cards/content/en/domain-midnight.json";
import sageContentEn from "@/resources/cards/content/en/domain-sage.json";
import splendorContentEn from "@/resources/cards/content/en/domain-splendor.json";
import valorContentEn from "@/resources/cards/content/en/domain-valor.json";
import subclassContentEn from "@/resources/cards/content/en/subclasses.json";
import type {
  CardCatalogFilters,
  CardContent,
  CardContentDocument,
  CardDefinition,
  CardDefinitionDocument,
  ResolvedCard,
} from "@/lib/card-types";
import { assertValidCardCatalog } from "@/lib/card-validation";
import type { ResourceLanguage } from "@/lib/resource-types";

const definitionDocuments = [
  ancestryDefinitions,
  communityDefinitions,
  transformationDefinitions,
  classDefinitions,
  subclassDefinitions,
  arcanaDefinitions,
  bladeDefinitions,
  boneDefinitions,
  codexDefinitions,
  graceDefinitions,
  midnightDefinitions,
  sageDefinitions,
  splendorDefinitions,
  valorDefinitions,
] as unknown as CardDefinitionDocument[];

const englishContentDocuments = [
  ancestryContentEn,
  communityContentEn,
  transformationContentEn,
  classContentEn,
  subclassContentEn,
  arcanaContentEn,
  bladeContentEn,
  boneContentEn,
  codexContentEn,
  graceContentEn,
  midnightContentEn,
  sageContentEn,
  splendorContentEn,
  valorContentEn,
] as unknown as CardContentDocument[];

assertValidCardCatalog(definitionDocuments, englishContentDocuments);

export const CARD_DEFINITIONS: readonly CardDefinition[] =
  definitionDocuments.flatMap((document) => document.cards);

const definitionsById = new Map(
  CARD_DEFINITIONS.map((definition) => [definition.id, definition]),
);

const englishContentById = new Map<string, CardContent>(
  englishContentDocuments.flatMap((document) =>
    document.cards.map((content) => [content.id, content] as const),
  ),
);

/** The SRD currently has English card content only. */
export function resolveCardContentLanguage(
  requestedLanguage: ResourceLanguage,
): "en" {
  void requestedLanguage;
  return "en";
}

export function getCardDefinition(id: string): CardDefinition | undefined {
  return definitionsById.get(id);
}

/**
 * Whether this card lets the character give up one feature of their ancestry
 * and assume another: a feature declares `ancestryFeatureSwap`.
 */
export function swapsAncestryFeature(definitionId: string | null | undefined): boolean {
  return Boolean(
    definitionId &&
      definitionsById
        .get(definitionId)
        ?.features.some((feature) => feature.ancestryFeatureSwap === true),
  );
}

export function getCardContent(
  id: string,
  requestedLanguage: ResourceLanguage,
): { language: ResourceLanguage; content: CardContent } | undefined {
  const content = englishContentById.get(id);
  if (!content) return undefined;
  return {
    language: resolveCardContentLanguage(requestedLanguage),
    content,
  };
}

export function getCard(
  id: string,
  requestedLanguage: ResourceLanguage,
): ResolvedCard | undefined {
  const definition = getCardDefinition(id);
  const localized = getCardContent(id, requestedLanguage);
  if (!definition || !localized) return undefined;
  return {
    ...definition,
    contentLanguage: localized.language,
    content: localized.content,
  };
}

function matchesFilters(
  definition: CardDefinition,
  filters: CardCatalogFilters,
): boolean {
  if (filters.family && definition.family !== filters.family) return false;
  if (
    filters.domain &&
    (definition.family !== "domain" || definition.domain !== filters.domain)
  ) {
    return false;
  }
  if (
    filters.level !== undefined &&
    (definition.family !== "domain" || definition.level !== filters.level)
  ) {
    return false;
  }
  if (
    filters.cardType &&
    (definition.family !== "domain" || definition.cardType !== filters.cardType)
  ) {
    return false;
  }
  if (
    filters.classId &&
    (definition.family !== "subclass" || definition.classId !== filters.classId)
  ) {
    return false;
  }
  if (
    filters.tier &&
    (definition.family !== "subclass" || definition.tier !== filters.tier)
  ) {
    return false;
  }
  return true;
}

export function getCards(
  requestedLanguage: ResourceLanguage,
  filters: CardCatalogFilters = {},
): ResolvedCard[] {
  return CARD_DEFINITIONS.filter((definition) =>
    matchesFilters(definition, filters),
  ).map((definition) => {
    const content = englishContentById.get(definition.id);
    if (!content) {
      throw new Error(`Missing validated content for ${definition.id}.`);
    }
    return {
      ...definition,
      contentLanguage: resolveCardContentLanguage(requestedLanguage),
      content,
    };
  });
}

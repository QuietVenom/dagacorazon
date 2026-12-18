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
import ancestryContentEs from "@/resources/cards/content/es/ancestries.json";
import classContentEs from "@/resources/cards/content/es/classes.json";
import communityContentEs from "@/resources/cards/content/es/communities.json";
import transformationContentEs from "@/resources/cards/content/es/transformations.json";
import arcanaContentEs from "@/resources/cards/content/es/domain-arcana.json";
import bladeContentEs from "@/resources/cards/content/es/domain-blade.json";
import boneContentEs from "@/resources/cards/content/es/domain-bone.json";
import codexContentEs from "@/resources/cards/content/es/domain-codex.json";
import graceContentEs from "@/resources/cards/content/es/domain-grace.json";
import midnightContentEs from "@/resources/cards/content/es/domain-midnight.json";
import sageContentEs from "@/resources/cards/content/es/domain-sage.json";
import splendorContentEs from "@/resources/cards/content/es/domain-splendor.json";
import valorContentEs from "@/resources/cards/content/es/domain-valor.json";
import subclassContentEs from "@/resources/cards/content/es/subclasses.json";
import ancestryContentPtBr from "@/resources/cards/content/pt-br/ancestries.json";
import classContentPtBr from "@/resources/cards/content/pt-br/classes.json";
import communityContentPtBr from "@/resources/cards/content/pt-br/communities.json";
import transformationContentPtBr from "@/resources/cards/content/pt-br/transformations.json";
import arcanaContentPtBr from "@/resources/cards/content/pt-br/domain-arcana.json";
import bladeContentPtBr from "@/resources/cards/content/pt-br/domain-blade.json";
import boneContentPtBr from "@/resources/cards/content/pt-br/domain-bone.json";
import codexContentPtBr from "@/resources/cards/content/pt-br/domain-codex.json";
import graceContentPtBr from "@/resources/cards/content/pt-br/domain-grace.json";
import midnightContentPtBr from "@/resources/cards/content/pt-br/domain-midnight.json";
import sageContentPtBr from "@/resources/cards/content/pt-br/domain-sage.json";
import splendorContentPtBr from "@/resources/cards/content/pt-br/domain-splendor.json";
import valorContentPtBr from "@/resources/cards/content/pt-br/domain-valor.json";
import subclassContentPtBr from "@/resources/cards/content/pt-br/subclasses.json";
import type {
  CardCatalogFilters,
  CardContent,
  CardContentDocument,
  CardDefinition,
  CardDefinitionDocument,
  ResolvedCard,
} from "@/lib/card-types";
import { englishFeatureLabels } from "@/lib/card-labels";
import { assertValidCardCatalog } from "@/lib/card-validation";
import {
  assertNoTranslationErrors,
  servedCardContent,
  translatedCardDocumentErrors,
  TRANSLATED_LANGUAGES,
  type TranslatedLanguage,
} from "@/lib/card-content-localization";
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

/**
 * One row per family file: the English document and its language versions,
 * which hold text only. A version may hold no cards: its cards are then
 * served in English.
 */
const contentFamilies = [
  { file: "ancestries", en: ancestryContentEn, es: ancestryContentEs, "pt-br": ancestryContentPtBr },
  { file: "communities", en: communityContentEn, es: communityContentEs, "pt-br": communityContentPtBr },
  { file: "transformations", en: transformationContentEn, es: transformationContentEs, "pt-br": transformationContentPtBr },
  { file: "classes", en: classContentEn, es: classContentEs, "pt-br": classContentPtBr },
  { file: "subclasses", en: subclassContentEn, es: subclassContentEs, "pt-br": subclassContentPtBr },
  { file: "domain-arcana", en: arcanaContentEn, es: arcanaContentEs, "pt-br": arcanaContentPtBr },
  { file: "domain-blade", en: bladeContentEn, es: bladeContentEs, "pt-br": bladeContentPtBr },
  { file: "domain-bone", en: boneContentEn, es: boneContentEs, "pt-br": boneContentPtBr },
  { file: "domain-codex", en: codexContentEn, es: codexContentEs, "pt-br": codexContentPtBr },
  { file: "domain-grace", en: graceContentEn, es: graceContentEs, "pt-br": graceContentPtBr },
  { file: "domain-midnight", en: midnightContentEn, es: midnightContentEs, "pt-br": midnightContentPtBr },
  { file: "domain-sage", en: sageContentEn, es: sageContentEs, "pt-br": sageContentPtBr },
  { file: "domain-splendor", en: splendorContentEn, es: splendorContentEs, "pt-br": splendorContentPtBr },
  { file: "domain-valor", en: valorContentEn, es: valorContentEs, "pt-br": valorContentPtBr },
] as unknown as Array<
  { file: string; en: CardContentDocument } & Record<TranslatedLanguage, unknown>
>;

assertValidCardCatalog(
  definitionDocuments,
  contentFamilies.map((family) => family.en),
);

export const CARD_DEFINITIONS: readonly CardDefinition[] =
  definitionDocuments.flatMap((document) => document.cards);

const definitionsById = new Map(
  CARD_DEFINITIONS.map((definition) => [definition.id, definition]),
);

/** The English card with the label of each control its features declare. */
function withEnglishLabels(content: CardContent): CardContent {
  const definition = definitionsById.get(content.id);
  return {
    ...content,
    features: content.features.map((feature) => {
      const declared = definition?.features.find((item) => item.id === feature.id);
      const built = declared ? englishFeatureLabels(declared) : {};
      // The English file writes a label only where the identifier in words
      // reads wrong (an apostrophe, "HP"); a key no control declares is an error.
      const written = feature.labels ?? {};
      const unknown = Object.keys(written).filter((key) => !(key in built));
      if (unknown.length > 0) {
        throw new Error(
          `English card content ${content.id}#${feature.id}: label ${unknown.map((key) => `"${key}"`).join(", ")} names no declared control`,
        );
      }
      const labels = { ...built, ...written };
      return Object.keys(labels).length > 0 ? { ...feature, labels } : feature;
    }),
  };
}

// English as served: the file's text plus the control labels, so a language
// version is checked against, and falls back to, the complete English card.
const englishDocuments = new Map<string, CardContentDocument>(
  contentFamilies.map((family) => [
    family.file,
    { ...family.en, cards: family.en.cards.map(withEnglishLabels) },
  ]),
);

const englishContentById = new Map<string, CardContent>(
  [...englishDocuments.values()].flatMap((document) =>
    document.cards.map((content) => [content.id, content] as const),
  ),
);

// A language version is checked against its English document before any of
// its cards is served: IDs, completeness, and text fields only.
const translatedContentById = Object.fromEntries(
  TRANSLATED_LANGUAGES.map((language) => {
    const byId = new Map<string, CardContent>();
    for (const family of contentFamilies) {
      const document = family[language];
      assertNoTranslationErrors(
        `resources/cards/content/${language}/${family.file}.json`,
        translatedCardDocumentErrors(englishDocuments.get(family.file)!, document, language),
      );
      for (const card of (document as CardContentDocument).cards) byId.set(card.id, card);
    }
    return [language, byId] as const;
  }),
) as Record<TranslatedLanguage, Map<string, CardContent>>;

/** The language a card is served in: the one asked for when it is translated. */
export function resolveCardContentLanguage(
  requestedLanguage: ResourceLanguage,
  id: string,
): ResourceLanguage {
  if (requestedLanguage === "en") return "en";
  return translatedContentById[requestedLanguage].has(id) ? requestedLanguage : "en";
}

/**
 * Whether a class feature is the class's Hope Feature: its ID starts with
 * `hope-`. The one place that reads that convention.
 */
export function isHopeFeature(featureId: string): boolean {
  return featureId.startsWith("hope-");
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
  const english = englishContentById.get(id);
  if (!english) return undefined;
  const language = resolveCardContentLanguage(requestedLanguage, id);
  return {
    language,
    content: language === "en" ? english : servedCardContent(english, translatedContentById[language].get(id)),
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
    ...englishNameOf(id, localized),
  };
}

/** The English name, for a card shown in another language under a different name. */
function englishNameOf(id: string, localized: { language: ResourceLanguage; content: { name: string } }) {
  const englishName = englishContentById.get(id)?.name;
  // A name the language keeps as it is (Clank, Katari) is not shown twice.
  return localized.language === "en" || englishName === localized.content.name ? {} : { englishName };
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
    const card = getCard(definition.id, requestedLanguage);
    if (!card) throw new Error(`Missing validated content for ${definition.id}.`);
    return card;
  });
}

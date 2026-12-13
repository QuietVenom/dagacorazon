import type { BeastformContent } from "@/lib/beastform-types";
import type { CardContent } from "@/lib/card-types";
import type { ResourceLanguage } from "@/lib/resource-types";

/**
 * Language versions of card content. Mechanics live once in the definitions;
 * a language version holds text only, linked by card ID and feature ID.
 *
 * A card is served translated only when its entry is valid and complete, and
 * otherwise whole in English: never half translated. The one field that may
 * lag is `guide`, long prose read in a module of its own and translated in a
 * later stage; a translated card without it is served with the English guide.
 */

export type TranslatedLanguage = Exclude<ResourceLanguage, "en">;
export const TRANSLATED_LANGUAGES = ["es", "pt-br"] as const satisfies readonly TranslatedLanguage[];

/** One piece of text of an entry, with the key that names it in reports. */
export interface TextEntry {
  key: string;
  text: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const extraKeys = (value: Record<string, unknown>, allowed: readonly string[]) =>
  Object.keys(value).filter((key) => !allowed.includes(key));

/** Every text of a card, in a stable order. */
export function cardTextEntries(card: CardContent): TextEntry[] {
  return [
    { key: "name", text: card.name },
    ...(card.description === undefined ? [] : [{ key: "description", text: card.description }]),
    ...(card.guide === undefined ? [] : [{ key: "guide", text: card.guide }]),
    ...Object.entries(card.details ?? {}).map(([key, text]) => ({ key: `details.${key}`, text })),
    ...card.features.flatMap((feature) => [
      { key: `feature.${feature.id}.name`, text: feature.name },
      { key: `feature.${feature.id}.rulesText`, text: feature.rulesText },
      ...Object.entries(feature.labels ?? {}).map(([key, text]) => ({
        key: `feature.${feature.id}.label.${key}`,
        text,
      })),
    ]),
  ];
}

/** Every text of a Beastform, in a stable order. */
export function beastformTextEntries(form: BeastformContent): TextEntry[] {
  return [
    { key: "name", text: form.name },
    ...form.examples.map((text, index) => ({ key: `examples.${index}`, text })),
    ...form.advantages.map((advantage) => ({ key: `advantage.${advantage.id}`, text: advantage.label })),
    ...form.features.flatMap((feature) => [
      { key: `feature.${feature.id}.name`, text: feature.name },
      { key: `feature.${feature.id}.rulesText`, text: feature.rulesText },
    ]),
  ];
}

/** A feature's control labels: one non-empty text per key of the English feature. */
function labelErrors(at: string, english: Record<string, string> | undefined, labels: unknown): string[] {
  const keys = Object.keys(english ?? {});
  if (labels === undefined) return keys.map((key) => `${at}: label "${key}" missing`);
  if (!isRecord(labels)) return [`${at}: labels must be an object`];
  return [
    ...Object.keys(labels)
      .filter((key) => !keys.includes(key))
      .map((key) => `${at}: label "${key}" is not a control of the feature`),
    ...keys.flatMap((key) =>
      !(key in labels)
        ? [`${at}: label "${key}" missing`]
        : isText(labels[key])
          ? []
          : [`${at}: label "${key}" is empty`],
    ),
  ];
}

function featureErrors(
  where: string,
  english: ReadonlyArray<{ id: string; labels?: Record<string, string> }>,
  translated: unknown,
): string[] {
  if (!Array.isArray(translated)) return [`${where}: features must be a list`];
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const feature of translated) {
    if (!isRecord(feature) || typeof feature.id !== "string") {
      errors.push(`${where}: a feature has no id`);
      continue;
    }
    const at = `${where}#${feature.id}`;
    if (!english.some((candidate) => candidate.id === feature.id)) errors.push(`${at}: unknown feature`);
    if (seen.has(feature.id)) errors.push(`${at}: feature repeated`);
    seen.add(feature.id);
    for (const key of extraKeys(feature, ["id", "name", "rulesText", "labels"])) {
      errors.push(`${at}: field "${key}" is not text of the English document`);
    }
    if (!isText(feature.name)) errors.push(`${at}: name is empty`);
    if (!isText(feature.rulesText)) errors.push(`${at}: rulesText is empty`);
    const source = english.find((candidate) => candidate.id === feature.id);
    if (source) errors.push(...labelErrors(at, source.labels, feature.labels));
  }
  for (const feature of english) {
    if (!seen.has(feature.id)) errors.push(`${where}#${feature.id}: feature missing`);
  }
  return errors;
}

function documentErrors(
  english: { schemaVersion: number },
  translated: unknown,
  language: TranslatedLanguage,
  listKey: "cards" | "beastforms",
): { errors: string[]; entries: unknown[] } {
  if (!isRecord(translated)) return { errors: ["document is not an object"], entries: [] };
  const errors = extraKeys(translated, ["schemaVersion", "language", listKey]).map(
    (key) => `document: field "${key}" is not allowed`,
  );
  if (translated.schemaVersion !== english.schemaVersion) errors.push("document: schemaVersion differs from English");
  if (translated.language !== language) {
    errors.push(`document: language "${String(translated.language)}" does not match its folder "${language}"`);
  }
  const entries = translated[listKey];
  if (!Array.isArray(entries)) return { errors: [...errors, `document: ${listKey} must be a list`], entries: [] };
  return { errors, entries };
}

/**
 * What is wrong with a translated card document, as readable lines; empty
 * when it may be served. A card absent from it is not an error.
 */
export function translatedCardDocumentErrors(
  english: { schemaVersion: number; cards: readonly CardContent[] },
  translated: unknown,
  language: TranslatedLanguage,
): string[] {
  const { errors, entries } = documentErrors(english, translated, language, "cards");
  const seen = new Set<string>();
  for (const card of entries) {
    if (!isRecord(card) || typeof card.id !== "string") {
      errors.push("a card has no id");
      continue;
    }
    const source = english.cards.find((candidate) => candidate.id === card.id);
    if (!source) {
      errors.push(`${card.id}: unknown card`);
      continue;
    }
    if (seen.has(card.id)) errors.push(`${card.id}: card repeated`);
    seen.add(card.id);
    for (const key of extraKeys(card, ["id", "name", "description", "guide", "details", "features"])) {
      errors.push(`${card.id}: field "${key}" is not text of the English document`);
    }
    if (!isText(card.name)) errors.push(`${card.id}: name is empty`);
    for (const key of ["description", "guide"] as const) {
      if (card[key] !== undefined && source[key] === undefined) {
        errors.push(`${card.id}: field "${key}" is not text of the English document`);
      } else if (card[key] !== undefined && !isText(card[key])) {
        errors.push(`${card.id}: ${key} is empty`);
      }
    }
    // The guide may lag behind; everything else the English card has is due.
    if (source.description !== undefined && card.description === undefined) {
      errors.push(`${card.id}: description missing`);
    }
    const sourceDetails = Object.keys(source.details ?? {});
    if (card.details !== undefined && !isRecord(card.details)) {
      errors.push(`${card.id}: details must be an object`);
    } else {
      const details = card.details ?? {};
      for (const key of Object.keys(details)) {
        if (!sourceDetails.includes(key)) errors.push(`${card.id}: detail "${key}" is not text of the English document`);
        else if (!isText(details[key])) errors.push(`${card.id}: detail "${key}" is empty`);
      }
      for (const key of sourceDetails) {
        if (!(key in details)) errors.push(`${card.id}: detail "${key}" missing`);
      }
    }
    errors.push(...featureErrors(card.id, source.features, card.features));
  }
  return errors;
}

/** The same for a translated Beastform document. */
export function translatedBeastformDocumentErrors(
  english: { schemaVersion: number; beastforms: readonly BeastformContent[] },
  translated: unknown,
  language: TranslatedLanguage,
): string[] {
  const { errors, entries } = documentErrors(english, translated, language, "beastforms");
  const seen = new Set<string>();
  for (const form of entries) {
    if (!isRecord(form) || typeof form.id !== "string") {
      errors.push("a Beastform has no id");
      continue;
    }
    const source = english.beastforms.find((candidate) => candidate.id === form.id);
    if (!source) {
      errors.push(`${form.id}: unknown Beastform`);
      continue;
    }
    if (seen.has(form.id)) errors.push(`${form.id}: Beastform repeated`);
    seen.add(form.id);
    for (const key of extraKeys(form, ["id", "name", "examples", "advantages", "features"])) {
      errors.push(`${form.id}: field "${key}" is not text of the English document`);
    }
    if (!isText(form.name)) errors.push(`${form.id}: name is empty`);
    if (!Array.isArray(form.examples) || form.examples.length !== source.examples.length || !form.examples.every(isText)) {
      errors.push(`${form.id}: examples must be ${source.examples.length} texts, as in English`);
    }
    if (!Array.isArray(form.advantages)) {
      errors.push(`${form.id}: advantages must be a list`);
    } else {
      const ids = new Set<string>();
      for (const advantage of form.advantages) {
        if (!isRecord(advantage) || typeof advantage.id !== "string") {
          errors.push(`${form.id}: an advantage has no id`);
          continue;
        }
        if (!source.advantages.some((candidate) => candidate.id === advantage.id)) {
          errors.push(`${form.id}: unknown advantage "${advantage.id}"`);
        }
        for (const key of extraKeys(advantage, ["id", "label"])) {
          errors.push(`${form.id}: advantage "${advantage.id}" field "${key}" is not text of the English document`);
        }
        if (!isText(advantage.label)) errors.push(`${form.id}: advantage "${advantage.id}" is empty`);
        ids.add(advantage.id);
      }
      for (const advantage of source.advantages) {
        if (!ids.has(advantage.id)) errors.push(`${form.id}: advantage "${advantage.id}" missing`);
      }
    }
    errors.push(...featureErrors(form.id, source.features, form.features));
  }
  return errors;
}

const inSourceOrder = <T extends { id: string }>(source: ReadonlyArray<{ id: string }>, translated: readonly T[]): T[] =>
  source.map((item) => translated.find((candidate) => candidate.id === item.id)!);

/** The card as served in a language: the translated entry, or English. */
export function servedCardContent(
  english: CardContent,
  translated: CardContent | undefined,
): CardContent {
  if (!translated) return english;
  return {
    ...translated,
    // The one field that may lag behind (see the note at the top).
    ...(english.guide === undefined ? {} : { guide: translated.guide ?? english.guide }),
    features: inSourceOrder(english.features, translated.features),
  };
}

/** The Beastform as served in a language: the translated entry, or English. */
export function servedBeastformContent(
  english: BeastformContent,
  translated: BeastformContent | undefined,
): BeastformContent {
  if (!translated) return english;
  return {
    ...translated,
    advantages: inSourceOrder(english.advantages, translated.advantages),
    features: inSourceOrder(english.features, translated.features),
  };
}

/** Throws with every problem of a translated document, named by its file. */
export function assertNoTranslationErrors(file: string, errors: readonly string[]): void {
  if (errors.length === 0) return;
  throw new Error(`Invalid translated card content in ${file}:\n- ${errors.join("\n- ")}`);
}

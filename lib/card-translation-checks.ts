import { createHash } from "node:crypto";
import {
  TRANSLATED_LANGUAGES,
  type TextEntry,
  type TranslatedLanguage,
} from "@/lib/card-content-localization";

/**
 * Deterministic checks on translated card content. They catch what a machine
 * can: a family declared complete that is not, an English text that changed
 * after it was translated, a number or a die that differs, a forbidden
 * rendering. Sense and register are the validator's reading, not these.
 */

/** One card or Beastform as text: its ID and every text it holds. */
export interface TextItem {
  id: string;
  texts: TextEntry[];
}

/** One family file: English, and what each language has of it. */
export interface TranslationFamily {
  family: string;
  english: TextItem[];
  translated: Record<TranslatedLanguage, TextItem[]>;
}

/** `resources/cards/content/translation-status.json`. */
export interface TranslationStatus {
  /** Families whose every card is translated, per language. */
  complete: Record<TranslatedLanguage, string[]>;
  /** Families whose every guide is translated, per language. */
  guidesComplete: Record<TranslatedLanguage, string[]>;
  /** Parity differences a reviewer accepted, each with its reason. */
  allowedParityDifferences: Array<{
    language: TranslatedLanguage;
    id: string;
    key: string;
    reason: string;
  }>;
}

/** `resources/cards/content/translation-sources.json`: language → id → key → hash. */
export type TranslationStamp = Record<TranslatedLanguage, Record<string, Record<string, string>>>;

export interface FamilyCoverage {
  family: string;
  language: TranslatedLanguage;
  total: number;
  translated: number;
  missing: string[];
  guides: number;
  guidesTranslated: number;
  guidesMissing: string[];
}

const GUIDE = "guide";
const hasGuide = (item: TextItem) => item.texts.some((entry) => entry.key === GUIDE);
const textOf = (item: TextItem | undefined, key: string) =>
  item?.texts.find((entry) => entry.key === key)?.text;

export function familyCoverage(families: readonly TranslationFamily[]): FamilyCoverage[] {
  return families.flatMap((family) =>
    TRANSLATED_LANGUAGES.map((language) => {
      const byId = new Map(family.translated[language].map((item) => [item.id, item]));
      const withGuide = family.english.filter(hasGuide);
      const missing = family.english.filter((item) => !byId.has(item.id)).map((item) => item.id);
      const guidesMissing = withGuide
        .filter((item) => !byId.get(item.id) || !hasGuide(byId.get(item.id)!))
        .map((item) => item.id);
      return {
        family: family.family,
        language,
        total: family.english.length,
        translated: family.english.length - missing.length,
        missing,
        guides: withGuide.length,
        guidesTranslated: withGuide.length - guidesMissing.length,
        guidesMissing,
      };
    }),
  );
}

/** A family declared complete that is not, or one declared that does not exist. */
export function coverageErrors(
  families: readonly TranslationFamily[],
  status: TranslationStatus,
): string[] {
  const coverage = familyCoverage(families);
  const errors: string[] = [];
  for (const language of TRANSLATED_LANGUAGES) {
    for (const [list, pick, what] of [
      [status.complete[language] ?? [], (row: FamilyCoverage) => row.missing, "card"],
      [status.guidesComplete[language] ?? [], (row: FamilyCoverage) => row.guidesMissing, "guide"],
    ] as const) {
      for (const family of list) {
        const row = coverage.find((candidate) => candidate.family === family && candidate.language === language);
        if (!row) {
          errors.push(`${language}: "${family}" is declared complete but is not a family`);
          continue;
        }
        for (const id of pick(row)) errors.push(`${language}/${family}: ${what} ${id} is not translated`);
      }
    }
  }
  return errors;
}

const sourceHash = (text: string): string =>
  createHash("sha256").update(text).digest("hex").slice(0, 16);

/** The stamp for the translations as they stand: the English text each was made from. */
export function currentStamp(families: readonly TranslationFamily[]): TranslationStamp {
  const stamp = Object.fromEntries(TRANSLATED_LANGUAGES.map((language) => [language, {}])) as TranslationStamp;
  for (const family of families) {
    const english = new Map(family.english.map((item) => [item.id, item]));
    for (const language of TRANSLATED_LANGUAGES) {
      for (const item of family.translated[language]) {
        const source = english.get(item.id);
        if (!source) continue;
        stamp[language][item.id] = Object.fromEntries(
          item.texts.flatMap((entry) => {
            const text = textOf(source, entry.key);
            return text === undefined ? [] : [[entry.key, sourceHash(text)] as const];
          }),
        );
      }
    }
  }
  return stamp;
}

/** Translated texts whose English source is not the one stamped. */
export function staleSourceErrors(
  families: readonly TranslationFamily[],
  stamp: TranslationStamp,
): string[] {
  const now = currentStamp(families);
  const errors: string[] = [];
  for (const language of TRANSLATED_LANGUAGES) {
    for (const [id, keys] of Object.entries(now[language])) {
      for (const [key, hash] of Object.entries(keys)) {
        const stamped = stamp[language]?.[id]?.[key];
        if (stamped === undefined) errors.push(`${language}/${id} ${key}: translated but not stamped`);
        else if (stamped !== hash) errors.push(`${language}/${id} ${key}: the English text changed after it was translated`);
      }
    }
  }
  return errors;
}

// A die is not part of a word: "d6", "2d10", never the end of "and1".
const DICE = /(?<![A-Za-zÀ-ÿ])\d*d\d+(?:\s*[+\-−]\s*\d+)?/gi;
const PLACEHOLDER = /\{[^{}]+\}/g;

/** The mechanical tokens of a text: dice, numbers, and placeholders, sorted. */
export function mechanicalTokens(text: string): string[] {
  const flat = text.replace(/\s+/g, " ");
  const placeholders = flat.match(PLACEHOLDER) ?? [];
  const withoutPlaceholders = flat.replace(PLACEHOLDER, " ");
  const dice = (withoutPlaceholders.match(DICE) ?? []).map((value) =>
    value.toLowerCase().replace(/\s+/g, "").replace("−", "-"),
  );
  const numbers = withoutPlaceholders.replace(DICE, " ").match(/\d+/g) ?? [];
  return [...placeholders, ...dice, ...numbers].sort();
}

/** Texts whose dice, numbers, or placeholders differ from their English source. */
export function parityErrors(
  families: readonly TranslationFamily[],
  allowed: TranslationStatus["allowedParityDifferences"] = [],
): string[] {
  const errors: string[] = [];
  for (const family of families) {
    const english = new Map(family.english.map((item) => [item.id, item]));
    for (const language of TRANSLATED_LANGUAGES) {
      for (const item of family.translated[language]) {
        for (const entry of item.texts) {
          const source = textOf(english.get(item.id), entry.key);
          if (source === undefined) continue;
          const expected = mechanicalTokens(source).join(" ");
          const found = mechanicalTokens(entry.text).join(" ");
          if (expected === found) continue;
          if (allowed.some((rule) => rule.language === language && rule.id === item.id && rule.key === entry.key)) continue;
          errors.push(`${language}/${item.id} ${entry.key}: English has [${expected}], translation has [${found}]`);
        }
      }
    }
  }
  return errors;
}

export interface ForbiddenRule {
  pattern: string;
  reason: string;
  flags?: string;
  allow?: string[];
}

/**
 * Whether a text breaks a rule of the forbidden renderings register. A rule's
 * flags never carry state between texts.
 */
export function forbiddenRuleMatcher(rule: ForbiddenRule): (text: string) => boolean {
  const pattern = new RegExp(rule.pattern, (rule.flags ?? "").replace(/[gy]/g, ""));
  const allowed = (rule.allow ?? []).map((source) => new RegExp(source));
  return (text) => pattern.test(text) && !allowed.some((allow) => allow.test(text));
}

/** Translated texts that use a rendering the localization skill forbids. */
export function forbiddenRenderingErrors(
  families: readonly TranslationFamily[],
  rules: Record<TranslatedLanguage, readonly ForbiddenRule[]>,
): string[] {
  const errors: string[] = [];
  for (const language of TRANSLATED_LANGUAGES) {
    for (const rule of rules[language] ?? []) {
      const breaks = forbiddenRuleMatcher(rule);
      for (const family of families) {
        for (const item of family.translated[language]) {
          for (const entry of item.texts) {
            if (breaks(entry.text)) errors.push(`${language}/${item.id} ${entry.key}: ${rule.reason}`);
          }
        }
      }
    }
  }
  return errors;
}

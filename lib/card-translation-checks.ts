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
/** One text of a card or Beastform, by its key. */
export const textOf = (item: TextItem | undefined, key: string) =>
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

const METRIC_BEFORE_IMPERIAL =
  /\d+(?:[.,]\d+)?(?:\s*(?:a|e|y|o|ou|–|-)\s*\d+(?:[.,]\d+)?)?\s*(?:metros?|cent[ií]metros?)(?=\s*\((?:[^()]*\s)?(?:pies?|pés?|pulgadas?|polegadas?)\))/gi;

/**
 * A translation gives a measure in metres with the source's own figure after
 * it in parentheses (`de 1,5 a 2,1 metros (de 5 a 7 pies)`). The metric figure
 * is the translator's conversion, so parity counts only the figure the source has.
 */
export function withoutMetricEquivalents(text: string): string {
  return text.replace(METRIC_BEFORE_IMPERIAL, " ");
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
          const found = mechanicalTokens(withoutMetricEquivalents(entry.text)).join(" ");
          if (expected === found) continue;
          if (allowed.some((rule) => rule.language === language && rule.id === item.id && rule.key === entry.key)) continue;
          errors.push(`${language}/${item.id} ${entry.key}: English has [${expected}], translation has [${found}]`);
        }
      }
    }
  }
  return errors;
}

/**
 * A text that several items of a family share (same key, same English) has
 * one translation: a feature two Beastforms hold reads the same in both.
 */
export function sharedTextErrors(families: readonly TranslationFamily[]): string[] {
  const errors: string[] = [];
  for (const family of families) {
    const english = new Map(family.english.map((item) => [item.id, item]));
    for (const language of TRANSLATED_LANGUAGES) {
      const seen = new Map<string, { id: string; text: string }>();
      for (const item of family.translated[language]) {
        for (const entry of item.texts) {
          const source = textOf(english.get(item.id), entry.key);
          if (source === undefined) continue;
          const shared = `${entry.key}\u0000${source}`;
          const first = seen.get(shared);
          if (!first) seen.set(shared, { id: item.id, text: entry.text });
          else if (first.text !== entry.text) {
            errors.push(`${language}/${item.id} ${entry.key}: differs from ${first.id} for the same English text`);
          }
        }
      }
    }
  }
  return errors;
}

/** A line of card text without its list or quote marker, with single spaces. */
const lineBody = (line: string) => line.replace(/^\s*(?:[-•]\s+|>\s?)/, "").replace(/\s+/g, " ").trim();
const bodyLines = (text: string) => text.split("\n").map(lineBody).filter(Boolean);
const headingLevels = (guide: string) =>
  guide.split("\n").flatMap((line) => /^(#{1,6})\s/.exec(line.trim())?.[1].length ?? []);

/**
 * A guide repeats card text: a class guide prints the features of its class,
 * of its subclasses, and of each Beastform. A guide line that ends with a
 * card's English line ends, in translation, with that card's translated line,
 * and a translated guide keeps the English guide's heading levels, so a
 * section is found at the same place in every language.
 */
export function guideConsistencyErrors(families: readonly TranslationFamily[]): string[] {
  const errors: string[] = [];
  for (const language of TRANSLATED_LANGUAGES) {
    // English card line → the translations cards give it.
    const cardLines = new Map<string, Set<string>>();
    for (const family of families) {
      const translated = new Map(family.translated[language].map((item) => [item.id, item]));
      for (const item of family.english) {
        for (const entry of item.texts) {
          const target = textOf(translated.get(item.id), entry.key);
          if (entry.key === GUIDE || target === undefined) continue;
          const source = bodyLines(entry.text);
          const lines = bodyLines(target);
          if (source.length !== lines.length) continue;
          source.forEach((line, index) => {
            // Short lines (a name, a number) repeat by chance.
            if (line.split(" ").length < 6) return;
            if (!cardLines.has(line)) cardLines.set(line, new Set());
            cardLines.get(line)!.add(lines[index]);
          });
        }
      }
    }
    for (const family of families) {
      const translated = new Map(family.translated[language].map((item) => [item.id, item]));
      for (const item of family.english) {
        const english = textOf(item, GUIDE);
        const guide = textOf(translated.get(item.id), GUIDE);
        if (english === undefined || guide === undefined) continue;
        if (headingLevels(english).join() !== headingLevels(guide).join()) {
          errors.push(`${language}/${item.id} guide: heading levels differ from the English guide`);
        }
        const guideLines = bodyLines(guide);
        for (const line of bodyLines(english)) {
          const source = [...cardLines.keys()].find((card) => line.endsWith(card));
          if (!source) continue;
          const wanted = [...cardLines.get(source)!];
          if (!guideLines.some((candidate) => wanted.some((text) => candidate.endsWith(text)))) {
            errors.push(`${language}/${item.id} guide: no line carries the card's translation of "${source.slice(0, 60)}…"`);
          }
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

/** A rule's flags without the ones that carry state between texts. */
const statelessFlags = (flags: string | undefined) => (flags ?? "").replace(/[gy]/g, "");

/**
 * Whether a text breaks a rule of the forbidden renderings register. A rule's
 * flags never carry state between texts.
 */
export function forbiddenRuleMatcher(rule: ForbiddenRule): (text: string) => boolean {
  const pattern = new RegExp(rule.pattern, statelessFlags(rule.flags));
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

/** A game term that must be rendered one way: the machine-checked part of the glossary. */
export interface RequiredRendering {
  /** Regular expression for the English term. */
  english: string;
  /** Regular expression the translation must match when the English matches. */
  es: string;
  "pt-br": string;
  flags?: string;
  /** English contexts where the word is not the term. */
  allow?: string[];
  reason: string;
}

/** Whether a text key is a card's or a feature's name. */
export const isNameKey = (key: string) => key === "name" || key.endsWith(".name");

/** A name, or a control label that repeats its feature's name: both are named freely. */
function isFreelyNamed(item: TextItem, key: string, text: string): boolean {
  if (isNameKey(key)) return true;
  const label = /^(feature\.[^.]+)\.label\./.exec(key);
  return label !== null && textOf(item, `${label[1]}.name`) === text;
}

/** Whether an English text names the term of a rule. */
export function requiredRenderingSource(rule: RequiredRendering): (english: string) => boolean {
  const flags = statelessFlags(rule.flags);
  const source = new RegExp(rule.english, flags);
  const allowed = (rule.allow ?? []).map((pattern) => new RegExp(pattern, flags));
  return (english) => source.test(english) && !allowed.some((allow) => allow.test(english));
}

/**
 * Translated texts whose English names a glossary term and that do not carry
 * its rendering. A name is not checked: "Face Your Fear" may be named freely.
 */
export function requiredRenderingErrors(
  families: readonly TranslationFamily[],
  rules: readonly RequiredRendering[],
): string[] {
  const errors: string[] = [];
  for (const rule of rules) {
    const names = requiredRenderingSource(rule);
    for (const language of TRANSLATED_LANGUAGES) {
      const rendering = new RegExp(rule[language], statelessFlags(rule.flags));
      for (const family of families) {
        const english = new Map(family.english.map((item) => [item.id, item]));
        for (const item of family.translated[language]) {
          const source = english.get(item.id);
          for (const entry of item.texts) {
            const original = textOf(source, entry.key);
            if (original === undefined || !source || isFreelyNamed(source, entry.key, original)) continue;
            if (names(original) && !rendering.test(entry.text)) {
              errors.push(`${language}/${item.id} ${entry.key}: ${rule.reason}`);
            }
          }
        }
      }
    }
  }
  return errors;
}

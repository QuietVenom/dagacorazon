import type { TranslatedLanguage } from "@/lib/card-content-localization";
import {
  mechanicalTokens,
  textOf,
  type TextItem,
  type TranslationFamily,
} from "@/lib/card-translation-checks";

/**
 * The deterministic part of a translation context pack: what a script can
 * gather for a batch so no agent has to search for it. The glossary rows the
 * batch uses, the sentences already translated in other cards, and the names
 * already published in other resources.
 */

interface GlossaryRow {
  /** The English terms of the row; empty for a convention row. */
  terms: string[];
  /** A convention of rules phrasing: carried by every pack. */
  always: boolean;
  /** The term is an ordinary English word too: it must keep its capital to count. */
  strict: boolean;
  line: string;
}

const CONVENTIONS = "## Canonical Rules Phrasing";
// A card or feature name is a term only where it is written as a name (Corpse, Dedicated).
const CARD_NAMES = "## Card Names";
// Sections whose terms are ordinary words in a sentence (a Social adversary, to Control).
const ORDINARY_WORDS = new Set(["## Canonical Adversary Roles", "## Canonical Scene Types", "## Canonical Trait Action Examples"]);
const plain = (text: string) => text.replace(/[’‘]/g, "'");
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The first value of each key, in order. */
function unique<T>(values: readonly T[], key: (value: T) => string): T[] {
  const seen = new Set<string>();
  return values.filter((value) => !seen.has(key(value)) && seen.add(key(value)));
}

/**
 * Every table row of the glossary. A row names its English terms in backticks
 * in its first cell; a row of the rules-phrasing section that names none is a
 * convention.
 */
export function glossaryRows(markdown: string): GlossaryRow[] {
  let section = "";
  return markdown.split("\n").flatMap((line) => {
    if (line.startsWith("## ")) section = line.trim();
    if (!line.startsWith("| ") || /^\|\s*-/.test(line)) return [];
    const first = line.split(" | ")[0] ?? "";
    const terms = first.startsWith("| `")
      ? [...first.matchAll(/`([^`]+)`/g)].map((match) => plain(match[1]!))
      : [];
    const always = terms.length === 0 && section === CONVENTIONS && line.includes("`");
    return terms.length > 0 || always ? [{ terms, always, strict: ORDINARY_WORDS.has(section) || section.startsWith(CARD_NAMES), line }] : [];
  });
}

/**
 * Whether a text uses a glossary term: whole words, singular or plural, any
 * case. A strict term must keep its capital, so "social mobility" does not
 * pull the Social adversary role into the pack while "a trait" still finds Trait.
 */
function termMatcher(term: string, strict: boolean): (text: string) => boolean {
  const stem = /[^s]s$/.test(term) ? term.slice(0, -1) : term;
  const pattern = new RegExp(`(?<![A-Za-z])${escape(stem)}(?:e?s)?(?![A-Za-z])`, strict ? "" : "i");
  return (text) => pattern.test(text);
}

/** The glossary rows a text uses, and the conventions every pack carries. */
export function glossaryRowsIn(text: string, rows: readonly GlossaryRow[]): GlossaryRow[] {
  const source = plain(text);
  return unique(
    rows.filter((row) => row.always || row.terms.some((term) => termMatcher(term, row.strict)(source))),
    (row) => row.line,
  );
}

export const sentences = (text: string): string[] =>
  text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

interface RememberedPhrase {
  english: string;
  translations: Partial<Record<TranslatedLanguage, string>>;
  from: string;
}

/**
 * Sentences of the batch that another card already carries, with the
 * translation that card has. A text is aligned sentence by sentence only when
 * English and translation have the same number of sentences, and a pair is
 * kept only when both sides hold the same numbers and dice. A sentence two
 * cards translate differently is left out: it needs a decision, not a memory.
 */
export function phraseMemory(
  batch: readonly TextItem[],
  families: readonly TranslationFamily[],
): RememberedPhrase[] {
  const batchIds = new Set(batch.map((item) => item.id));
  const wanted = new Set(batch.flatMap((item) => item.texts.flatMap((entry) => sentences(entry.text))));
  const memory = new Map<string, RememberedPhrase>();
  const conflicting = new Set<string>();
  for (const family of families) {
    for (const [language, translated] of Object.entries(family.translated) as [TranslatedLanguage, TextItem[]][]) {
      const byId = new Map(translated.map((item) => [item.id, item]));
      for (const item of family.english) {
        if (batchIds.has(item.id)) continue;
        for (const entry of item.texts) {
          const other = textOf(byId.get(item.id), entry.key);
          if (other === undefined) continue;
          const english = sentences(entry.text);
          const rendered = sentences(other);
          if (english.length !== rendered.length) continue;
          english.forEach((sentence, index) => {
            const rendering = rendered[index]!;
            if (!wanted.has(sentence)) return;
            if (mechanicalTokens(sentence).join() !== mechanicalTokens(rendering).join()) return;
            const phrase = memory.get(sentence) ?? { english: sentence, translations: {}, from: item.id };
            const known = phrase.translations[language];
            if (known !== undefined && known !== rendering) conflicting.add(sentence);
            phrase.translations[language] ??= rendering;
            memory.set(sentence, phrase);
          });
        }
      }
    }
  }
  return [...memory.values()].filter((phrase) => !conflicting.has(phrase.english));
}

interface PublishedName {
  english: string;
  es?: string;
  "pt-br"?: string;
  where: string;
}

/**
 * Where a published English resource holds one of the names, with what the
 * translated files hold at the same place. A translated file may translate its
 * keys: a missing key is read by position, and only when both objects have the
 * same number of entries. One row per distinct rendering.
 */
export function publishedNames(
  names: readonly string[],
  english: unknown,
  translated: Partial<Record<TranslatedLanguage, unknown>>,
  where: string,
): PublishedName[] {
  const wanted = new Map(names.map((name) => [plain(name).toLowerCase(), name]));
  const found: PublishedName[] = [];
  const child = (node: unknown, parent: object, key: string, index: number): unknown => {
    if (!node || typeof node !== "object") return undefined;
    const record = node as Record<string, unknown>;
    if (key in record) return record[key];
    const values = Object.values(record);
    return values.length === Object.keys(parent).length ? values[index] : undefined;
  };
  const text = (node: unknown) => (typeof node === "string" ? node : undefined);
  const walk = (node: unknown, es: unknown, pt: unknown, path: string[]) => {
    if (typeof node === "string") {
      const name = wanted.get(plain(node).toLowerCase());
      if (name) found.push({ english: name, es: text(es), "pt-br": text(pt), where: `${where} › ${path.join(".")}` });
    } else if (node && typeof node === "object") {
      Object.entries(node).forEach(([key, value], index) =>
        walk(value, child(es, node, key, index), child(pt, node, key, index), [...path, key]),
      );
    }
  };
  walk(english, translated.es, translated["pt-br"], []);
  return unique(found, (name) => [name.english, name.es, name["pt-br"]].join("\u0000"));
}

/** The batch's texts, with the guides left out or alone. */
export function batchTexts(items: readonly TextItem[], guides: "with" | "without" | "only"): TextItem[] {
  const keep = (key: string) => guides === "with" || (key === "guide") === (guides === "only");
  return items
    .map((item) => ({ id: item.id, texts: item.texts.filter((entry) => keep(entry.key)) }))
    .filter((item) => item.texts.length > 0);
}

interface ContextPackInput {
  batch: string;
  items: readonly TextItem[];
  glossary: readonly GlossaryRow[];
  memory: readonly RememberedPhrase[];
  published: readonly PublishedName[];
}

/** The pack as Markdown: one file a translator or validator reads instead of searching. */
export function renderContextPack({ batch, items, glossary, memory, published }: ContextPackInput): string {
  const cell = (text: string | undefined) => (text ?? "—").replace(/\|/g, "\\|").replace(/\n/g, " ");
  const table = (header: string, rows: readonly string[]) =>
    rows.length === 0 ? ["None."] : [header, header.replace(/[^|]+/g, " --- "), ...rows];
  // A text of several lines is fenced, so its own headings do not read as the pack's.
  const source = (text: string) => (text.includes("\n") ? `\n\n~~~text\n${text}\n~~~` : ` ${text}`);
  const words = items.flatMap((item) => item.texts.flatMap((entry) => entry.text.split(/\s+/))).length;
  return [
    `# Context pack — ${batch}`,
    "",
    `Built by \`pnpm cards:i18n:pack\`. ${items.length} cards, about ${words} English words. The orchestrator adds "Fixed for this batch" and the sense scout's notes below; nothing else is searched for.`,
    "",
    "## Glossary rows this batch uses",
    "",
    "A row applies where the English uses the word as the game term. Where it is an ordinary word (\"social class\", \"survival knowledge\", \"communities range from\"), translate the ordinary word, in lowercase.",
    "",
    ...table("| English | Spanish | Portuguese |", glossary.map((row) => row.line)),
    "",
    "## Sentences already translated in other cards",
    "",
    "Use them as they are, unless a glossary row or a form fixed for this batch says otherwise.",
    "",
    ...table(
      "| English | Spanish | Portuguese | From |",
      memory.map(
        (phrase) =>
          `| ${cell(phrase.english)} | ${cell(phrase.translations.es)} | ${cell(phrase.translations["pt-br"])} | ${cell(phrase.from)} |`,
      ),
    ),
    "",
    "## Names already published in other resources",
    "",
    "For information only: a published resource is the lowest authority. A glossary row or an owner decision wins, and a published name is not a reason to choose a rendering.",
    "",
    ...table(
      "| English | Spanish | Portuguese | Where |",
      published.map((name) => `| ${cell(name.english)} | ${cell(name.es)} | ${cell(name["pt-br"])} | ${cell(name.where)} |`),
    ),
    "",
    "## English source",
    "",
    ...items.flatMap((item) => [
      `### ${item.id}`,
      "",
      ...item.texts.map((entry) => `- \`${entry.key}\`:${source(entry.text)}`),
      "",
    ]),
    "## Fixed for this batch",
    "",
    "_Orchestrator: one form per recurring phrase or convention, decided before the translator starts._",
    "",
    "## Sense notes",
    "",
    "_Sense scout: what each feature does, the words to resolve, and the names whose literal sense misleads._",
    "",
  ].join("\n");
}

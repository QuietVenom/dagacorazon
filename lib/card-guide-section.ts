import { getCard, getCards } from "@/lib/card-catalog";
import type { ResourceLanguage } from "@/lib/resource-types";

type GuideHeading = { line: number; level: number; title: string };

/** The headings of a guide, in order. */
export function guideHeadings(guide: string): GuideHeading[] {
  return guide.split("\n").flatMap((line, index) => {
    const match = /^(#{1,6})\s+(.*)$/.exec(line.trim());
    return match ? [{ line: index, level: match[1].length, title: match[2].trim() }] : [];
  });
}

/** The text under one heading, up to the next heading of the same or a higher level. */
function sectionAt(guide: string, heading: GuideHeading): string | undefined {
  const rest = guide.split("\n").slice(heading.line + 1);
  const end = rest.findIndex((line) => {
    const match = /^(#{1,6})\s/.exec(line.trim());
    return match !== null && match[1].length <= heading.level;
  });
  const body = (end < 0 ? rest : rest.slice(0, end)).join("\n").trim();
  return body || undefined;
}

/**
 * The part of a guide under one heading: its text up to the next heading of
 * the same or a higher level, without the heading line itself.
 */
export function guideSection(guide: string, heading: string): string | undefined {
  const found = guideHeadings(guide).find((entry) => entry.title === heading);
  return found ? sectionAt(guide, found) : undefined;
}

/**
 * The section of a translated guide that stands where `heading` stands in the
 * English guide. A translated heading has another title, so the section is
 * found by position; a guide whose headings do not line up with the English
 * ones gives no section.
 */
export function translatedGuideSection(
  english: string,
  translated: string,
  heading: string,
): string | undefined {
  const source = guideHeadings(english);
  const served = guideHeadings(translated);
  const position = source.findIndex((entry) => entry.title === heading);
  const aligned =
    source.length === served.length &&
    source.every((entry, index) => entry.level === served[index].level);
  return position >= 0 && aligned ? sectionAt(translated, served[position]) : undefined;
}

/**
 * The official text under a heading of the SRD, wherever the catalog holds
 * it: found by the heading its source reference names, never by a card. In
 * another language it is the same section of that card's guide, or the
 * English text when that guide cannot be read section by section.
 */
export function findGuideSection(language: ResourceLanguage, heading: string): string | undefined {
  for (const card of getCards("en")) {
    const english = card.content.guide;
    const section = english ? guideSection(english, heading) : undefined;
    if (!english || !section) continue;
    const served = language === "en" ? undefined : getCard(card.id, language)?.content.guide;
    return (served && translatedGuideSection(english, served, heading)) || section;
  }
  return undefined;
}

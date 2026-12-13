import { getCards } from "@/lib/card-catalog";
import type { ResourceLanguage } from "@/lib/resource-types";

/**
 * The part of a guide under one heading: its text up to the next heading of
 * the same or a higher level, without the heading line itself.
 */
export function guideSection(guide: string, heading: string): string | undefined {
  const lines = guide.split("\n");
  const start = lines.findIndex((line) => {
    const match = /^(#{1,6})\s+(.*)$/.exec(line.trim());
    return match?.[2].trim() === heading;
  });
  if (start < 0) return undefined;
  const level = /^#+/.exec(lines[start].trim())![0].length;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => {
    const match = /^(#{1,6})\s/.exec(line.trim());
    return match !== null && match[1].length <= level;
  });
  const body = (end < 0 ? rest : rest.slice(0, end)).join("\n").trim();
  return body || undefined;
}

/**
 * The official text under a heading of the SRD, wherever the catalog holds
 * it: found by the heading its source reference names, never by a card.
 */
export function findGuideSection(language: ResourceLanguage, heading: string): string | undefined {
  for (const card of getCards(language)) {
    const section = card.content.guide ? guideSection(card.content.guide, heading) : undefined;
    if (section) return section;
  }
  return undefined;
}

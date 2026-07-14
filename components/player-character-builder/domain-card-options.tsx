import type { ResolvedCard } from "@/lib/card-types";
import { homebrewCardInstanceIds } from "@/lib/player-character-card-references";
import type { PlayerCharacterRecord } from "@/lib/player-character-record";

/**
 * Definitions the character already owns through another card. A character
 * holds one copy of a card, so these cannot be acquired again. The card held
 * by the choice being edited is excluded so it stays selectable, and so is a
 * card held as homebrew: choosing it makes it this choice's card.
 */
export function cardDefinitionsOwnedElsewhere(
  record: PlayerCharacterRecord,
  currentInstanceId: string | null | undefined,
): Set<string> {
  const homebrew = homebrewCardInstanceIds(record);
  return new Set(
    record.cards
      .filter((card) => card.id !== currentInstanceId && !homebrew.has(card.id))
      .map((card) => card.definitionId),
  );
}

/** Definitions the character holds as homebrew; a picker marks them. */
export function homebrewCardDefinitions(
  record: PlayerCharacterRecord,
): Set<string> {
  return new Set(record.homebrew.vault.map((entry) => entry.definitionId));
}

/** Domain Card choices grouped by Domain, each with its Level. */
export function DomainCardOptions({
  cards,
  owned,
  ownedLabel,
  homebrew,
}: {
  cards: readonly ResolvedCard[];
  /** Definitions shown disabled because the character already has them. */
  owned?: ReadonlySet<string>;
  ownedLabel?: string;
  /** Definitions held as homebrew: selectable, and marked "Homebrew". */
  homebrew?: ReadonlySet<string>;
}) {
  const groups = new Map<string, ResolvedCard[]>();
  for (const card of cards) {
    const domain = card.family === "domain" ? card.domain : "";
    groups.set(domain, [...(groups.get(domain) ?? []), card]);
  }
  return [...groups].map(([domain, group]) => {
    const options = group.map((card) => {
      const taken = owned?.has(card.id) ?? false;
      return (
        <option key={card.id} value={card.id} disabled={taken}>
          {card.content.name}
          {card.family === "domain" ? ` — L${card.level}` : ""}
          {taken && ownedLabel ? ` · ${ownedLabel}` : ""}
          {!taken && homebrew?.has(card.id) ? " · Homebrew" : ""}
        </option>
      );
    });
    return domain ? (
      <optgroup key={domain} label={domain}>
        {options}
      </optgroup>
    ) : (
      options
    );
  });
}

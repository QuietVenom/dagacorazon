import type { ResolvedCard } from "@/lib/card-types";
import { extraCardInstanceIds } from "@/lib/player-character-card-references";
import type { PlayerCharacterRecord } from "@/lib/player-character-record";
import { cardOptionName } from "@/components/ui/card-english-name";

/**
 * Definitions the character already owns through another card. A character
 * holds one copy of a card, so these cannot be acquired again. The card held
 * by the choice being edited is excluded so it stays selectable, and so is a
 * card held as extra: choosing it makes it this choice's card.
 */
export function cardDefinitionsOwnedElsewhere(
  record: PlayerCharacterRecord,
  currentInstanceId: string | null | undefined,
): Set<string> {
  const extraCards = extraCardInstanceIds(record);
  return new Set(
    record.cards
      .filter((card) => card.id !== currentInstanceId && !extraCards.has(card.id))
      .map((card) => card.definitionId),
  );
}

/** Definitions the character holds as extra; a picker marks them. */
export function extraCardDefinitions(
  record: PlayerCharacterRecord,
): Set<string> {
  return new Set(record.extraCards.vault.map((entry) => entry.definitionId));
}

/** Domain Card choices grouped by Domain, each with its Level. */
export function DomainCardOptions({
  cards,
  owned,
  ownedLabel,
  extraCards,
}: {
  cards: readonly ResolvedCard[];
  /** Definitions shown disabled because the character already has them. */
  owned?: ReadonlySet<string>;
  ownedLabel?: string;
  /** Definitions held as extra: selectable, and marked "Extra". */
  extraCards?: ReadonlySet<string>;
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
          {cardOptionName(card)}
          {card.family === "domain" ? ` — L${card.level}` : ""}
          {taken && ownedLabel ? ` · ${ownedLabel}` : ""}
          {!taken && extraCards?.has(card.id) ? " · Extra" : ""}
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

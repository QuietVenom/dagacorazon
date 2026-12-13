import type { ResolvedCard } from "@/lib/card-types";

/**
 * A card's English name as smaller secondary text, shown under or after the
 * translated name: printed cards and mixed-language tables use the English
 * names. Nothing for a card that is shown in English.
 */
export function CardEnglishName({
  card,
  inline = false,
}: {
  card: Pick<ResolvedCard, "englishName"> | undefined;
  /** After the name on the same line, for a row; under it otherwise. */
  inline?: boolean;
}) {
  if (!card?.englishName) return null;
  return (
    // The space keeps the two names apart in the element's accessible name.
    <>
      {" "}
      <span
      lang="en"
      data-card-english-name
      className={`${inline ? "ml-2 inline" : "block"} font-body text-[12px] font-normal normal-case leading-snug tracking-normal text-mist`}
    >
      {card.englishName}
      </span>
    </>
  );
}

/** A card's name for a plain-text list: "Traducido (English)", or one name. */
export function cardOptionName(card: {
  content: { name: string };
  englishName?: string;
}): string {
  return card.englishName ? `${card.content.name} (${card.englishName})` : card.content.name;
}

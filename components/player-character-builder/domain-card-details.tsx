import ReactMarkdown from "react-markdown";
import { getCard } from "@/lib/card-catalog";
import { resourceLanguage, t, type Language } from "@/lib/i18n-core";
import type { InitialDomainCardOption } from "@/lib/initial-domain-cards";
import { builderCopy } from "@/components/player-character-builder/copy";
import { domainCopy } from "@/components/player-character-sheet/copy";
import { CardEnglishName } from "@/components/ui/card-english-name";

const domainCardTypeCopy = {
  ability: builderCopy.cardTypeAbility,
  spell: builderCopy.cardTypeSpell,
  grimoire: builderCopy.cardTypeGrimoire,
} as const;

export function domainCardMeta(
  card: InitialDomainCardOption,
  language: Language,
) {
  return [
    t(domainCopy[card.domain], language),
    t(domainCardTypeCopy[card.cardType], language),
    `${t(builderCopy.level, language)} ${card.level}`,
    `${t(builderCopy.recallCost, language)}: ${card.recallCost}`,
  ].join(" · ");
}

export function DomainCardDetails({
  card,
  language,
}: {
  card: InitialDomainCardOption;
  language: Language;
}) {
  const locale = resourceLanguage(language);
  return (
    <div className="mt-3 rounded-lg border border-edge bg-ink p-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h4 className="font-display text-base font-bold text-gold">
          {card.content.name}
          <CardEnglishName card={card} />
        </h4>
        <span className="text-xs text-mist">{domainCardMeta(card, language)}</span>
      </div>
      {locale !== card.contentLanguage ? (
        <p className="mt-2 text-xs text-mist italic">
          {t(builderCopy.englishCardFallback, language)}
        </p>
      ) : null}
      {card.content.description ? (
        <p className="mt-3 text-sm leading-relaxed text-mist">
          {card.content.description}
        </p>
      ) : null}
      {card.content.features.map((feature) => (
        <div key={feature.id} className="mt-3">
          <p className="text-sm font-semibold text-bone">{feature.name}</p>
          <div className="text-sm leading-relaxed text-mist">
            <ReactMarkdown>{feature.rulesText}</ReactMarkdown>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Full text of the Domain Card currently picked in a selector, so the player
 * can read what it does before confirming. Renders nothing without a choice.
 */
export function DomainCardPreview({
  definitionId,
  language,
}: {
  definitionId: string;
  language: Language;
}) {
  const card = definitionId
    ? getCard(definitionId, resourceLanguage(language))
    : undefined;
  return (
    <div aria-live="polite" className="min-w-0">
      {card?.family === "domain" ? (
        <DomainCardDetails
          card={card as InitialDomainCardOption}
          language={language}
        />
      ) : null}
    </div>
  );
}

"use client";

import { foldText } from "@/lib/text-search";
import { useId, useMemo, useState } from "react";
import { copy } from "@/components/character-cards/copy";
import {
  DomainCardDetails,
  domainCardMeta,
} from "@/components/player-character-builder/domain-card-details";
import { builderCopy } from "@/components/player-character-builder/copy";
import { domainCopy } from "@/components/player-character-sheet/copy";
import { FloatingModule } from "@/components/ui/floating-module";
import { PillGroup } from "@/components/ui/primitives";
import { getCards } from "@/lib/card-catalog";
import { DOMAIN_CARD_TYPES, type DomainCardType } from "@/lib/card-types";
import { resourceLanguage, t, type Language } from "@/lib/i18n-core";
import type { InitialDomainCardOption } from "@/lib/initial-domain-cards";
import { PLAYER_DOMAIN_KEYS, type PlayerDomain } from "@/lib/player-character";
import { CardEnglishName, cardOptionName } from "@/components/ui/card-english-name";

const typeCopy = {
  ability: builderCopy.cardTypeAbility,
  spell: builderCopy.cardTypeSpell,
  grimoire: builderCopy.cardTypeGrimoire,
} as const;

const filterLabelClass =
  "w-16 flex-none font-display text-[11px] font-bold uppercase tracking-[0.14em] text-gold";

/** Lowercase, without accents, so "boveda" finds "Bóveda". */

/**
 * The module that adds any Domain Card of the catalog to the Vault as
 * extra. It only lists, filters, and asks the host to add; the host owns
 * the rule and reports the result as a toast. It stays open after adding.
 */
export function ExtraCardPicker({
  language,
  ownedDefinitionIds,
  onAdd,
  onClose,
}: {
  language: Language;
  /** Cards the character already owns; listed, marked, and not added. */
  ownedDefinitionIds: ReadonlySet<string>;
  onAdd: (definitionId: string) => void;
  onClose: () => void;
}) {
  const reasonId = useId();
  const [domain, setDomain] = useState<PlayerDomain | "all">("all");
  const [level, setLevel] = useState(0);
  const [type, setType] = useState<DomainCardType | "all">("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const catalog = useMemo(
    () =>
      getCards(resourceLanguage(language), { family: "domain" }).filter(
        (card): card is InitialDomainCardOption => card.family === "domain",
      ),
    [language],
  );
  const levels = useMemo(
    () => [...new Set(catalog.map((card) => card.level))].sort((a, b) => a - b),
    [catalog],
  );
  const needle = foldText(query.trim());
  const shown = catalog.filter(
    (card) =>
      (domain === "all" || card.domain === domain) &&
      (level === 0 || card.level === level) &&
      (type === "all" || card.cardType === type) &&
      (needle === "" || foldText(cardOptionName(card)).includes(needle)),
  );
  const selected = shown.find((card) => card.id === selectedId);
  const owned = selected ? ownedDefinitionIds.has(selected.id) : false;

  return (
    <FloatingModule
      eyebrow={t(copy.extraCards, language)}
      title={t(copy.extraAdd, language)}
      closeLabel={t(copy.moduleClose, language)}
      onClose={onClose}
      size="xl"
    >
      <p className="text-sm leading-relaxed text-ash">
        {t(copy.extraHelp, language)}
      </p>

      <div className="mt-3 flex flex-col gap-2">
        <label className="flex flex-col gap-1">
          <span className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-gold">
            {t(copy.extraSearch, language)}
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-h-11 rounded-[10px] border border-edge bg-field px-3 text-base text-bone focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <span aria-hidden="true" className={filterLabelClass}>
            {t(copy.subDomain, language)}
          </span>
          <PillGroup
            size="sm"
            label={t(copy.vaultFilterDomain, language)}
            value={domain}
            onChange={setDomain}
            options={[
              { value: "all", label: t(copy.vaultAll, language) },
              ...PLAYER_DOMAIN_KEYS.map((key) => ({
                value: key,
                label: t(domainCopy[key], language),
              })),
            ]}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span aria-hidden="true" className={filterLabelClass}>
            {t(copy.vaultLevel, language)}
          </span>
          <PillGroup
            size="sm"
            label={t(copy.vaultFilterLevel, language)}
            value={level}
            onChange={setLevel}
            options={[
              { value: 0, label: t(copy.vaultAll, language) },
              ...levels.map((value) => ({ value, label: String(value) })),
            ]}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span aria-hidden="true" className={filterLabelClass}>
            {t(copy.extraType, language)}
          </span>
          <PillGroup
            size="sm"
            label={t(copy.extraFilterType, language)}
            value={type}
            onChange={setType}
            options={[
              { value: "all", label: t(copy.vaultAll, language) },
              ...DOMAIN_CARD_TYPES.map((value) => ({
                value,
                label: t(typeCopy[value], language),
              })),
            ]}
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <section
          aria-label={t(copy.extraResults, language)}
          className="min-w-0 rounded-[14px] border border-gold-dim bg-field p-3"
        >
          <h3 className="flex items-baseline justify-between gap-2 font-display text-[11px] font-bold uppercase tracking-[0.18em] text-gold">
            {t(copy.extraResults, language)}
            <span className="font-mono text-xs tracking-normal text-ash">
              {shown.length}
            </span>
          </h3>
          {shown.length === 0 ? (
            <p className="mt-3 rounded-[10px] border border-dashed border-edge p-3 text-sm text-mist">
              {t(copy.extraNoMatch, language)}
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {shown.map((card) => {
                const isSelected = card.id === selectedId;
                const isOwned = ownedDefinitionIds.has(card.id);
                return (
                  <li key={card.id}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedId(card.id)}
                      className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-[10px] border px-3 py-2 text-left text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright ${
                        isSelected
                          ? "border-gold bg-gold/10 text-bone"
                          : "border-edge bg-card-face text-ash hover:border-gold-dim hover:text-bone"
                      }`}
                    >
                      <span className="min-w-0 wrap-break-word font-semibold">
                        {card.content.name}
                        <CardEnglishName card={card} />
                      </span>
                      <span className="shrink-0 text-right text-xs text-mist">
                        {t(domainCopy[card.domain], language)} ·{" "}
                        {t(copy.footerLevel, language).replace(
                          "{level}",
                          String(card.level),
                        )}
                        {isOwned ? (
                          <span className="ml-2 rounded-full border border-edge px-1.5 py-px text-ash">
                            {t(copy.extraOwned, language)}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* First on a phone, so the chosen card is not under a long list. */}
        <section
          aria-label={selected?.content.name ?? t(copy.extraPick, language)}
          className="order-first min-w-0 lg:sticky lg:top-0 lg:order-none lg:self-start"
        >
          {selected ? (
            <>
              <div className="-mt-3">
                <DomainCardDetails card={selected} language={language} />
              </div>
              <p className="sr-only">{domainCardMeta(selected, language)}</p>
              <button
                type="button"
                aria-disabled={owned ? true : undefined}
                aria-describedby={owned ? reasonId : undefined}
                onClick={() => {
                  if (!owned) onAdd(selected.id);
                }}
                className="mt-3 min-h-11 rounded-[10px] border border-gold bg-gold/14 px-4 text-sm text-gold-bright hover:bg-gold/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright aria-disabled:opacity-40 aria-disabled:hover:bg-gold/14"
              >
                {t(copy.extraAddToVault, language)}
              </button>
              {owned ? (
                <p id={reasonId} className="mt-2 text-sm text-ash">
                  {t(copy.extraOwnedReason, language)}
                </p>
              ) : null}
            </>
          ) : (
            <p className="rounded-[14px] border border-dashed border-edge p-4 text-sm text-mist">
              {t(copy.extraPick, language)}
            </p>
          )}
        </section>
      </div>
    </FloatingModule>
  );
}

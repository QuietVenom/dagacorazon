"use client";

import type {
  ResolvedCard,
  SubclassCardDefinition,
} from "@/lib/card-types";
import {
  getTraitGuidance,
  type InitialTraitKey,
} from "@/lib/character-creation-catalog";
import { resourceLanguage, t, type Language } from "@/lib/i18n-core";
import { builderCopy } from "@/components/player-character-builder/copy";
import { CardEnglishName } from "@/components/ui/card-english-name";

/** Subclass name without the Foundation tier suffix of its card. */
export function subclassName(name: string): string {
  return name.replace(/\s+—\s+Foundation$/, "");
}

export function SubclassChoice({
  language,
  foundations,
  selectedDefinitionId,
  onSelect,
}: {
  language: Language;
  foundations: readonly (ResolvedCard & SubclassCardDefinition)[];
  selectedDefinitionId: string;
  onSelect: (definitionId: string) => void;
}) {
  const locale = resourceLanguage(language);

  return (
    <section aria-labelledby="subclass-choice-title" className="space-y-3">
      <div>
        <h3
          id="subclass-choice-title"
          className="font-display text-lg font-bold text-bone"
        >
          {t(builderCopy.chooseSubclass, language)}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-mist">
          {t(builderCopy.subclassChoiceHelp, language)}
        </p>
      </div>

      <div className="grid gap-4">
        {foundations.map((card) => {
          const selected = card.id === selectedDefinitionId;
          const spellcastTrait = card.spellcastTrait
            ? getTraitGuidance(card.spellcastTrait as InitialTraitKey, locale)
                ?.label
            : undefined;

          return (
            <article
              key={card.id}
              className={`rounded-xl border p-4 transition-colors ${
                selected
                  ? "border-gold bg-gold/10"
                  : "border-edge bg-ink hover:border-gold-dim"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="font-display text-lg font-bold text-gold">
                    {subclassName(card.content.name)}
                    <CardEnglishName
                      card={{ englishName: card.englishName && subclassName(card.englishName) }}
                    />
                  </h4>
                  {spellcastTrait ? (
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-bone">
                      {t(builderCopy.spellcastTrait, language)}: {spellcastTrait}
                    </p>
                  ) : null}
                </div>
                {selected ? (
                  <span className="rounded-full border border-gold px-2.5 py-1 text-xs font-bold text-gold">
                    {t(builderCopy.selectedSubclass, language)}
                  </span>
                ) : null}
              </div>

              {card.content.description ? (
                <p className="mt-3 text-sm leading-relaxed text-mist">
                  {card.content.description}
                </p>
              ) : null}

              <details className="group mt-4" open={selected}>
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg border border-edge bg-card px-3 py-2 text-sm font-semibold text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
                  <span>{t(builderCopy.inspectSubclass, language)}</span>
                  <span aria-hidden="true" className="text-gold group-open:rotate-45">
                    +
                  </span>
                </summary>
                <div className="mt-3 space-y-3 border-l border-gold-dim pl-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                    {t(builderCopy.foundationFeatures, language)}
                  </p>
                  {card.content.features.map((feature) => (
                    <section key={feature.id}>
                      <h5 className="font-display font-bold text-bone">
                        {feature.name}
                      </h5>
                      <p className="mt-1 text-sm leading-relaxed text-mist">
                        {feature.rulesText}
                      </p>
                    </section>
                  ))}
                </div>
              </details>

              <button
                type="button"
                aria-pressed={selected}
                className={`mt-4 min-h-11 w-full rounded-lg border px-4 py-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                  selected
                    ? "border-gold bg-gold text-ink"
                    : "border-gold bg-gold/10 text-gold hover:bg-gold/20"
                }`}
                onClick={() => onSelect(card.id)}
              >
                {t(
                  selected
                    ? builderCopy.selectedSubclass
                    : builderCopy.selectSubclass,
                  language,
                )}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getCard, getCards, swapsAncestryFeature } from "@/lib/card-catalog";
import { isMixedAncestryInstance } from "@/lib/card-runtime";
import { resourceLanguage, t } from "@/lib/i18n-core";
import {
  selectCommunity,
  selectMixedAncestry,
  selectSingleAncestry,
  selectTransformation,
  clearTransformation,
} from "@/lib/player-character-builder/commands";
import type { ResolvedCard } from "@/lib/card-types";
import type { Language } from "@/lib/i18n-core";
import { builderCopy } from "@/components/player-character-builder/copy";
import {
  BuilderSelect,
  BuilderSectionHeading,
  Field,
  fieldClass,
} from "@/components/player-character-builder/shell";
import type { BuilderSectionProps } from "@/components/player-character-builder/types";
import { CardEnglishName, cardOptionName } from "@/components/ui/card-english-name";

function selectedDefinitionId(
  record: BuilderSectionProps["record"],
  instanceId: string | null,
) {
  return record.cards.find((card) => card.id === instanceId)?.definitionId ?? "";
}

function HeritageCardPreview({ card, language, featureIds }: {
  card: ResolvedCard;
  language: Language;
  featureIds?: string[];
}) {
  return (
    <article className="min-w-0 rounded-xl border border-edge bg-ink p-4">
      <h4 className="font-display text-xl text-gold">
        {card.content.name}
        <CardEnglishName card={card} />
      </h4>
      {card.content.description ? <p className="mt-2 text-sm leading-relaxed text-mist">{card.content.description}</p> : null}
      <div className="mt-4 grid gap-3">
        {card.content.features.filter((feature) => !featureIds || featureIds.includes(feature.id)).map((feature) => (
          <div key={feature.id} className="rounded-lg border border-edge/70 p-3">
            <h5 className="font-semibold text-bone">{feature.name}</h5>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-mist">{feature.rulesText}</p>
          </div>
        ))}
      </div>
      {card.content.guide ? <details className="mt-4 rounded-lg border border-edge px-3 py-2 text-sm text-mist">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">{t(builderCopy.heritageRulesStory, language)}</summary>
        <div className="info-prose pb-2"><ReactMarkdown remarkPlugins={[remarkGfm]}>{card.content.guide}</ReactMarkdown></div>
      </details> : null}
      {card.family === "transformation" ? <p className="mt-3 text-xs text-mist">Daggerheart SRD 2.0 · Transformations</p> : null}
    </article>
  );
}

function ChoiceStatus({ saved, preview, language }: { saved: string; preview: string; language: Language }) {
  return <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm" aria-live="polite">
    <p className="text-bone">{t(builderCopy.heritageSaved, language)}: <span className="text-gold">{saved || t(builderCopy.none, language)}</span></p>
    {preview && preview !== saved ? <p className="text-mist">{t(builderCopy.heritagePreview, language)}: {preview}</p> : null}
  </div>;
}
export function HeritageSection({
  language,
  record,
  commit,
  report,
}: BuilderSectionProps) {
  const locale = resourceLanguage(language);
  const ancestries = getCards(locale, { family: "ancestry" });
  const communities = getCards(locale, { family: "community" });
  const transformations = getCards(locale, { family: "transformation" });
  const ancestryId =
    record.creation.ancestry?.kind === "single"
      ? selectedDefinitionId(
          record,
          record.creation.ancestry.cardInstanceId,
        )
      : "";
  const mixedInstance =
    record.creation.ancestry?.kind === "mixed"
      ? record.cards.find(
          (card) => card.id === record.creation.ancestry?.cardInstanceId,
        )
      : undefined;
  const mixed =
    mixedInstance && isMixedAncestryInstance(mixedInstance)
      ? mixedInstance
      : undefined;
  const [mode, setMode] = useState<"single" | "mixed">(
    record.creation.ancestry?.kind ?? "single",
  );
  const [topDefinitionId, setTopDefinitionId] = useState(
    mixed?.composition.top.definitionId ?? "",
  );
  const [bottomDefinitionId, setBottomDefinitionId] = useState(
    mixed?.composition.bottom.definitionId ?? "",
  );
  const [mixedName, setMixedName] = useState(
    mixed?.composition.name ?? "",
  );
  const communityId = selectedDefinitionId(
    record,
    record.creation.communityCardInstanceId,
  );
  const transformationId = selectedDefinitionId(record, record.creation.transformationCardInstanceId);
  const [previewAncestryId, setPreviewAncestryId] = useState(ancestryId);
  const [previewCommunityId, setPreviewCommunityId] = useState(communityId);
  const [previewTransformationId, setPreviewTransformationId] = useState(transformationId);
  const previewAncestry = previewAncestryId ? getCard(previewAncestryId, locale) : undefined;
  const previewCommunity = previewCommunityId ? getCard(previewCommunityId, locale) : undefined;
  const previewTransformation = previewTransformationId ? getCard(previewTransformationId, locale) : undefined;
  const topCard = topDefinitionId ? getCard(topDefinitionId, locale) : undefined;
  const bottomCard = bottomDefinitionId ? getCard(bottomDefinitionId, locale) : undefined;
  const savedAncestryName = mixed?.composition.name || (mixed ? t(builderCopy.mixedAncestry, language) : ancestryId ? getCard(ancestryId, locale)?.content.name ?? "" : "");
  const commitSelection = (operation: () => BuilderSectionProps["record"]) => {
    try {
      commit(operation());
    } catch (error) {
      report(error instanceof Error ? error.message : String(error));
    }
  };

  return (
    <div className="space-y-7">
      <BuilderSectionHeading
        title={t(builderCopy.heritage, language)}
        description={t(builderCopy.heritageHelp, language)}
      />
      <fieldset className="mb-5">
        <legend className="mb-2 font-semibold text-bone">
          {t(builderCopy.ancestry, language)}
        </legend>
        <div className="flex flex-wrap gap-3">
          {(["single", "mixed"] as const).map((candidate) => (
            <label
              key={candidate}
              className={`flex min-h-11 cursor-pointer items-center rounded-lg border px-4 font-semibold transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-gold ${mode === candidate ? "border-gold bg-gold/15 text-gold shadow-[0_0_18px_rgba(215,171,61,0.16)]" : "border-edge bg-ink text-bone hover:border-gold-dim"}`}
            >
              <input
                type="radio"
                name="ancestry-mode"
                className="sr-only"
                checked={mode === candidate}
                onChange={() => setMode(candidate)}
              />
              {t(
                candidate === "single"
                  ? builderCopy.singleAncestry
                  : builderCopy.mixedAncestry,
                language,
              )}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="space-y-7">
        {mode === "single" ? (
          <div className="grid min-w-0 gap-4 desk:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
            <div className="space-y-3">
              <Field label={t(builderCopy.singleAncestry, language)}>
                <BuilderSelect value={previewAncestryId} onChange={(event) => setPreviewAncestryId(event.target.value)}>
                  <option value="">{t(builderCopy.none, language)}</option>
                  {ancestries.map((card) => <option key={card.id} value={card.id}>{cardOptionName(card)}</option>)}
                </BuilderSelect>
              </Field>
              <ChoiceStatus saved={savedAncestryName} preview={previewAncestry?.content.name ?? ""} language={language} />
              <button type="button" disabled={!previewAncestryId || previewAncestryId === ancestryId} onClick={() => commitSelection(() => selectSingleAncestry(record, previewAncestryId))} className="min-h-11 rounded-lg border border-gold px-4 font-semibold text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold disabled:opacity-50">{t(builderCopy.heritageConfirm, language)}</button>
            </div>
            {previewAncestry ? <HeritageCardPreview card={previewAncestry} language={language} /> : null}
          </div>
        ) : (
          <form
            className="grid min-w-0 gap-4 rounded-lg border border-edge bg-ink p-4 desk:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (
                !topDefinitionId ||
                !bottomDefinitionId ||
                topDefinitionId === bottomDefinitionId
              ) {
                report(t(builderCopy.distinctSources, language));
                return;
              }
              commitSelection(() =>
                selectMixedAncestry(record, {
                  topDefinitionId,
                  bottomDefinitionId,
                  name: mixedName,
                }),
              );
            }}
          >
            <Field label={t(builderCopy.topFeature, language)}>
              <BuilderSelect
                value={topDefinitionId}
                onChange={(event) => setTopDefinitionId(event.target.value)}
              >
                <option value="">{t(builderCopy.none, language)}</option>
                {ancestries.map((card) => {
                  const feature = card.features.find(
                    (candidate) => candidate.position === "top",
                  );
                  const content = card.content.features.find(
                    (candidate) => candidate.id === feature?.id,
                  );
                  return feature ? (
                    <option key={card.id} value={card.id}>
                      {card.content.name} — {content?.name ?? feature.id}
                    </option>
                  ) : null;
                })}
              </BuilderSelect>
            </Field>
            <Field label={t(builderCopy.bottomFeature, language)}>
              <BuilderSelect
                value={bottomDefinitionId}
                onChange={(event) => setBottomDefinitionId(event.target.value)}
              >
                <option value="">{t(builderCopy.none, language)}</option>
                {ancestries.map((card) => {
                  const feature = card.features.find(
                    (candidate) => candidate.position === "bottom",
                  );
                  const content = card.content.features.find(
                    (candidate) => candidate.id === feature?.id,
                  );
                  return feature ? (
                    <option key={card.id} value={card.id}>
                      {card.content.name} — {content?.name ?? feature.id}
                    </option>
                  ) : null;
                })}
              </BuilderSelect>
            </Field>
            <Field label={t(builderCopy.mixedName, language)}>
              <input
                className={fieldClass}
                maxLength={80}
                value={mixedName}
                onChange={(event) => setMixedName(event.target.value)}
              />
            </Field>
            <ChoiceStatus saved={savedAncestryName} preview={topCard && bottomCard ? `${topCard.content.name} + ${bottomCard.content.name}` : ""} language={language} />
            {topCard ? <HeritageCardPreview card={topCard} language={language} featureIds={topCard.features.filter((feature) => feature.position === "top").map((feature) => feature.id)} /> : null}
            {bottomCard ? <HeritageCardPreview card={bottomCard} language={language} featureIds={bottomCard.features.filter((feature) => feature.position === "bottom").map((feature) => feature.id)} /> : null}
            <div className="flex items-end">
              <button
                type="submit"
                disabled={
                  !topDefinitionId ||
                  !bottomDefinitionId ||
                  topDefinitionId === bottomDefinitionId
                }
                className="min-h-11 rounded-lg border border-gold bg-gold/10 px-4 font-semibold text-gold disabled:cursor-not-allowed disabled:opacity-50"
              >
                {t(builderCopy.confirmMixed, language)}
              </button>
            </div>
            {topDefinitionId &&
            bottomDefinitionId &&
            topDefinitionId === bottomDefinitionId ? (
              <p
                role="alert"
                className="text-sm text-blood sm:col-span-2"
              >
                {t(builderCopy.distinctSources, language)}
              </p>
            ) : null}
          </form>
        )}
        <section className="space-y-3 border-t border-edge pt-6" aria-label={t(builderCopy.community, language)}>
          <h3 className="font-display text-2xl text-gold">{t(builderCopy.community, language)}</h3>
          <div className="grid min-w-0 gap-4 desk:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
            <div className="space-y-3">
              <Field label={t(builderCopy.community, language)}>
                <BuilderSelect value={previewCommunityId} onChange={(event) => setPreviewCommunityId(event.target.value)}>
                  <option value="">{t(builderCopy.none, language)}</option>
                  {communities.map((card) => <option key={card.id} value={card.id}>{cardOptionName(card)}</option>)}
                </BuilderSelect>
              </Field>
              <ChoiceStatus saved={communityId ? getCard(communityId, locale)?.content.name ?? "" : ""} preview={previewCommunity?.content.name ?? ""} language={language} />
              <button type="button" disabled={!previewCommunityId || previewCommunityId === communityId} onClick={() => commitSelection(() => selectCommunity(record, previewCommunityId))} className="min-h-11 rounded-lg border border-gold px-4 font-semibold text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold disabled:opacity-50">{t(builderCopy.heritageConfirm, language)}</button>
            </div>
            {previewCommunity ? <HeritageCardPreview card={previewCommunity} language={language} /> : null}
          </div>
        </section>
        <section className="space-y-3 border-t border-edge pt-6" aria-label={t(builderCopy.heritageTransformation, language)}>
          <h3 className="font-display text-2xl text-gold">{t(builderCopy.heritageTransformation, language)} <span className="text-sm font-normal text-mist">{t(builderCopy.heritageOptional, language)}</span></h3>
          <p className="text-sm leading-relaxed text-mist">{t(builderCopy.heritageTransformationHelp, language)}</p>
          <div className="grid min-w-0 gap-4 desk:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
            <div className="space-y-3">
              <Field label={t(builderCopy.heritageTransformation, language)}>
                <BuilderSelect value={previewTransformationId} onChange={(event) => setPreviewTransformationId(event.target.value)}>
                  <option value="">{t(builderCopy.none, language)}</option>
                  {transformations.map((card) => <option key={card.id} value={card.id}>{cardOptionName(card)}</option>)}
                </BuilderSelect>
              </Field>
              <ChoiceStatus saved={transformationId ? getCard(transformationId, locale)?.content.name ?? "" : ""} preview={previewTransformation?.content.name ?? ""} language={language} />
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={!previewTransformationId || previewTransformationId === transformationId} onClick={() => commitSelection(() => selectTransformation(record, previewTransformationId))} className="min-h-11 rounded-lg border border-gold px-4 font-semibold text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold disabled:opacity-50">{t(builderCopy.heritageConfirm, language)}</button>
                {transformationId ? <button type="button" onClick={() => { commitSelection(() => clearTransformation(record)); setPreviewTransformationId(""); }} className="min-h-11 rounded-lg border border-edge px-4 text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">{t(builderCopy.heritageRemove, language)}</button> : null}
              </div>
            </div>
            {previewTransformation ? <HeritageCardPreview card={previewTransformation} language={language} /> : null}
          </div>
          {swapsAncestryFeature(transformationId) ? (
            <p className="rounded-lg border border-gold-dim/60 px-3 py-2 text-sm leading-relaxed text-mist">{t(builderCopy.shapeshifterOnSheet, language)}</p>
          ) : null}
        </section>
      </div>
    </div>
  );
}

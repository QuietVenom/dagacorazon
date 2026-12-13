"use client";

import {
  CardActionChoice,
  CardActionControl,
} from "@/components/character-cards/action-control";
import { ChangeShapeControl } from "@/components/character-cards/change-shape";
import {
  copy,
  coverageCopy,
  humanize,
} from "@/components/character-cards/copy";
import { CardStateControl } from "@/components/character-cards/state-control";
import {
  optionActivations,
  switchActivation,
} from "@/components/character-cards/switch-activation";
import { resolveFeatureSwitches } from "@/lib/card-switches";
import type { CharacterCardsCommands } from "@/components/character-cards/types";
import {
  isCardActionConditionMet,
  isMixedAncestryInstance,
  resolveEffectiveCardFeatures,
  resolveOriginalCardFeatures,
  resolveCardUsageLimit,
  type CardCompletedRollResult,
  type CharacterCardInstance,
  type ExecuteCardActionInput,
} from "@/lib/card-runtime";
import type {
  CardMechanic,
  ResolvedCard,
} from "@/lib/card-types";
import type { Language } from "@/lib/i18n-core";
import { t } from "@/lib/i18n-core";
import { resourceLanguage } from "@/lib/i18n-core";
import { getCard } from "@/lib/card-catalog";
import type { PlayerCharacterSheet } from "@/lib/player-character";

type CardEntry = {
  instance: CharacterCardInstance;
  card: ResolvedCard;
};

type CardZone = "always" | "loadout" | "vault";

export function CharacterCardArticle({
  language,
  character,
  cards,
  entry,
  zone,
  completedRoll,
  immunities,
  damageProficiencyModifiers,
  longRestPlanning,
  onExecute,
  onStateChange,
  onShapeshifterFeatureChange,
  onShapeshifterReturn,
}: {
  language: Language;
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  entry: CardEntry;
  zone: CardZone;
  completedRoll?: CardCompletedRollResult;
  immunities: ReturnType<
    typeof import("@/lib/card-runtime").deriveActiveCardDamageImmunities
  >;
  damageProficiencyModifiers: ReturnType<
    typeof import("@/lib/card-runtime").deriveActiveCardDamageProficiencyModifiers
  >;
  longRestPlanning: boolean;
  onExecute: (input: ExecuteCardActionInput) => void;
  onStateChange: CharacterCardsCommands["changeState"];
  onShapeshifterFeatureChange?: CharacterCardsCommands["changeShapeshifterFeature"];
  onShapeshifterReturn?: CharacterCardsCommands["returnToOriginalForm"];
}) {
  const { instance, card } = entry;
  const isPermanentVaultCard =
    card.family === "domain" && card.loadoutPolicy.vaultPermanent;
  const mixedAncestry = isMixedAncestryInstance(instance);
  const ancestry = cards.find((candidate) => candidate.location.kind === "always" &&
    (candidate.composition?.kind === "mixedAncestry" || candidate.definitionId.startsWith("ancestry.")));
  const effectiveAncestryFeatures = instance.definitionId.startsWith("ancestry.")
    ? resolveEffectiveCardFeatures(instance)
    : null;
  const originalAncestryFeatures = mixedAncestry
    ? resolveOriginalCardFeatures(instance)
    : [];
  const assumedForm = instance.shapeshifterFeature
    ? getCard(instance.shapeshifterFeature.definitionId, resourceLanguage(language))
    : undefined;
  const activeAncestryFeatures = effectiveAncestryFeatures
    ? new Set(effectiveAncestryFeatures.map(({ feature }) => feature.id))
    : null;

  return (
    <article className="rounded-card border border-edge bg-field p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-[10px] font-bold uppercase tracking-widest text-gold">
            {card.family === "domain"
              ? `${card.domain} · ${card.cardType} · L${card.level}`
              : card.family === "transformation" ? t(copy.transformationCategory, language) : card.family}
          </p>
          <h4 className="mt-1 text-lg font-semibold text-bone">
            {card.content.name}
          </h4>
        </div>
        <span className="rounded-full border border-edge px-2 py-1 text-[10px] uppercase tracking-wider text-mist">
          {zone !== "vault"
            ? t(copy.active, language)
            : t(isPermanentVaultCard ? copy.permanent : copy.inactive, language)}
          {card.family === "domain" ? ` · ${card.recallCost}` : ""}
        </span>
      </div>

      {card.family === "transformation" ? (
        <div className="mt-3 space-y-2 text-sm text-mist">
          {card.content.description ? <p>{card.content.description}</p> : null}
          {card.content.guide ? <details className="rounded-lg border border-edge px-3 py-2">
            <summary className="flex min-h-11 cursor-pointer items-center text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">{t(copy.rulesStory, language)}</summary>
            <p className="pb-2 leading-relaxed">{card.content.guide}</p>
          </details> : null}
          <p className="text-xs">Daggerheart SRD 2.0 · Transformations</p>
        </div>
      ) : null}
      {instance.definitionId === "transformation.vampire" && instance.states["feed.feed-tokens"]?.kind === "tokens" && instance.states["feed.feed-tokens"].value === 0 ? (
        <p className="mt-3 rounded-lg border border-gold-dim/60 px-3 py-2 text-sm text-gold" role="status">{t(copy.vampireNoTokens, language)}</p>
      ) : null}

      {mixedAncestry ? (
        <div className="mt-3 rounded-lg border border-edge bg-ink/50 p-3 text-sm text-mist">
          <p className="font-display text-[10px] font-bold uppercase tracking-wider text-gold">
            {t(instance.shapeshifterFeature ? copy.originalMixedSources : copy.mixedSources, language)}
          </p>
          <p className="mt-1">
            {t(copy.topFeature, language)}:{" "}
            {card.content.details?.topSourceName ??
              getCard(instance.composition.top.definitionId, resourceLanguage(language))?.content.name ??
              instance.composition.top.definitionId}
          </p>
          <p>
            {t(copy.bottomFeature, language)}:{" "}
            {card.content.details?.bottomSourceName ??
              getCard(instance.composition.bottom.definitionId, resourceLanguage(language))?.content.name ??
              instance.composition.bottom.definitionId}
          </p>
        </div>
      ) : null}

      {instance.definitionId === "transformation.shapeshifter" && ancestry && onShapeshifterFeatureChange && onShapeshifterReturn ? (
        <ChangeShapeControl
          language={language}
          originalAncestry={character.ancestry}
          current={ancestry.shapeshifterFeature ?? null}
          onAssume={onShapeshifterFeatureChange}
          onReturn={onShapeshifterReturn}
        />
      ) : null}

      <div className="mt-3 space-y-3">
        {card.features.map((feature, featureIndex) => {
          const ancestryFeatureActive = !activeAncestryFeatures || activeAncestryFeatures.has(feature.id);
          const originalPosition = originalAncestryFeatures.find(
            (original) => original.feature.id === feature.id,
          )?.position;
          const isAssumedFeature =
            instance.shapeshifterFeature?.featureId === feature.id;
          const content = card.content.features[featureIndex];
          const summaryMechanic = feature.mechanics.find(
            (
              mechanic,
            ): mechanic is Extract<CardMechanic, { kind: "roll" }> =>
              mechanic.kind === "roll" &&
              mechanic.summaryStateId !== undefined,
          );
          const matchingSummary =
            summaryMechanic &&
            completedRoll?.characterId === character.id &&
            completedRoll.source?.instanceId === instance.id &&
            completedRoll.source.featureId === feature.id &&
            completedRoll.source.mechanicId === summaryMechanic.id &&
            completedRoll.summaryValue !== undefined
              ? {
                  stateId: summaryMechanic.summaryStateId!,
                  value: completedRoll.summaryValue,
                }
              : undefined;
          const featureImmunities = immunities.filter(
            (immunity) =>
              immunity.source.instanceId === instance.id &&
              immunity.source.featureId === feature.id,
          );
          const hasArmorUnequippedBenefits = feature.mechanics.some(
            (mechanic) =>
              mechanic.kind === "statModifier" &&
              mechanic.condition?.kind === "armorUnequipped",
          );
          const armorUnequipped = !character.equipment.some(
            (item) => item.equippedSlot === "armor",
          );
          const declaresDamageProficiency = feature.mechanics.some(
            (mechanic) => mechanic.kind === "damageProficiencyModifier",
          );
          const activeDamageProficiency = damageProficiencyModifiers.find(
            (modifier) =>
              modifier.source.instanceId === instance.id &&
              modifier.source.featureId === feature.id,
          );
          const switches = resolveFeatureSwitches(feature, {
            rollLinked: completedRoll?.characterId === character.id,
          });
          const visibleActions = feature.actions.filter(
            (action) =>
              !switches.replacedActionIds.has(action.id) &&
              (action.trigger.kind !== "manual" ||
                isCardActionConditionMet({
                  character,
                  cards,
                  source: instance,
                  feature,
                  action,
                })),
          );

          return (
            <section key={feature.id} className="border-t border-edge pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h5 className="font-semibold text-bone">
                  {content?.name ?? feature.id}
                </h5>
                {originalPosition ? (
                  <span className="text-[10px] uppercase tracking-wider text-mist">
                    {t(
                      originalPosition === "top"
                        ? copy.topFeature
                        : copy.bottomFeature,
                      language,
                    )}
                  </span>
                ) : null}
                {isAssumedFeature ? (
                  <span className="rounded-full border border-gold px-2 py-1 text-[10px] uppercase tracking-wider text-gold">
                    {t(copy.shapeshifterAssumed, language).replace(
                      "{ancestry}",
                      assumedForm?.content.name ?? "",
                    )}
                  </span>
                ) : null}
                <span className="rounded-full border border-gold-dim/60 bg-gold/5 px-2 py-1 text-[10px] uppercase tracking-wider text-gold">
                  {t(coverageCopy[feature.mechanicalCoverage], language)}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-mist">
                {content?.rulesText}
              </p>
              {!ancestryFeatureActive ? <p className="mt-2 text-xs text-gold">{t(copy.shapeshifterInactive, language)}</p> : null}

              {featureImmunities.map((immunity) => (
                <p
                  key={immunity.source.mechanicId}
                  className="mt-3 rounded-lg border border-sky-700/50 bg-sky-950/20 px-3 py-2 text-sm text-sky-200"
                  role="status"
                >
                  {t(copy.immunityActive, language).replace(
                    "{type}",
                    humanize(immunity.damageType),
                  )}
                </p>
              ))}
              {hasArmorUnequippedBenefits ? (
                <p
                  className={`mt-3 rounded-lg border px-3 py-2 text-sm ${
                    armorUnequipped
                      ? "border-hope/50 bg-hope/10 text-hope-bright"
                      : "border-edge bg-ink/40 text-mist"
                  }`}
                  role="status"
                >
                  {t(
                    armorUnequipped
                      ? copy.bareBonesActive
                      : copy.bareBonesInactive,
                    language,
                  )}
                </p>
              ) : null}
              {declaresDamageProficiency ? (
                <p
                  className={`mt-3 rounded-lg border px-3 py-2 text-sm ${
                    activeDamageProficiency
                      ? "border-hope/50 bg-hope/10 text-hope-bright"
                      : "border-edge bg-ink/40 text-mist"
                  }`}
                  role="status"
                >
                  {activeDamageProficiency
                    ? t(copy.damageProficiencyActive, language).replace(
                        "{value}",
                        String(activeDamageProficiency.value),
                      )
                    : t(copy.damageProficiencyInactive, language)}
                </p>
              ) : null}

              {ancestryFeatureActive && feature.states.filter((state) => state.control !== "beastform").map((state) => (
                <CardStateControl
                  key={state.id}
                  language={language}
                  character={character}
                  cards={cards}
                  state={state}
                  source={instance}
                  feature={feature}
                  value={instance.states[`${feature.id}.${state.id}`]}
                  usageLimit={
                    state.kind === "usage"
                      ? resolveCardUsageLimit(
                          character,
                          cards,
                          instance,
                          feature,
                          state,
                        )
                      : undefined
                  }
                  readOnly={
                    zone === "vault" &&
                    !(
                      isPermanentVaultCard &&
                      (state.kind === "multiSelect" ||
                        state.kind === "experienceBonus")
                    )
                  }
                  longRestWindowOpen={longRestPlanning}
                  activation={
                    zone === "vault"
                      ? undefined
                      : switchActivation({
                          language,
                          character,
                          cards,
                          instance,
                          feature,
                          state,
                          switches,
                          onExecute,
                        })
                  }
                  optionChoice={switches.optionChoices.find(
                    (item) => item.stateId === state.id,
                  )}
                  optionActivation={
                    zone === "vault"
                      ? undefined
                      : optionActivations({
                          language,
                          character,
                          cards,
                          instance,
                          feature,
                          state,
                          switches,
                          onExecute,
                        })
                  }
                  onChange={(operation, nextValue) =>
                    onStateChange(
                      instance.id,
                      feature.id,
                      state.id,
                      operation,
                      nextValue,
                    )
                  }
                />
              ))}

              {ancestryFeatureActive && zone !== "vault" && matchingSummary ? (
                <button
                  type="button"
                  onClick={() =>
                    onStateChange(
                      instance.id,
                      feature.id,
                      matchingSummary.stateId,
                      "set",
                      matchingSummary.value,
                    )
                  }
                  className="mt-3 min-h-11 rounded-lg border border-gold-dim px-3 py-2 font-display text-[10px] font-bold uppercase tracking-wider text-gold hover:border-gold focus-visible:outline"
                >
                  {t(copy.applyRollSummary, language)
                    .replace(
                      "{state}",
                      humanize(matchingSummary.stateId),
                    )
                    .replace("{value}", String(matchingSummary.value))}
                </button>
              ) : null}

              {ancestryFeatureActive &&
              zone !== "vault" &&
              (visibleActions.length > 0 || switches.useChoiceActionIds.length > 0) ? (
                <div className="mt-4 space-y-3">
                  <p className="font-display text-[10px] font-bold uppercase tracking-wider text-gold">
                    {t(copy.actions, language)}
                  </p>
                  {switches.useChoiceActionIds.length > 0 ? (
                    <CardActionChoice
                      language={language}
                      character={character}
                      cards={cards}
                      instance={instance}
                      feature={feature}
                      actions={feature.actions.filter((action) =>
                        switches.useChoiceActionIds.includes(action.id),
                      )}
                      onExecute={onExecute}
                    />
                  ) : null}
                  {visibleActions.map((action) => (
                    <CardActionControl
                      key={action.id}
                      language={language}
                      character={character}
                      cards={cards}
                      instance={instance}
                      feature={feature}
                      action={action}
                      completedRoll={completedRoll}
                      onExecute={onExecute}
                    />
                  ))}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </article>
  );
}

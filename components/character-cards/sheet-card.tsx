"use client";

import { attackSuffix, cardFamilyCopy, domainCardTypeCopy } from "@/lib/game-terms";
import { domainCopy } from "@/components/player-character-sheet/copy";
import { useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import { RulesText } from "@/components/character-cards/rules-text";
import remarkGfm from "remark-gfm";
import {
  CardActionChoice,
  CardActionControl,
} from "@/components/character-cards/action-control";
import {
  CardActionButton,
  CardStateBox,
  SheetCard,
} from "@/components/character-cards/card-template";
import { watermarkForDomain } from "@/components/character-cards/card-watermark";
import { ChangeShapeControl } from "@/components/character-cards/change-shape";
import {
  copy,
  coverageCopy,
} from "@/components/character-cards/copy";
import {
  CardStateControl,
  experienceBonusSummary,
  usePeriodCopy,
} from "@/components/character-cards/state-control";
import type { CharacterCardsCommands } from "@/components/character-cards/types";
import { FloatingModule } from "@/components/ui/floating-module";
import { getCard, swapsAncestryFeature } from "@/lib/card-catalog";
import {
  fixedActionCosts,
  isOneStepAction,
  rollsSpellcastAttack,
} from "@/lib/card-chips";
import { resolveFeatureSwitches } from "@/lib/card-switches";
import {
  optionActivations,
  switchActivation,
} from "@/components/character-cards/switch-activation";
import {
  getCardActionAvailability,
  isCardActionConditionMet,
  isMixedAncestryInstance,
  resolveCardUsageLimit,
  resolveEffectiveCardFeatures,
  resolveOriginalCardFeatures,
  type CardCompletedRollResult,
  type CharacterCardInstance,
  type ExecuteCardActionInput,
} from "@/lib/card-runtime";
import type {
  CardActionDefinition,
  CardFeatureDefinition,
  CardMechanic,
  CardStateDefinition,
  ResolvedCard,
} from "@/lib/card-types";
import { cardActionErrorText } from "@/lib/card-ui";
import { cardLabeler } from "@/lib/card-labeler";
import { humanizeId } from "@/lib/card-labels";
import { resourceLanguage, t, type Language } from "@/lib/i18n-core";
import type { PlayerCharacterSheet } from "@/lib/player-character";

export type SheetCardZone = "always" | "loadout" | "vault";

const costLabel = {
  hope: copy.chipHope,
  stress: copy.chipStress,
  hp: copy.chipHp,
  armorSlots: copy.chipArmorSlots,
} as const;

const statusClass = (on: boolean) =>
  `rounded-lg border px-2.5 py-1.5 text-[13px] leading-snug ${
    on ? "border-gold-dim bg-gold/10 text-gold-bright" : "border-edge text-ash"
  }`;

/** What is open in a floating module from this card. */
type OpenModule =
  | { kind: "action"; feature: CardFeatureDefinition; action: CardActionDefinition; title?: string }
  | { kind: "useChoice"; feature: CardFeatureDefinition; actions: CardActionDefinition[]; title: string }
  | { kind: "choice"; feature: CardFeatureDefinition; state: CardStateDefinition }
  | { kind: "modes"; feature: CardFeatureDefinition; states: CardStateDefinition[]; title: string };

/**
 * One card of the Sheet: its complete official text in the body, and every
 * action and state of its features as controls on the card. An action that
 * only applies a fixed cost runs with one press; one that needs input opens a
 * floating module with the full action control.
 */
export function SheetCardEntry({
  language,
  character,
  cards,
  entry,
  zone,
  position,
  total,
  completedRoll,
  immunities,
  damageProficiencyModifiers,
  longRestPlanning,
  extraControls,
  tag,
  onExecute,
  onStateChange,
  onShapeshifterFeatureChange,
  onShapeshifterReturn,
}: {
  language: Language;
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  entry: { instance: CharacterCardInstance; card: ResolvedCard };
  zone: SheetCardZone;
  /** 1-based position of the card in its carousel, and the carousel's size. */
  position: number;
  total: number;
  completedRoll?: CardCompletedRollResult;
  immunities: ReturnType<
    typeof import("@/lib/card-runtime").deriveActiveCardDamageImmunities
  >;
  damageProficiencyModifiers: ReturnType<
    typeof import("@/lib/card-runtime").deriveActiveCardDamageProficiencyModifiers
  >;
  longRestPlanning: boolean;
  /** Controls a host adds to this card (Beastform on the Druid card). */
  extraControls?: ReactNode;
  /** Mark shown at the card's corner (extra). */
  tag?: string;
  onExecute: (input: ExecuteCardActionInput) => void;
  onStateChange: CharacterCardsCommands["changeState"];
  onShapeshifterFeatureChange?: CharacterCardsCommands["changeShapeshifterFeature"];
  onShapeshifterReturn?: CharacterCardsCommands["returnToOriginalForm"];
}) {
  const { instance, card } = entry;
  const [open, setOpen] = useState<OpenModule | null>(null);
  const inactive = zone === "vault";
  const isPermanentVaultCard =
    card.family === "domain" && card.loadoutPolicy.vaultPermanent;
  const mixedAncestry = isMixedAncestryInstance(instance);
  const ancestry = cards.find(
    (candidate) =>
      candidate.location.kind === "always" &&
      (candidate.composition?.kind === "mixedAncestry" ||
        candidate.definitionId.startsWith("ancestry.")),
  );
  const activeAncestryFeatures = instance.definitionId.startsWith("ancestry.")
    ? new Set(
        resolveEffectiveCardFeatures(instance).map(({ feature }) => feature.id),
      )
    : null;
  const originalAncestryFeatures = mixedAncestry
    ? resolveOriginalCardFeatures(instance)
    : [];
  const assumedForm = instance.shapeshifterFeature
    ? getCard(
        instance.shapeshifterFeature.definitionId,
        resourceLanguage(language),
      )
    : undefined;
  const armorUnequipped = !character.equipment.some(
    (item) => item.equippedSlot === "armor",
  );

  const eyebrow =
    card.family === "domain"
      ? `${t(domainCopy[card.domain], language)} · ${t(domainCardTypeCopy[card.cardType], language)}`
      : card.family === "transformation"
        ? t(copy.transformationCategory, language)
        : t(cardFamilyCopy[card.family], language);
  const place = `${position}/${total}`;
  const footer =
    card.family === "domain"
      ? [
          inactive
            ? t(isPermanentVaultCard ? copy.permanent : copy.vault, language)
            : undefined,
          t(copy.footerLevel, language).replace("{level}", String(card.level)),
          t(copy.footerRecall, language).replace(
            "{cost}",
            String(card.recallCost),
          ),
          place,
        ]
          .filter(Boolean)
          .join(" · ")
      : `${t(copy.footerAlways, language)} · ${place}`;

  // Labels follow the language the card is served in.
  const labels = cardLabeler(instance, language);

  /** `name` replaces the action's own name: one control for several actions. */
  const actionLabel = (
    feature: CardFeatureDefinition,
    action: CardActionDefinition,
    plainName: string = labels.action(feature.id, action.id),
  ) => {
    const name = rollsSpellcastAttack(feature, action)
      ? `${plainName} ${t(attackSuffix, language)}`
      : plainName;
    const cost = fixedActionCosts(feature, action)
      .map((item) => `${item.amount} ${t(costLabel[item.resource], language)}`)
      .join(" + ");
    return cost ? `${name} · ${cost}` : name;
  };

  const body: ReactNode[] = [];
  const controls: ReactNode[] = [];
  const uses: ReactNode[] = [];
  // With several limited uses on one card, each is named beside its window.
  const usageStates = card.features
    .flatMap((feature) => feature.states)
    .filter((state) => state.kind === "usage");
  const usageStateCount = usageStates.length;
  // Several uses with the same window: the window is stated once, above them,
  // so each row is only a name and its boxes.
  const sharedUsePeriod =
    usageStateCount > 1 &&
    usageStates.every((state) => state.refresh === usageStates[0].refresh)
      ? usageStates[0].refresh
      : undefined;
  if (sharedUsePeriod) {
    uses.push(
      <span
        key="shared-use-period"
        data-card-use-period
        className="font-display text-[10px] font-bold uppercase leading-tight tracking-[0.12em] text-gold"
      >
        {t(usePeriodCopy[sharedUsePeriod], language)}
      </span>,
    );
  }

  if (card.family === "transformation") {
    body.push(
      <div key="transformation" className="flex flex-col gap-2">
        {card.content.description ? <p>{card.content.description}</p> : null}
        {card.content.guide ? (
          <details className="rounded-lg border border-edge px-2.5">
            <summary className="flex min-h-11 cursor-pointer items-center text-bone focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright">
              {t(copy.rulesStory, language)}
            </summary>
            <div className="info-prose pb-2">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{card.content.guide}</ReactMarkdown>
            </div>
          </details>
        ) : null}
        <p className="text-xs text-mist">
          Daggerheart SRD 2.0 · Transformations
        </p>
      </div>,
    );
  }
  // A tracker that declares what holding none means says so while it is empty.
  for (const feature of card.features) {
    for (const state of feature.states) {
      if (state.kind !== "counter" && state.kind !== "tokens") continue;
      const held = instance.states[`${feature.id}.${state.id}`];
      if (
        state.whenEmpty !== "rollDisadvantage" ||
        held?.kind !== state.kind ||
        held.value > (state.minimum ?? 0)
      ) {
        continue;
      }
      body.push(
        <p
          key={`empty-${feature.id}-${state.id}`}
          role="status"
          className={statusClass(true)}
        >
          {t(copy.emptyRollDisadvantage, language).replace(
            "{name}",
            labels.state(feature.id, state),
          )}
        </p>,
      );
    }
  }
  if (mixedAncestry) {
    body.push(
      <div key="mixed" className={statusClass(false)}>
        <p className="font-display text-[10px] font-bold uppercase tracking-[0.12em] text-gold">
          {t(
            instance.shapeshifterFeature
              ? copy.originalMixedSources
              : copy.mixedSources,
            language,
          )}
        </p>
        <p>
          {t(copy.topFeature, language)}:{" "}
          {card.content.details?.topSourceName ??
            getCard(
              instance.composition.top.definitionId,
              resourceLanguage(language),
            )?.content.name ??
            instance.composition.top.definitionId}
        </p>
        <p>
          {t(copy.bottomFeature, language)}:{" "}
          {card.content.details?.bottomSourceName ??
            getCard(
              instance.composition.bottom.definitionId,
              resourceLanguage(language),
            )?.content.name ??
            instance.composition.bottom.definitionId}
        </p>
      </div>,
    );
  }
  if (
    swapsAncestryFeature(instance.definitionId) &&
    ancestry &&
    onShapeshifterFeatureChange &&
    onShapeshifterReturn
  ) {
    controls.push(
      <div key="change-shape" className="flex-[1_1_100%]">
        <ChangeShapeControl
          language={language}
          originalAncestry={character.ancestry}
          current={ancestry.shapeshifterFeature ?? null}
          onAssume={onShapeshifterFeatureChange}
          onReturn={onShapeshifterReturn}
        />
      </div>,
    );
  }

  card.features.forEach((feature, featureIndex) => {
    const featureActive =
      !activeAncestryFeatures || activeAncestryFeatures.has(feature.id);
    const content = card.content.features[featureIndex];
    const originalPosition = originalAncestryFeatures.find(
      (original) => original.feature.id === feature.id,
    )?.position;
    const isAssumedFeature =
      instance.shapeshifterFeature?.featureId === feature.id;
    const featureName = content?.name ?? feature.id;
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
    const declaresDamageProficiency = feature.mechanics.some(
      (mechanic) => mechanic.kind === "damageProficiencyModifier",
    );
    const activeDamageProficiency = damageProficiencyModifiers.find(
      (modifier) =>
        modifier.source.instanceId === instance.id &&
        modifier.source.featureId === feature.id,
    );

    body.push(
      <section key={feature.id} className="flex flex-col gap-1.5">
        {featureName !== card.content.name ? (
          <h4 className="font-semibold text-bone">{featureName}</h4>
        ) : null}
        <RulesText>{content?.rulesText}</RulesText>
        <p className="flex flex-wrap gap-x-2 font-display text-[10px] font-bold uppercase tracking-[0.12em] text-mist">
          <span>{t(coverageCopy[feature.mechanicalCoverage], language)}</span>
          {originalPosition ? (
            <span>
              {t(
                originalPosition === "top"
                  ? copy.topFeature
                  : copy.bottomFeature,
                language,
              )}
            </span>
          ) : null}
          {isAssumedFeature ? (
            <span className="text-gold">
              {t(copy.shapeshifterAssumed, language).replace(
                "{ancestry}",
                assumedForm?.content.name ?? "",
              )}
            </span>
          ) : null}
        </p>
        {!featureActive ? (
          <p className="text-xs text-gold">
            {t(copy.shapeshifterInactive, language)}
          </p>
        ) : null}
        {featureImmunities.map((immunity) => (
          <p
            key={immunity.source.mechanicId}
            role="status"
            className={statusClass(true)}
          >
            {t(copy.immunityActive, language).replace(
              "{type}",
              labels.damageType(immunity.damageType),
            )}
          </p>
        ))}
        {hasArmorUnequippedBenefits ? (
          <p role="status" className={statusClass(armorUnequipped)}>
            {t(
              armorUnequipped ? copy.bareBonesActive : copy.bareBonesInactive,
              language,
            )}
          </p>
        ) : null}
        {declaresDamageProficiency ? (
          <p
            role="status"
            className={statusClass(activeDamageProficiency !== undefined)}
          >
            {activeDamageProficiency
              ? t(copy.damageProficiencyActive, language).replace(
                  "{value}",
                  String(activeDamageProficiency.value),
                )
              : t(copy.damageProficiencyInactive, language)}
          </p>
        ) : null}
      </section>,
    );

    if (!featureActive) return;

    // A two-position state is one switch; the actions it replaces are not
    // offered again as buttons.
    // With a roll made in the app, an action that rerolls or adds dice
    // changes that roll: it is offered, and it opens its module.
    const rollLinked = completedRoll?.characterId === character.id;
    const switches = resolveFeatureSwitches(feature, { rollLinked });
    if (!inactive) {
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
      // Options that each spend their own use are one control: pick and apply.
      if (switches.useChoiceActionIds.length > 0) {
        const title = labels.featureName(feature.id);
        const actions = feature.actions.filter((action) =>
          switches.useChoiceActionIds.includes(action.id),
        );
        controls.push(
          <CardActionButton
            key={`${feature.id}.use-choice`}
            onClick={() => setOpen({ kind: "useChoice", feature, actions, title })}
          >
            {title} <span aria-hidden="true">›</span>
          </CardActionButton>,
        );
      }
      for (const action of visibleActions) {
        const key = `${feature.id}.${action.id}`;
        // One control standing for several actions is named after the feature.
        const name = switches.mergedActionIds.has(action.id)
          ? labels.featureName(feature.id)
          : undefined;
        if (!isOneStepAction(feature, action, { rollLinked })) {
          controls.push(
            <CardActionButton
              key={key}
              onClick={() =>
                setOpen({ kind: "action", feature, action, title: name })
              }
            >
              {actionLabel(feature, action, name)} <span aria-hidden="true">›</span>
            </CardActionButton>,
          );
          continue;
        }
        const input: ExecuteCardActionInput = {
          character,
          cards,
          sourceInstanceId: instance.id,
          featureId: feature.id,
          actionId: action.id,
          selectedDice: [],
          selections: {},
          inputs: {},
        };
        const availability = getCardActionAvailability(input);
        controls.push(
          <CardActionButton
            key={key}
            variant={fixedActionCosts(feature, action).length > 0 ? "cost" : "plain"}
            disabledReason={
              availability.available
                ? undefined
                : cardActionErrorText(availability.reason, language, {
                    condition: availability.condition,
                    feature,
                    card: instance,
                  })
            }
            onClick={() => onExecute(input)}
          >
            {actionLabel(feature, action, name)}
          </CardActionButton>,
        );
      }
    }

    // States changed in a floating module: the card shows what is chosen and
    // one button that opens them together.
    const moduleStates = feature.states.filter(
      (state) =>
        state.control === "module" &&
        instance.states[`${feature.id}.${state.id}`]?.kind === "mode",
    );
    if (moduleStates.length > 0) {
      const featureName = labels.featureName(feature.id);
      controls.push(
        <CardStateBox
          key={`${feature.id}.module-states`}
          label={
            <span data-card-module-states={feature.id} className="flex flex-col gap-0.5">
              {moduleStates.map((state) => {
                const held = instance.states[`${feature.id}.${state.id}`];
                return (
                  <span key={state.id}>
                    {labels.state(feature.id, state)}:{" "}
                    <span className="text-bone">
                      {held?.kind === "mode"
                        ? labels.option(feature.id, state.id, held.value)
                        : "—"}
                    </span>
                  </span>
                );
              })}
            </span>
          }
        >
          {inactive ? null : (
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() =>
                setOpen({ kind: "modes", feature, states: moduleStates, title: featureName })
              }
              className="min-h-9 rounded-lg border border-gold-dim pointer-coarse:min-h-11 px-2.5 text-sm text-gold-bright hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
            >
              {t(copy.changeChoice, language)}{" "}
              <span aria-hidden="true">›</span>
            </button>
          )}
        </CardStateBox>,
      );
    }

    for (const state of feature.states) {
      const key = `${feature.id}.${state.id}`;
      const value = instance.states[key];
      if (!value) continue;
      // Changed in a module of its own, not on the card face.
      if (state.control !== undefined) continue;
      // A permanent choice is changed in a floating module from its card.
      if (
        (state.kind === "multiSelect" && value.kind === "multiSelect") ||
        (state.kind === "experienceBonus" && value.kind === "experienceBonus")
      ) {
        const editable = !inactive || isPermanentVaultCard;
        const chosen =
          state.kind === "experienceBonus" && value.kind === "experienceBonus"
            ? experienceBonusSummary(state, value.experienceIds, character)
            : value.kind === "multiSelect"
              ? value.values
                  .map((option) => labels.option(feature.id, state.id, option))
                  .join(" · ")
              : "";
        controls.push(
          <CardStateBox key={key} label={`${labels.state(feature.id, state)}: ${chosen || "—"}`}>
            {editable ? (
              <button
                type="button"
                onClick={() => setOpen({ kind: "choice", feature, state })}
                className="min-h-9 rounded-lg border border-gold-dim pointer-coarse:min-h-11 px-2.5 text-sm text-gold-bright hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
              >
                {t(copy.changeChoice, language)}{" "}
                <span aria-hidden="true">›</span>
              </button>
            ) : null}
          </CardStateBox>,
        );
        continue;
      }
      // A limited use is a row of check boxes at the top right of the card.
      (state.kind === "usage" ? uses : controls).push(
        <CardStateControl
          key={key}
          language={language}
          character={character}
          cards={cards}
          state={state}
          source={instance}
          feature={feature}
          value={value}
          showUseLabel={usageStateCount > 1}
          showUsePeriod={sharedUsePeriod === undefined}
          usageLimit={
            state.kind === "usage"
              ? resolveCardUsageLimit(character, cards, instance, feature, state)
              : undefined
          }
          readOnly={inactive}
          longRestWindowOpen={longRestPlanning}
          activation={
            inactive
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
            inactive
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
            onStateChange(instance.id, feature.id, state.id, operation, nextValue)
          }
        />,
      );
    }

    if (!inactive) {
      const summaryMechanic = feature.mechanics.find(
        (mechanic): mechanic is Extract<CardMechanic, { kind: "roll" }> =>
          mechanic.kind === "roll" && mechanic.summaryStateId !== undefined,
      );
      if (
        summaryMechanic &&
        completedRoll?.characterId === character.id &&
        completedRoll.source?.instanceId === instance.id &&
        completedRoll.source.featureId === feature.id &&
        completedRoll.source.mechanicId === summaryMechanic.id &&
        completedRoll.summaryValue !== undefined
      ) {
        const stateId = summaryMechanic.summaryStateId!;
        const summaryValue = completedRoll.summaryValue;
        controls.push(
          <CardActionButton
            key={`${feature.id}.summary`}
            onClick={() =>
              onStateChange(instance.id, feature.id, stateId, "set", summaryValue)
            }
          >
            {t(copy.applyRollSummary, language)
              .replace(
                "{state}",
                labels.state(
                  feature.id,
                  feature.states.find((state) => state.id === stateId) ?? {
                    id: stateId,
                    label: humanizeId(stateId),
                  },
                ),
              )
              .replace("{value}", String(summaryValue))}
          </CardActionButton>,
        );
      }
    }
  });

  if (extraControls) controls.push(extraControls);

  return (
    <>
      <SheetCard
        name={card.content.name}
        englishName={card.englishName}
        eyebrow={eyebrow}
        watermark={watermarkForDomain(
          card.family === "domain" ? card.domain : undefined,
        )}
        tag={tag}
        footer={footer}
        controls={controls.length > 0 ? controls : undefined}
        uses={uses.length > 0 ? uses : undefined}
      >
        <div className="flex flex-col gap-3 whitespace-pre-line">{body}</div>
      </SheetCard>
      {open?.kind === "action" ? (
        <FloatingModule
          eyebrow={card.content.name}
          title={open.title ?? labels.action(open.feature.id, open.action.id)}
          closeLabel={t(copy.moduleClose, language)}
          onClose={() => setOpen(null)}
        >
          <CardActionControl
            language={language}
            character={character}
            cards={cards}
            instance={instance}
            feature={open.feature}
            action={open.action}
            completedRoll={completedRoll}
            onExecute={(input) => {
              onExecute(input);
              setOpen(null);
            }}
          />
        </FloatingModule>
      ) : null}
      {open?.kind === "useChoice" ? (
        <FloatingModule
          eyebrow={card.content.name}
          title={open.title}
          closeLabel={t(copy.moduleClose, language)}
          onClose={() => setOpen(null)}
        >
          <CardActionChoice
            language={language}
            character={character}
            cards={cards}
            instance={instance}
            feature={open.feature}
            actions={open.actions}
            onExecute={(input) => {
              onExecute(input);
              setOpen(null);
            }}
          />
        </FloatingModule>
      ) : null}
      {open?.kind === "modes" ? (
        <FloatingModule
          eyebrow={card.content.name}
          title={open.title}
          closeLabel={t(copy.moduleClose, language)}
          onClose={() => setOpen(null)}
        >
          <div className="flex flex-col gap-2">
            {open.states.map((state) => (
              <CardStateControl
                key={state.id}
                language={language}
                character={character}
                cards={cards}
                state={state}
                source={instance}
                feature={open.feature}
                value={instance.states[`${open.feature.id}.${state.id}`]}
                readOnly={false}
                longRestWindowOpen={longRestPlanning}
                onChange={(operation, nextValue) =>
                  onStateChange(
                    instance.id,
                    open.feature.id,
                    state.id,
                    operation,
                    nextValue,
                  )
                }
              />
            ))}
          </div>
        </FloatingModule>
      ) : null}
      {open?.kind === "choice" ? (
        <FloatingModule
          eyebrow={card.content.name}
          title={labels.state(open.feature.id, open.state)}
          closeLabel={t(copy.moduleClose, language)}
          onClose={() => setOpen(null)}
        >
          <div className="flex flex-wrap">
            <CardStateControl
              language={language}
              character={character}
              cards={cards}
              state={open.state}
              source={instance}
              feature={open.feature}
              value={instance.states[`${open.feature.id}.${open.state.id}`]}
              readOnly={false}
              longRestWindowOpen={longRestPlanning}
              onChange={(operation, nextValue) =>
                onStateChange(
                  instance.id,
                  open.feature.id,
                  open.state.id,
                  operation,
                  nextValue,
                )
              }
            />
          </div>
        </FloatingModule>
      ) : null}
    </>
  );
}

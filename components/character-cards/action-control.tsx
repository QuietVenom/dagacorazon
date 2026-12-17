"use client";

import { useState } from "react";
import type { Language } from "@/lib/i18n-core";
import { resourceLanguage, t } from "@/lib/i18n-core";
import {
  evaluateCardNumericExpression,
  getCardActionAvailability,
  resolveAvailableSpellcastTraits,
  resolveCardDiceSize,
  resolveCardRollDiceCount,
  resolveCardRollModifier,
  resolveHighestAvailableSpellcastTraitValue,
  resolveWhenCharacterContextAvailable,
  type CardCompletedRollResult,
  type CharacterCardInstance,
  type ExecuteCardActionInput,
} from "@/lib/card-runtime";
import type {
  CardActionDefinition,
  CardFeatureDefinition,
  CardMechanic,
} from "@/lib/card-types";
import type { PlayerCharacterSheet } from "@/lib/player-character";
import { getCard } from "@/lib/card-catalog";
import { spellcastAttackLabel } from "@/lib/game-terms";
import { cardActionErrorText } from "@/lib/card-ui";
import { copy } from "@/components/character-cards/copy";
import { cardOptionName } from "@/components/ui/card-english-name";
import { cardLabeler } from "@/lib/card-labeler";
import {
  NumberField,
  TraitsNeededNotice,
} from "@/components/character-cards/controls";

export function CardActionControl({
  language,
  character,
  cards,
  instance,
  feature,
  action,
  completedRoll,
  onExecute,
}: {
  language: Language;
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  instance: CharacterCardInstance;
  feature: CardFeatureDefinition;
  action: CardActionDefinition;
  completedRoll?: CardCompletedRollResult;
  onExecute: (input: ExecuteCardActionInput) => void;
}) {
  // TODO(player-sheet-card-interactions): reset or re-clamp transient values after
  // unrelated persisted-state changes in the integrated gameplay Character Sheet.
  const [inputs, setInputs] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      (action.inputs ?? []).map((input) => [input.id, input.default]),
    ),
  );
  const [alternativeId, setAlternativeId] = useState(
    action.alternatives?.[0]?.id,
  );
  // An action that takes several alternatives: the ones picked, none twice.
  const takesSeveral = action.alternativeChoice === "several";
  const [alternativeIds, setAlternativeIds] = useState<string[]>(() =>
    action.alternatives?.[0] ? [action.alternatives[0].id] : [],
  );
  const availableSpellcastTraits = resolveAvailableSpellcastTraits(character, cards);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [selectedDice, setSelectedDice] = useState<number[]>([]);
  const characterRoll =
    completedRoll?.characterId === character.id &&
    (!action.completedRollSourceActionId ||
      completedRoll.source?.actionId === action.completedRollSourceActionId)
      ? completedRoll
      : undefined;
  const matchingRoll =
    action.trigger.kind === "roll" &&
    characterRoll?.rollType === action.trigger.rollType
      ? characterRoll
      : action.trigger.kind === "attack" &&
          characterRoll?.rollType === "duality"
        ? characterRoll
        : undefined;
  const trigger =
    action.trigger.kind === "roll" && matchingRoll
      ? {
          id: matchingRoll.id,
          kind: "roll" as const,
          rollType: action.trigger.rollType,
          timing: action.trigger.timing,
        }
      : undefined;
  const actionMechanicIds = new Set(
    [
      ...action.steps,
      ...(action.alternatives ?? []).flatMap(
        (alternative) => alternative.steps,
      ),
    ].map((step) => step.mechanicId),
  );
  const spentInputIds = new Set(
    feature.mechanics.flatMap((mechanic) =>
      actionMechanicIds.has(mechanic.id) &&
      mechanic.kind === "state" &&
      mechanic.operation === "spend" &&
      mechanic.amount?.kind === "reference" &&
      mechanic.amount.source === "actionInput" &&
      mechanic.amount.inputId
        ? [mechanic.amount.inputId]
        : [],
    ),
  );
  const needsSpellcastTrait = feature.mechanics.some(
    (mechanic) =>
      mechanic.kind === "roll" &&
      mechanic.trait === "spellcast" &&
      actionMechanicIds.has(mechanic.id),
  );
  // Only the rolls of the chosen alternative: the others will not be requested.
  const chosenMechanicIds = new Set(
    [
      ...action.steps,
      ...(action.alternatives ?? [])
        .filter((alternative) =>
          takesSeveral
            ? alternativeIds.includes(alternative.id)
            : alternative.id === alternativeId,
        )
        .flatMap((alternative) => alternative.steps),
    ].map((step) => step.mechanicId),
  );
  const actionRolls = feature.mechanics.filter(
    (mechanic): mechanic is Extract<CardMechanic, { kind: "roll" }> =>
      mechanic.kind === "roll" && chosenMechanicIds.has(mechanic.id),
  );
  const actionExternalAmounts = feature.mechanics.filter(
    (mechanic): mechanic is Extract<CardMechanic, { kind: "external" }> =>
      mechanic.kind === "external" &&
      mechanic.amount !== undefined &&
      actionMechanicIds.has(mechanic.id),
  );
  const selectedDieTransform = feature.mechanics.find(
    (
      mechanic,
    ): mechanic is Extract<CardMechanic, { kind: "rollTransform" }> =>
      mechanic.kind === "rollTransform" &&
      actionMechanicIds.has(mechanic.id) &&
      (mechanic.operation === "rerollSelected" ||
        mechanic.operation === "doubleSelected"),
  );
  // What the chosen card yields, read from the steps whose amount is that
  // card's level, so the player sees it before applying the action.
  const selectedCardBenefits = (selectionId: string): string[] => {
    if (!selections[selectionId]) return [];
    const usesLevel = (expression: { kind: string; source?: string; selectionId?: string } | undefined) =>
      expression?.kind === "reference" &&
      expression.source === "selectedCardLevel" &&
      expression.selectionId === selectionId;
    const benefitContext = { character, cards, source: instance, feature, inputs, selections };
    const resourceLabel = {
      hope: copy.chipHope,
      stress: copy.chipStress,
      hp: copy.chipHp,
      armorSlots: copy.chipArmorSlots,
    } as const;
    return feature.mechanics.flatMap((mechanic) => {
      if (!chosenMechanicIds.has(mechanic.id)) return [];
      if (mechanic.kind === "resource" && usesLevel(mechanic.amount)) {
        const amount = resolveWhenCharacterContextAvailable(() =>
          evaluateCardNumericExpression(mechanic.amount, benefitContext),
        );
        if (amount === undefined) return [];
        const sign = mechanic.operation === "gain" ? "+" : "";
        return [`${sign}${amount} ${t(resourceLabel[mechanic.resource], language)}`];
      }
      if (
        mechanic.kind === "rollModifier" &&
        mechanic.rollType === "damage" &&
        usesLevel(mechanic.value)
      ) {
        const amount = resolveWhenCharacterContextAvailable(() =>
          evaluateCardNumericExpression(mechanic.value, benefitContext),
        );
        if (amount === undefined) return [];
        return [t(copy.selectedCardDamage, language).replace("{n}", String(amount))];
      }
      return [];
    });
  };
  const input: ExecuteCardActionInput = {
    character,
    cards,
    sourceInstanceId: instance.id,
    featureId: feature.id,
    actionId: action.id,
    trigger,
    completedRoll: matchingRoll,
    selectedDice,
    alternativeId: takesSeveral ? undefined : alternativeId,
    alternativeIds: takesSeveral ? alternativeIds : undefined,
    selections,
    inputs,
  };
  const availability = getCardActionAvailability(input);
  // What is missing is named: an Experience, not a card.
  const missingExperience =
    !availability.available &&
    availability.reason === "invalid-selection" &&
    action.selections.some(
      (selection) => selection.kind === "experience" && !selections[selection.id],
    );
  const unavailableText = availability.available
    ? undefined
    : missingExperience
      ? t(copy.chooseExperience, language)
      : takesSeveral && alternativeIds.length === 0
        ? t(copy.chooseOption, language)
        : cardActionErrorText(availability.reason, language, {
          condition: availability.condition,
          feature,
          card: instance,
        });
  const context = { character, cards, source: instance, feature, inputs };
  // Labels follow the language the card is served in.
  const labels = cardLabeler(instance, language);
  const availabilityId = `${instance.id}-${feature.id}-${action.id}-availability`;

  return (
    <fieldset className="rounded-lg border border-edge bg-field/70 p-3">
      <legend className="px-1 font-display text-[10px] font-bold uppercase tracking-wider text-gold">
        {labels.action(feature.id, action.id)}
      </legend>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {actionRolls.map((roll) => {
          const count = resolveWhenCharacterContextAvailable(() =>
            resolveCardRollDiceCount({
              character,
              cards,
              source: instance,
              feature,
              mechanic: roll,
              inputs,
            }),
          );
          // The same total the dice interface receives: the roll's own
          // modifier, what its kind receives, and its trait. With several
          // Spellcast sources or a free trait, the one that arrives chosen.
          const modifier = resolveWhenCharacterContextAvailable(() => {
            const flat = resolveCardRollModifier(roll, context);
            const picked = flat.traitChoices
              ? Math.max(...flat.traitChoices.map((choice) => choice.value))
              : roll.trait === "spellcast"
                ? resolveHighestAvailableSpellcastTraitValue(character, cards)
                : 0;
            return flat.modifier + picked;
          });
          if (count === undefined || modifier === undefined) {
            return (
              <div
                key={roll.id}
                className="rounded border border-edge bg-field/60 px-3 py-2 text-xs text-mist"
              >
                <strong>{labels.rollType(roll.rollType)}</strong>
                <TraitsNeededNotice
                  language={language}
                  characterId={character.id}
                />
              </div>
            );
          }
          const die = roll.dice
            ? resolveCardDiceSize(roll.dice, character, cards)
            : undefined;
          const flat = modifier > 0 ? `+${modifier}` : modifier < 0 ? `${modifier}` : "";
          const expression = roll.dice
            ? `${count}d${die}${flat}`
            : `d12 + d12${flat ? ` ${flat}` : ""}`;
          const kind =
            roll.rollType === "spellcast" && roll.attack
              ? t(spellcastAttackLabel, language)
              : labels.rollType(roll.rollType);
          return (
            <p
              key={roll.id}
              className="rounded border border-gold-dim/50 bg-gold/5 px-3 py-2 text-xs text-gold"
            >
              <strong>{kind}</strong> · {expression}
              {roll.difficulty !== undefined
                ? ` · ${labels.term("difficulty")} ${roll.difficulty}`
                : ""}
            </p>
          );
        })}
        {actionExternalAmounts.map((mechanic) => (
          <p
            key={mechanic.id}
            className="rounded border border-gold-dim/50 bg-gold/5 px-3 py-2 text-xs text-gold"
          >
            <strong>{labels.effect(feature.id, mechanic.effect)}</strong> ·{" "}
            {resolveWhenCharacterContextAvailable(() =>
              evaluateCardNumericExpression(mechanic.amount!, context),
            ) ?? (
              <TraitsNeededNotice
                language={language}
                characterId={character.id}
              />
            )}
          </p>
        ))}
        {(action.inputs ?? []).map((declared) => {
          const range = resolveWhenCharacterContextAvailable(() => ({
            minimum: evaluateCardNumericExpression(declared.minimum, context),
            maximum: evaluateCardNumericExpression(declared.maximum, context),
          }));
          if (!range) {
            return (
              <div key={declared.id}>
                <NumberField
                  label={labels.input(feature.id, action.id, declared)}
                  value={inputs[declared.id] ?? declared.default}
                  disabled
                  onChange={() => {}}
                />
                <TraitsNeededNotice
                  language={language}
                  characterId={character.id}
                />
              </div>
            );
          }
          const { minimum, maximum } = range;
          const unavailable = maximum < minimum;
          return (
            <NumberField
              key={declared.id}
              label={`${labels.input(feature.id, action.id, declared)} · ${unavailable ? t(copy.inputNoneAvailable, labels.language) : `${minimum}–${maximum}`}`}
              value={
                unavailable
                  ? 0
                  : (inputs[declared.id] ?? declared.default)
              }
              minimum={minimum}
              maximum={maximum}
              disabled={unavailable}
              onChange={(value) =>
                setInputs((current) => ({
                  ...current,
                  [declared.id]: value,
                }))
              }
            />
          );
        })}
        {needsSpellcastTrait && availableSpellcastTraits.length > 1 ? (
          <p className="text-xs text-mist sm:col-span-2">
            {t(copy.spellcastSourceAtRoll, language)}
          </p>
        ) : null}
        {action.alternatives ? (
          <div className="sm:col-span-2">
            <div className="flex flex-wrap gap-2">
              {action.alternatives.map((alternative) => (
                <label
                  key={alternative.id}
                  className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-edge px-3 py-2 text-sm text-bone has-checked:border-gold"
                >
                  {takesSeveral ? (
                    <input
                      type="checkbox"
                      value={alternative.id}
                      checked={alternativeIds.includes(alternative.id)}
                      onChange={() =>
                        setAlternativeIds((current) =>
                          current.includes(alternative.id)
                            ? current.filter((id) => id !== alternative.id)
                            : [...current, alternative.id],
                        )
                      }
                    />
                  ) : (
                    <input
                      type="radio"
                      name={`${instance.id}-${action.id}-alternative`}
                      value={alternative.id}
                      checked={alternativeId === alternative.id}
                      onChange={() => setAlternativeId(alternative.id)}
                    />
                  )}
                  {labels.alternative(feature.id, action.id, alternative)}
                </label>
              ))}
            </div>
          </div>
        ) : null}
        {action.selections.map((selection) => {
          const benefits = selectedCardBenefits(selection.id);
          return (
          <div key={selection.id} className="sm:col-span-2">
          <label className="block text-xs text-mist">
            {t(selection.kind === "experience" ? copy.selectExperience : copy.selectCard, language)}
            <select
              className="mt-1 min-h-11 w-full rounded-lg border border-edge bg-ink px-3 text-bone"
              value={selections[selection.id] ?? ""}
              onChange={(event) =>
                setSelections((current) => ({
                  ...current,
                  [selection.id]: event.target.value,
                }))
              }
            >
              <option value="">—</option>
              {selection.kind === "experience"
                ? character.experiences.map((experience) => (
                    <option key={experience.id} value={experience.id}>
                      {`${experience.name} ${experience.modifier >= 0 ? "+" : "−"}${Math.abs(experience.modifier)}`}
                    </option>
                  ))
                : cards
                .filter(
                  (card) =>
                    card.location.kind === "domain" &&
                    card.location.zone === selection.zone,
                )
                .map((card) => {
                  const resolved = getCard(card.definitionId, resourceLanguage(language));
                  const level =
                    resolved?.family === "domain"
                      ? ` · ${t(copy.selectedCardLevel, language).replace("{level}", String(resolved.level))}`
                      : "";
                  return (
                    <option key={card.id} value={card.id}>
                      {(resolved ? cardOptionName(resolved) : card.definitionId) + level}
                    </option>
                  );
                })}
            </select>
          </label>
          {benefits.length > 0 ? (
            <p
              aria-live="polite"
              data-selected-card-benefit
              className="mt-2 font-display text-sm font-bold text-gold"
            >
              {benefits.join(" · ")}
            </p>
          ) : null}
          </div>
          );
        })}
        {selectedDieTransform && matchingRoll ? (
          <fieldset className="sm:col-span-2">
            <legend className="text-xs text-mist">
              {t(copy.eligibleDice, language)}
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {matchingRoll.dice.map((die, index) => {
                const eligible =
                  selectedDieTransform.eligibleFaces?.includes(die.value) ??
                  true;
                return (
                  <label
                    key={`${matchingRoll.id}-${index}`}
                    className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm ${eligible ? "cursor-pointer border-edge text-bone has-checked:border-gold" : "cursor-not-allowed border-edge/50 text-mist opacity-50"}`}
                  >
                    <input
                      type="checkbox"
                      disabled={!eligible}
                      checked={selectedDice.includes(index)}
                      onChange={() =>
                        setSelectedDice((current) =>
                          current.includes(index)
                            ? current.filter((item) => item !== index)
                            : [...current, index],
                        )
                      }
                    />
                    d{die.sides}: {die.value}
                    {eligible ? "" : " · ineligible"}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ) : null}
      </div>
      <button
        type="button"
        disabled={!availability.available}
        aria-describedby={
          availability.available ? undefined : availabilityId
        }
        title={unavailableText}
        onClick={() => {
          onExecute(input);
          if (selectedDieTransform) setSelectedDice([]);
          if (spentInputIds.size > 0) {
            setInputs((current) =>
              Object.fromEntries(
                (action.inputs ?? []).map((declared) => [
                  declared.id,
                  spentInputIds.has(declared.id)
                    ? 0
                    : (current[declared.id] ?? declared.default),
                ]),
              ),
            );
          }
        }}
        className="mt-3 min-h-11 rounded-lg border border-gold-dim bg-gold/10 px-4 py-2 font-display text-[10px] font-bold uppercase tracking-wider text-gold hover:bg-gold/20 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {t(copy.execute, language)}
      </button>
      {!availability.available ? (
        <p
          id={availabilityId}
          className="mt-2 text-xs text-fear-bright"
          role="status"
        >
          {unavailableText}
        </p>
      ) : null}
    </fieldset>
  );
}

/**
 * Several actions of one feature that each spend their own limited use,
 * offered as one choice: the player picks an option and applies it.
 */
export function CardActionChoice({
  language,
  character,
  cards,
  instance,
  feature,
  actions,
  onExecute,
}: {
  language: Language;
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  instance: CharacterCardInstance;
  feature: CardFeatureDefinition;
  actions: readonly CardActionDefinition[];
  onExecute: (input: ExecuteCardActionInput) => void;
}) {
  const labels = cardLabeler(instance, language);
  const options = actions.map((action) => {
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
    return {
      action,
      input,
      label: (() => {
        const use = feature.states.find((state) => state.id === action.usageStateId);
        return use ? labels.state(feature.id, use) : labels.action(feature.id, action.id);
      })(),
      reason: availability.available
        ? undefined
        : cardActionErrorText(availability.reason, language, {
            condition: availability.condition,
            feature,
            card: instance,
          }),
    };
  });
  const [chosenId, setChosenId] = useState(
    () => (options.find((option) => !option.reason) ?? options[0])?.action.id,
  );
  const chosen = options.find((option) => option.action.id === chosenId);
  const reasonId = `${instance.id}-${feature.id}-choice-reason`;
  return (
    <fieldset className="rounded-lg border border-edge bg-field/70 p-3">
      <legend className="px-1 font-display text-[10px] font-bold uppercase tracking-wider text-gold">
        {t(copy.chooseOne, language)}
      </legend>
      <div className="mt-2 flex flex-col gap-2">
        {options.map((option) => (
          <label
            key={option.action.id}
            className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-edge px-3 py-2 text-sm has-checked:border-gold ${
              option.reason ? "text-ash" : "text-bone"
            }`}
          >
            <input
              type="radio"
              name={`${instance.id}-${feature.id}-choice`}
              value={option.action.id}
              checked={chosenId === option.action.id}
              onChange={() => setChosenId(option.action.id)}
            />
            <span className="flex-1">{option.label}</span>
            {option.reason ? (
              <span className="text-xs text-ash">{t(copy.optionUsed, language)}</span>
            ) : null}
          </label>
        ))}
      </div>
      <button
        type="button"
        disabled={!chosen || chosen.reason !== undefined}
        aria-describedby={chosen?.reason ? reasonId : undefined}
        onClick={() => chosen && onExecute(chosen.input)}
        className="mt-3 min-h-11 rounded-lg border border-gold-dim bg-gold/10 px-4 py-2 font-display text-[10px] font-bold uppercase tracking-wider text-gold hover:bg-gold/20 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {t(copy.execute, language)}
      </button>
      {chosen?.reason ? (
        <p id={reasonId} className="mt-2 text-xs text-fear-bright" role="status">
          {chosen.reason}
        </p>
      ) : null}
    </fieldset>
  );
}

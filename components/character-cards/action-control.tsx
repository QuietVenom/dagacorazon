"use client";

import { useState } from "react";
import type { Language } from "@/lib/i18n-core";
import { t } from "@/lib/i18n-core";
import {
  evaluateCardNumericExpression,
  getCardActionAvailability,
  resolveAvailableSpellcastTraits,
  resolveCardDiceSize,
  resolveCardRollDiceCount,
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
import { cardActionErrorText } from "@/lib/card-ui";
import { copy, humanize } from "@/components/character-cards/copy";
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
      ...((action.alternatives ?? []).find(
        (alternative) => alternative.id === alternativeId,
      )?.steps ?? []),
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
  const input: ExecuteCardActionInput = {
    character,
    cards,
    sourceInstanceId: instance.id,
    featureId: feature.id,
    actionId: action.id,
    trigger,
    completedRoll: matchingRoll,
    selectedDice,
    alternativeId,
    selections,
    inputs,
  };
  const availability = getCardActionAvailability(input);
  const context = { character, cards, source: instance, feature, inputs };
  const availabilityId = `${instance.id}-${feature.id}-${action.id}-availability`;

  return (
    <fieldset className="rounded-lg border border-edge bg-field/70 p-3">
      <legend className="px-1 font-display text-[10px] font-bold uppercase tracking-wider text-gold">
        {humanize(action.id)}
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
          const modifier = roll.dice?.modifier
            ? resolveWhenCharacterContextAvailable(() =>
                evaluateCardNumericExpression(roll.dice!.modifier!, context),
              )
            : 0;
          if (count === undefined || modifier === undefined) {
            return (
              <div
                key={roll.id}
                className="rounded border border-edge bg-field/60 px-3 py-2 text-xs text-mist"
              >
                <strong>{humanize(`${roll.rollType}-roll`)}</strong>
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
          const expression = roll.dice
            ? `${count}d${die}${modifier > 0 ? `+${modifier}` : modifier < 0 ? modifier : ""}`
            : "d12 + d12";
          return (
            <p
              key={roll.id}
              className="rounded border border-gold-dim/50 bg-gold/5 px-3 py-2 text-xs text-gold"
            >
              <strong>{humanize(`${roll.rollType}-roll`)}</strong> ·{" "}
              {expression}
              {roll.difficulty !== undefined
                ? ` · Difficulty ${roll.difficulty}`
                : ""}
            </p>
          );
        })}
        {actionExternalAmounts.map((mechanic) => (
          <p
            key={mechanic.id}
            className="rounded border border-gold-dim/50 bg-gold/5 px-3 py-2 text-xs text-gold"
          >
            <strong>{humanize(mechanic.effect)}</strong> ·{" "}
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
                  label={declared.label}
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
              label={`${declared.label} · ${unavailable ? "0 available" : `${minimum}–${maximum}`}`}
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
                  <input
                    type="radio"
                    name={`${instance.id}-${action.id}-alternative`}
                    value={alternative.id}
                    checked={alternativeId === alternative.id}
                    onChange={() => setAlternativeId(alternative.id)}
                  />
                  {alternative.label}
                </label>
              ))}
            </div>
          </div>
        ) : null}
        {action.selections.map((selection) => (
          <label
            key={selection.id}
            className="text-xs text-mist sm:col-span-2"
          >
            {t(copy.selectCard, language)}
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
              {cards
                .filter(
                  (card) =>
                    card.location.kind === "domain" &&
                    card.location.zone === selection.zone,
                )
                .map((card) => (
                  <option key={card.id} value={card.id}>
                    {card.definitionId}
                  </option>
                ))}
            </select>
          </label>
        ))}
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
        title={
          availability.available
            ? undefined
            : cardActionErrorText(availability.reason, language, {
                condition: availability.condition,
                feature,
              })
        }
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
          {cardActionErrorText(availability.reason, language, {
                condition: availability.condition,
                feature,
              })}
        </p>
      ) : null}
    </fieldset>
  );
}

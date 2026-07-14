"use client";

import { useState } from "react";
import type { Language } from "@/lib/i18n-core";
import { t } from "@/lib/i18n-core";
import {
  characterTier,
  getActiveBeastform,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import type {
  PlayerCharacterSheet,
  PlayerTraitKey,
} from "@/lib/player-character";
import {
  getBeastformContent,
  getBeastformDefinition,
  getEligibleBeastforms,
  resolveBeastformSelection,
} from "@/lib/beastform-catalog";
import type { BeastformSelection } from "@/lib/beastform-types";
import { copy, humanize } from "@/components/character-cards/copy";

const fieldClass =
  "mt-1 min-h-11 w-full rounded-[10px] border border-edge bg-field px-3 text-bone focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright";
const legendClass =
  "font-display text-[11px] font-bold uppercase tracking-[0.14em] text-gold";
const optionClass =
  "flex min-h-11 cursor-pointer items-center gap-2 rounded-[10px] border border-edge bg-field px-3 text-sm text-bone has-checked:border-gold has-checked:bg-gold/10";
const actionClass =
  "min-h-11 rounded-[10px] border border-gold bg-gold/14 px-3 py-1 text-sm text-gold-bright hover:bg-gold/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:opacity-35";
const plainActionClass =
  "min-h-11 rounded-[10px] border border-gold-dim px-3 py-1 text-sm text-gold-bright hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright";

export function BeastformControl({
  language,
  character,
  cards,
  onEnter,
  onLeave,
  onExecuteAction,
  onRestoreAction,
  embedded = false,
}: {
  /** Inside a floating module, which already frames and titles the control. */
  embedded?: boolean;
  language: Language;
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  onEnter: (
    selection: BeastformSelection,
    evolutionTrait?: PlayerTraitKey,
  ) => void;
  onLeave: () => void;
  onExecuteAction: (featureId: string, actionId: string) => void;
  onRestoreAction?: (featureId: string, actionId: string) => void;
}) {
  const tier = characterTier(character.baseStats.level);
  const eligible = getEligibleBeastforms(tier);
  const [definitionId, setDefinitionId] = useState(eligible[0]?.id ?? "");
  const [sourceDefinitionIds, setSourceDefinitionIds] = useState<string[]>([]);
  const [advantageIds, setAdvantageIds] = useState<string[]>([]);
  const [featureIds, setFeatureIds] = useState<string[]>([]);
  const [entryMode, setEntryMode] = useState<"normal" | "evolution">("normal");
  const [evolutionTrait, setEvolutionTrait] =
    useState<PlayerTraitKey>("agility");
  const active = getActiveBeastform(cards, character);
  const beastformState = cards.find(
    (card) => card.definitionId === "class.druid",
  )?.states["beastform.beastform"];
  const usedActionIds =
    beastformState?.kind === "beastform"
      ? (beastformState.selection?.usedActionIds ?? [])
      : [];
  const definition = getBeastformDefinition(definitionId);
  const composition = definition?.composition;
  const sourceLimit =
    composition?.kind === "hybrid"
      ? composition.sourceCount
      : composition?.kind === "evolved"
        ? 1
        : 0;
  const sourceOptions = eligible.filter(
    (candidate) =>
      candidate.composition.kind === "standard" &&
      composition !== undefined &&
      composition.kind !== "standard" &&
      candidate.tier <= composition.sourceTierMaximum,
  );
  const selectedSources = sourceDefinitionIds.flatMap((id) => {
    const source = getBeastformDefinition(id);
    const content = getBeastformContent(id);
    return source && content ? [{ source, content }] : [];
  });
  const advantageOptions = selectedSources.flatMap(({ source, content }) =>
    source.advantageIds.map((id) => ({
      id: `${source.id}#${id}`,
      label:
        content.advantages.find((item) => item.id === id)?.label ?? id,
    })),
  );
  const featureOptions = selectedSources.flatMap(({ source, content }) =>
    source.features.map((feature) => ({
      id: `${source.id}#${feature.id}`,
      label:
        content.features.find((item) => item.id === feature.id)?.name ??
        feature.id,
    })),
  );
  const selection: BeastformSelection = {
    definitionId,
    sourceDefinitionIds,
    advantageIds,
    featureIds,
  };
  let preview;
  try {
    preview = resolveBeastformSelection(selection, tier);
  } catch {
    preview = undefined;
  }

  const toggleLimited = (
    value: string,
    current: string[],
    maximum: number,
    setter: (next: string[]) => void,
  ) => {
    setter(
      current.includes(value)
        ? current.filter((item) => item !== value)
        : current.length < maximum
          ? [...current, value]
          : current,
    );
  };
  const resetSelection = (nextId: string) => {
    setDefinitionId(nextId);
    setSourceDefinitionIds([]);
    setAdvantageIds([]);
    setFeatureIds([]);
  };

  return (
    <section
      className={
        embedded
          ? ""
          : "mt-5 rounded-[14px] border border-gold-dim bg-card-face p-4"
      }
      aria-label={embedded ? t(copy.beastform, language) : undefined}
      aria-labelledby={embedded ? undefined : "beastform-title"}
    >
      {embedded ? null : (
        <h3
          id="beastform-title"
          className="font-display text-[13px] font-bold uppercase tracking-[0.18em] text-gold"
        >
          {t(copy.beastform, language)}
        </h3>
      )}
      {active ? (
        <div className={embedded ? "" : "mt-3"}>
          <h4 className="font-display text-[19px] font-bold tracking-[0.03em] text-bone">{active.name}</h4>
          <p className="mt-1 text-sm text-ash">
            {humanize(active.trait)} +{active.traitBonus} · Evasion +
            {active.evasionBonus} · {active.attack.range}{" "}
            {humanize(active.attack.trait)} · {active.attack.damage}{" "}
            {active.attack.damageType}
          </p>
          {active.advantages.length > 0 ? (
            <p className="mt-2 text-sm text-ash">
              {t(copy.formAdvantages, language)}:{" "}
              {active.advantages.map((item) => item.label).join(" · ")}
            </p>
          ) : null}
          {active.features.length > 0 ? (
            <ul className="mt-3 space-y-3 text-[14.5px] leading-[1.35] text-vellum">
              {active.features.map((feature) => (
                <li key={feature.id}>
                  <strong className="text-bone">{feature.name}:</strong>{" "}
                  {feature.rulesText}
                  {feature.actions.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {feature.actions.map((action) => {
                        const used =
                          action.refresh === "rest" &&
                          usedActionIds.includes(
                            `${feature.id}#${action.id}`,
                          );
                        return (
                          <span
                            key={action.id}
                            className="flex items-center gap-2"
                          >
                            <button
                              type="button"
                              disabled={used}
                              onClick={() =>
                                onExecuteAction(feature.id, action.id)
                              }
                              className={actionClass}
                            >
                              {action.label}
                              {used
                                ? ` · ${t(copy.used, language)}`
                                : ""}
                            </button>
                            {used && onRestoreAction ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onRestoreAction(feature.id, action.id)
                                }
                                className={plainActionClass}
                              >
                                {t(copy.restoreUse, language)}
                              </button>
                            ) : null}
                          </span>
                        );
                      })}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
          <button
            type="button"
            onClick={onLeave}
            className={`mt-4 ${plainActionClass}`}
          >
            {t(copy.leaveForm, language)}
          </button>
        </div>
      ) : (
        <div className={`grid gap-4 ${embedded ? "" : "mt-3"}`}>
          <label className={legendClass}>
            {t(copy.beastform, language)}
            <select
              value={definitionId}
              onChange={(event) => resetSelection(event.target.value)}
              className={`${fieldClass} font-body text-base font-normal normal-case tracking-normal`}
            >
              {eligible.map((item) => (
                <option key={item.id} value={item.id}>
                  {getBeastformContent(item.id)?.name ?? item.id} · Tier{" "}
                  {item.tier}
                </option>
              ))}
            </select>
          </label>
          {sourceLimit > 0 ? (
            <fieldset>
              <legend className={legendClass}>
                {t(copy.formSources, language)} ({sourceDefinitionIds.length}/
                {sourceLimit})
              </legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {sourceOptions.map((source) => (
                  <label
                    key={source.id}
                    className={optionClass}
                  >
                    <input
                      type="checkbox"
                      checked={sourceDefinitionIds.includes(source.id)}
                      onChange={() => {
                        toggleLimited(
                          source.id,
                          sourceDefinitionIds,
                          sourceLimit,
                          setSourceDefinitionIds,
                        );
                        setAdvantageIds([]);
                        setFeatureIds([]);
                      }}
                    />
                    {getBeastformContent(source.id)?.name}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
          {composition?.kind === "hybrid" ? (
            <>
              <SelectionFieldset
                label={t(copy.formAdvantages, language)}
                values={advantageIds}
                maximum={composition.advantageCount}
                options={advantageOptions}
                onToggle={(id) =>
                  toggleLimited(
                    id,
                    advantageIds,
                    composition.advantageCount,
                    setAdvantageIds,
                  )
                }
              />
              <SelectionFieldset
                label={t(copy.formFeatures, language)}
                values={featureIds}
                maximum={composition.featureCount}
                options={featureOptions}
                onToggle={(id) =>
                  toggleLimited(
                    id,
                    featureIds,
                    composition.featureCount,
                    setFeatureIds,
                  )
                }
              />
            </>
          ) : null}
          <fieldset>
            <legend className={legendClass}>{t(copy.entryCost, language)}</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <label className={optionClass}>
                <input
                  type="radio"
                  name="beastform-entry-mode"
                  checked={entryMode === "normal"}
                  onChange={() => setEntryMode("normal")}
                />
                {t(copy.normalEntry, language)} ·{" "}
                {1 + (preview?.additionalStress ?? 0)} Stress
              </label>
              <label className={optionClass}>
                <input
                  type="radio"
                  name="beastform-entry-mode"
                  checked={entryMode === "evolution"}
                  onChange={() => setEntryMode("evolution")}
                />
                {t(copy.evolution, language)}
              </label>
            </div>
          </fieldset>
          {entryMode === "evolution" ? (
            <label className={legendClass}>
              {t(copy.evolutionTrait, language)}
              <select
                value={evolutionTrait}
                onChange={(event) =>
                  setEvolutionTrait(event.target.value as PlayerTraitKey)
                }
                className={`${fieldClass} font-body text-base font-normal normal-case tracking-normal`}
              >
                {(
                  [
                    "agility",
                    "strength",
                    "finesse",
                    "instinct",
                    "presence",
                    "knowledge",
                  ] satisfies PlayerTraitKey[]
                ).map((trait) => (
                  <option key={trait} value={trait}>
                    {humanize(trait)}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {preview ? (
            <p className="rounded-[10px] border border-edge bg-field px-3 py-2 text-sm text-ash">
              {preview.name}: {humanize(preview.trait)} +{preview.traitBonus} ·
              Evasion +{preview.evasionBonus} · {preview.attack.damage}{" "}
              {preview.attack.damageType}
            </p>
          ) : null}
          <button
            type="button"
            disabled={!preview}
            onClick={() =>
              onEnter(
                selection,
                entryMode === "evolution" ? evolutionTrait : undefined,
              )
            }
            className={actionClass}
          >
            {t(copy.enterForm, language)}
          </button>
        </div>
      )}
    </section>
  );
}

function SelectionFieldset({
  label,
  values,
  maximum,
  options,
  onToggle,
}: {
  label: string;
  values: readonly string[];
  maximum: number;
  options: readonly { id: string; label: string }[];
  onToggle: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className={legendClass}>
        {label} ({values.length}/{maximum})
      </legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {options.map((item) => (
          <label
            key={item.id}
            className={optionClass}
          >
            <input
              type="checkbox"
              checked={values.includes(item.id)}
              onChange={() => onToggle(item.id)}
            />
            {item.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

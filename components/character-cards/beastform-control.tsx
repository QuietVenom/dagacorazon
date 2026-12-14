"use client";

import { useState } from "react";
import { resourceLanguage, type Language } from "@/lib/i18n-core";
import { t } from "@/lib/i18n-core";
import {
  characterTier,
  getActiveBeastform,
  getBeastformState,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import type {
  PlayerCharacterSheet,
  PlayerTraitKey,
} from "@/lib/player-character";
import {
  getBeastformContent,
  beastformEntryStress,
  getBeastformDefinition,
  getEligibleBeastforms,
  resolveBeastformSelection,
} from "@/lib/beastform-catalog";
import {
  BEASTFORM_FAVORITE_LIMIT,
  BEASTFORM_FAVORITE_NAME_LENGTH,
} from "@/lib/beastform-types";
import type {
  BeastformContent,
  BeastformDefinition,
  BeastformSelection,
  ResolvedBeastform,
} from "@/lib/beastform-types";
import { TRAIT_KEYS } from "@/lib/card-validation/primitives";
import { copy } from "@/components/character-cards/copy";
import { beastformVocabulary } from "@/lib/card-labeler";

const isTraitKey = (value: string): value is PlayerTraitKey =>
  (TRAIT_KEYS as readonly string[]).includes(value);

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
  onSaveFavorite,
  onRemoveFavorite,
  evolution,
  embedded = false,
}: {
  /** Saves the build in the picker under a name, on the character. */
  onSaveFavorite?: (name: string, selection: BeastformSelection) => void;
  onRemoveFavorite?: (name: string) => void;
  /**
   * The Evolution feature, when this character has it: its official text,
   * the trait it holds, and the call that corrects that trait. Absent for a
   * character without the feature (a Druid taken as a second class), who is
   * not offered the Evolution entry.
   */
  evolution?: {
    name: string;
    rulesText: string;
    trait: string;
    /** Every position the feature declares for the trait, its empty one included. */
    options: readonly string[];
    onTraitChange: (trait: string) => void;
  };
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
  const [evolutionTrait, setEvolutionTrait] = useState<PlayerTraitKey>(
    evolution && isTraitKey(evolution.trait) ? evolution.trait : TRAIT_KEYS[0],
  );
  const contentLanguage = resourceLanguage(language);
  const active = getActiveBeastform(cards, character, contentLanguage);
  const beastformState = getBeastformState(cards);
  const usedActionIds = beastformState?.selection?.usedActionIds ?? [];
  const favorites = beastformState?.favorites ?? [];
  const [favoriteName, setFavoriteName] = useState("");
  const definition = getBeastformDefinition(definitionId);
  // Shared terms follow the language each form's text is served in.
  const activeTerms = beastformVocabulary(active?.definitionId, language);
  const pickedTerms = beastformVocabulary(definitionId, language);
  const composition = definition?.composition;
  // What a Hybrid still marks when Evolution's Hope pays for the entry.
  const evolutionStress = beastformEntryStress(definitionId, true);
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
    const content = getBeastformContent(id, contentLanguage);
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
    preview = resolveBeastformSelection(selection, tier, contentLanguage);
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
  // A saved build the character's Tier no longer reaches cannot be loaded.
  const savedBuilds = favorites.map((favorite) => {
    let loadable = true;
    try {
      resolveBeastformSelection(favorite.selection, tier);
    } catch {
      loadable = false;
    }
    return { ...favorite, loadable };
  });
  const isLoaded = (saved: BeastformSelection) =>
    saved.definitionId === definitionId &&
    saved.sourceDefinitionIds.join() === sourceDefinitionIds.join() &&
    saved.advantageIds.join() === advantageIds.join() &&
    saved.featureIds.join() === featureIds.join();
  const buildName = (favoriteName.trim() || preview?.name || "").slice(
    0,
    BEASTFORM_FAVORITE_NAME_LENGTH,
  );
  const replaces = favorites.some((item) => item.name === buildName);
  const favoritesFull =
    favorites.length >= BEASTFORM_FAVORITE_LIMIT && !replaces;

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
            {activeTerms.trait(active.trait)} +{active.traitBonus} ·{" "}
            {activeTerms.term("evasion")} +{active.evasionBonus} ·{" "}
            {activeTerms.range(active.attack.range)} {activeTerms.trait(active.attack.trait)} ·{" "}
            {active.attack.damage}{" "}
            {activeTerms.damageType(active.attack.damageType)}
          </p>
          {evolution ? (
            // The trait Evolution raised, set on entry and corrected here.
            <label className={`mt-3 block ${legendClass}`}>
              {t(copy.evolutionTrait, language)}
              <select
                value={evolution.trait}
                onChange={(event) => evolution.onTraitChange(event.target.value)}
                className={`${fieldClass} font-body text-base font-normal normal-case tracking-normal`}
              >
                {evolution.options.map((trait) => (
                  <option key={trait} value={trait}>
                    {activeTerms.trait(trait)}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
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
          {savedBuilds.length > 0 ? (
            <div role="group" aria-label={t(copy.savedBuilds, language)} data-beastform-favorites>
              <p className={legendClass}>{t(copy.savedBuilds, language)}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {savedBuilds.map((favorite) => (
                  <li
                    key={favorite.name}
                    className={`flex items-stretch overflow-hidden rounded-[10px] border ${
                      isLoaded(favorite.selection)
                        ? "border-gold bg-gold/10"
                        : "border-edge bg-field"
                    }`}
                  >
                    <button
                      type="button"
                      disabled={!favorite.loadable}
                      aria-pressed={isLoaded(favorite.selection)}
                      onClick={() => {
                        setDefinitionId(favorite.selection.definitionId);
                        setSourceDefinitionIds([...favorite.selection.sourceDefinitionIds]);
                        setAdvantageIds([...favorite.selection.advantageIds]);
                        setFeatureIds([...favorite.selection.featureIds]);
                      }}
                      className="min-h-11 px-3 text-left text-sm text-bone hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:text-ash"
                    >
                      {favorite.name}
                    </button>
                    {onRemoveFavorite ? (
                      <button
                        type="button"
                        aria-label={t(copy.removeBuild, language).replace("{name}", favorite.name)}
                        onClick={() => onRemoveFavorite(favorite.name)}
                        className="min-h-11 min-w-11 border-l border-edge px-2 text-ash hover:bg-gold/10 hover:text-gold-bright focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <label className={legendClass}>
            {t(copy.beastform, language)}
            <select
              value={definitionId}
              onChange={(event) => resetSelection(event.target.value)}
              className={`${fieldClass} font-body text-base font-normal normal-case tracking-normal`}
            >
              {eligible.map((item) => (
                <option key={item.id} value={item.id}>
                  {getBeastformContent(item.id, contentLanguage)?.name ?? item.id} · Tier{" "}
                  {item.tier}
                </option>
              ))}
            </select>
          </label>
          {definition ? (
            <BeastformDescription
              language={language}
              definition={definition}
              resolved={preview}
            />
          ) : null}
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
                    {getBeastformContent(source.id, contentLanguage)?.name}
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
                {beastformEntryStress(definitionId)} {t(copy.chipStress, language)}
              </label>
              {evolution ? (
                <label className={optionClass}>
                  <input
                    type="radio"
                    name="beastform-entry-mode"
                    checked={entryMode === "evolution"}
                    onChange={() => setEntryMode("evolution")}
                  />
                  {t(copy.evolution, language)}
                  {evolutionStress > 0
                    ? ` · ${evolutionStress} ${t(copy.chipStress, language)}`
                    : null}
                </label>
              ) : null}
            </div>
          </fieldset>
          {evolution && entryMode === "evolution" ? (
            <div
              data-evolution-rule
              className="rounded-[10px] border border-gold-dim bg-gold/8 px-3 py-2 text-[14.5px] leading-[1.35] text-vellum"
            >
              <strong className="block font-display text-[13px] tracking-[0.06em] text-gold">
                {evolution.name}
              </strong>
              {evolution.rulesText}
            </div>
          ) : null}
          {evolution && entryMode === "evolution" ? (
            <label className={legendClass}>
              {t(copy.evolutionTrait, language)}
              <select
                value={evolutionTrait}
                onChange={(event) =>
                  setEvolutionTrait(
                    isTraitKey(event.target.value) ? event.target.value : evolutionTrait,
                  )
                }
                className={`${fieldClass} font-body text-base font-normal normal-case tracking-normal`}
              >
                {evolution.options.filter(isTraitKey).map((trait) => (
                  <option key={trait} value={trait}>
                    {pickedTerms.trait(trait)}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {onSaveFavorite ? (
            <div className="flex flex-wrap items-end gap-2">
              <label className={`min-w-0 flex-[1_1_12rem] ${legendClass}`}>
                {t(copy.buildName, language)}
                <input
                  type="text"
                  value={favoriteName}
                  maxLength={BEASTFORM_FAVORITE_NAME_LENGTH}
                  placeholder={preview?.name ?? ""}
                  onChange={(event) => setFavoriteName(event.target.value)}
                  className={`${fieldClass} font-body text-base font-normal normal-case tracking-normal`}
                />
              </label>
              <button
                type="button"
                disabled={!preview || !buildName || favoritesFull}
                onClick={() => {
                  onSaveFavorite(buildName, selection);
                  setFavoriteName("");
                }}
                className={plainActionClass}
              >
                {t(replaces ? copy.replaceBuild : copy.saveBuild, language)}
              </button>
              {favoritesFull ? (
                <p className="basis-full text-sm text-ash">
                  {t(copy.savedBuildsFull, language).replace(
                    "{count}",
                    String(BEASTFORM_FAVORITE_LIMIT),
                  )}
                </p>
              ) : null}
            </div>
          ) : null}
          <button
            type="button"
            disabled={!preview}
            onClick={() =>
              onEnter(
                selection,
                evolution && entryMode === "evolution" ? evolutionTrait : undefined,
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

/**
 * The option picked in the form list as its Beastform entry reads: examples,
 * trait and Evasion, attack, advantages, and each feature's official text.
 * A composed form shows the profile and the parts of what is chosen so far.
 */
function BeastformDescription({
  language,
  definition,
  resolved,
}: {
  language: Language;
  definition: BeastformDefinition;
  resolved?: ResolvedBeastform;
}) {
  const content: BeastformContent | undefined = getBeastformContent(definition.id, resourceLanguage(language));
  if (!content) return null;
  const terms = beastformVocabulary(definition.id, language);
  const profile =
    resolved ??
    (definition.trait &&
    definition.traitBonus !== undefined &&
    definition.evasionBonus !== undefined &&
    definition.attack
      ? {
          trait: definition.trait,
          traitBonus: definition.traitBonus,
          evasionBonus: definition.evasionBonus,
          attack: definition.attack,
        }
      : undefined);
  const composed = definition.composition.kind !== "standard";
  const advantages = resolved?.advantages ?? content.advantages;
  const chosenFeatures = composed ? (resolved?.features ?? []) : [];
  return (
    <div
      data-beastform-description
      className="grid gap-1.5 rounded-[10px] border border-edge bg-field px-3 py-2.5 text-[14.5px] leading-[1.35] text-vellum"
    >
      {content.examples.length > 0 ? (
        <p className="italic text-ash">
          ({content.examples.join(", ")}
          {/* Creature examples are open-ended; an evolved form names its source Tier. */}
          {definition.composition.kind === "evolved" ? "" : ", etc."})
        </p>
      ) : null}
      {profile ? (
        <>
          <p className="text-bone">
            {terms.trait(profile.trait)} +{profile.traitBonus} |{" "}
            {terms.term("evasion")} +{profile.evasionBonus}
          </p>
          <p className="text-bone">
            {terms.trait(profile.attack.trait)} {terms.range(profile.attack.range)}{" "}
            {profile.attack.damage}{" "}
            {/* The SRD's own abbreviation, in English only. */}
            {terms.language === "en" && profile.attack.damageType === "Physical"
              ? "phy"
              : terms.damageType(profile.attack.damageType)}
          </p>
        </>
      ) : null}
      {advantages.length > 0 ? (
        <p>
          <strong className="text-gold">{t(copy.gainAdvantageOn, language)}:</strong>{" "}
          {advantages.map((item) => item.label).join(", ")}
        </p>
      ) : null}
      {[...content.features, ...chosenFeatures].map((feature) => (
        <p key={feature.id} className="whitespace-pre-line">
          <strong className="text-gold">{feature.name}:</strong> {feature.rulesText}
        </p>
      ))}
    </div>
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

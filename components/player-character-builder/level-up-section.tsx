"use client";

import {
  acquiredExperiences,
  domainEligibleAtLevel,
  multiclassDomainsAt,
} from "@/lib/player-character-acquisition";
import { describeRuleError } from "@/components/player-character-builder/level-up-copy";
import { LevelControl } from "@/components/player-character-builder/level-control";
import { ManageDomainLoadoutButton } from "@/components/domain-loadout/manager";
import { extraCardInstanceIds } from "@/lib/player-character-card-references";
import { DomainCardPreview } from "@/components/player-character-builder/domain-card-details";
import {
  cardDefinitionsOwnedElsewhere,
  DomainCardOptions,
  extraCardDefinitions,
} from "@/components/player-character-builder/domain-card-options";
import { DomainGrantChoices } from "@/components/player-character-builder/domain-grant-choices";
import type { Route } from "next";
import Link from "next/link";
import { useId, useState } from "react";
import { getCardDefinition, getCards } from "@/lib/card-catalog";
import {
  characterCreationCatalog,
  isTierAchievementLevel,
  type AdvancementKind,
  type AdvancementSourceTier,
  additionalDomainCardLevelCap,
} from "@/lib/character-creation-catalog";
import {
  characterTier,
  type PlayerDomain,
  type PlayerTraitKey,
} from "@/lib/player-character";
import {
  clearProgressionAdvancement,
  clearProgressionDomainCard,
  defaultDomainDestination,
  placeProgressionDomainCard,
  selectAdditionalDomainAdvancement,
  selectMulticlassClass,
  selectMulticlassDomain,
  selectMulticlassFoundation,
  selectProgressionDomainCard,
  selectSubclassAdvancement,
  startMulticlassAdvancement,
  setProgressionAdvancement,
  setTierExperience,
} from "@/lib/player-character-builder";
import type {
  PlayerCharacterAdvancementSelection,
  PlayerCharacterRecord,
} from "@/lib/player-character-record";
import { advancementOptionStatus } from "@/lib/player-character-assessment";
import {
  companionExperienceIndex,
  companionLevel,
  companionTrainingRequirements,
  hasBeastboundCompanion,
} from "@/lib/player-character-builder/companion";
import { createRangerCompanion } from "@/lib/ranger-companion";
import {
  CompanionExperienceEditor,
  CompanionExperienceExamples,
  CompanionTrainingEditor,
} from "./companion-progression";
import {
  levelUpCopy,
  advancementCopy,
  unavailableCopy,
  levelUpGuide,
} from "./level-up-copy";
import { RulesGuide } from "./rules-guide";
import { experienceExampleGroups } from "./narrative-guides";
import { resourceLanguage, t } from "@/lib/i18n-core";
import { builderCopy } from "@/components/player-character-builder/copy";
import {
  BuilderSelect,
  BuilderSectionHeading,
  Field,
  fieldClass,
} from "@/components/player-character-builder/shell";
import type { BuilderSectionProps } from "@/components/player-character-builder/types";

/**
 * One collapsible module of a Level (Advancements, Domain Cards…). The body is
 * hidden, not unmounted, so drafts inside survive collapsing.
 */
function LevelModule({
  title,
  className = "",
  bodyClassName = "",
  action,
  pinnedAction,
  complete = false,
  collapseWhenComplete,
  children,
}: {
  title: string;
  className?: string;
  bodyClassName?: string;
  /** Every choice of this module is made. */
  complete?: boolean;
  /**
   * Collapse by itself once complete: "now" as soon as the last choice is
   * confirmed, "blur" when focus leaves the module (for typed answers, so it
   * does not close mid-word). A module that is already complete starts
   * collapsed. The player can always reopen it.
   */
  collapseWhenComplete?: "now" | "blur";
  /** Control shown beside the title while the module is expanded. */
  action?: React.ReactNode;
  /** Control shown beside the title even while the module is collapsed. */
  pinnedAction?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(!(collapseWhenComplete && complete));
  const [wasComplete, setWasComplete] = useState(complete);
  if (complete !== wasComplete) {
    setWasComplete(complete);
    if (complete && collapseWhenComplete === "now") setOpen(false);
  }
  const bodyId = useId();
  return (
    <section
      className={className}
      onBlur={(event) => {
        if (
          collapseWhenComplete === "blur" &&
          complete &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setOpen(false);
        }
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="min-w-0 flex-1 font-display text-lg text-gold">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={() => setOpen((value) => !value)}
            className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md text-left hover:text-gold-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <span className="min-w-0">{title}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className={`size-5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
            >
              <path
                d="m5 7.5 5 5 5-5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </h3>
        {pinnedAction ?? null}
        {open ? (action ?? null) : null}
      </div>
      <div id={bodyId} hidden={!open} className={bodyClassName}>
        {children}
      </div>
    </section>
  );
}

/**
 * Traits already marked by another complete "Increase Traits" Advancement in
 * the same Tier as `level`. Marks clear at each Tier, so other Tiers do not
 * count. The slot being edited is excluded so its own choice stays editable.
 */
export function traitsMarkedInTierElsewhere(
  record: BuilderSectionProps["record"],
  assessment: BuilderSectionProps["assessment"],
  level: number,
  slot: number,
): Set<PlayerTraitKey> {
  const tier = characterTier(level);
  const complete = new Set<string>();
  const visit = (nodes: BuilderSectionProps["assessment"]["nodes"]) => {
    for (const node of nodes) {
      if (node.status === "complete") complete.add(node.id);
      if (node.children) visit(node.children);
    }
  };
  visit(assessment.nodes);
  const marked = new Set<PlayerTraitKey>();
  for (const entry of record.progression.levels) {
    if (characterTier(entry.level) !== tier) continue;
    entry.advancements.forEach((selection, index) => {
      if (
        selection?.kind !== "traits" ||
        (entry.level === level && index === slot) ||
        !complete.has(`level:${entry.level}.advancement.${index}`)
      ) {
        return;
      }
      for (const trait of selection.traits) if (trait) marked.add(trait);
    });
  }
  return marked;
}

import { traitCopy } from "@/components/player-character-sheet/copy";
import { cardOptionName } from "@/components/ui/card-english-name";
const traitKeys: PlayerTraitKey[] = [
  "agility",
  "strength",
  "finesse",
  "instinct",
  "presence",
  "knowledge",
];

function selectedCardDefinitionId(
  record: PlayerCharacterRecord,
  instanceId: string | null,
): string {
  return (
    record.cards.find((card) => card.id === instanceId)?.definitionId ?? ""
  );
}

function eligibleMulticlassDomains(
  record: PlayerCharacterRecord,
  assessment: BuilderSectionProps["assessment"],
  level: number,
): Set<PlayerDomain> {
  return multiclassDomainsAt(record, level, (id) =>
    assessment.nodes.some(
      (node) => node.id === id && node.status === "complete",
    ),
  );
}

/**
 * Marks used out of all marks available through this Level's Tier, per option.
 * Unused marks from an earlier Tier stay spendable later, so the pool grows
 * with each Tier; the per-Tier lists below say which Tier's mark is spent.
 */
function AdvancementTotals({
  language,
  record,
  level,
  slot,
}: Pick<BuilderSectionProps, "language" | "record"> & {
  level: number;
  slot: 0 | 1;
}) {
  const tiers = ([2, 3, 4] as const).filter(
    (tier) => tier <= characterTier(level),
  );
  const totals = (
    Object.keys(characterCreationCatalog.advancements) as AdvancementKind[]
  ).flatMap((option) => {
    const statuses = tiers
      .filter(
        (tier) =>
          characterCreationCatalog.advancements[option].marksBySourceTier[tier],
      )
      .map((tier) => advancementOptionStatus(record, level, slot, option, tier));
    return statuses.length
      ? [
          {
            option,
            used: statuses.reduce((sum, status) => sum + status.used, 0),
            limit: statuses.reduce((sum, status) => sum + status.limit, 0),
          },
        ]
      : [];
  });
  return (
    <section
      aria-label={t(levelUpCopy.totals, language)}
      className="rounded-lg border border-gold-dim bg-gold/5 p-3"
    >
      <h5 className="text-sm font-semibold text-gold">
        {t(levelUpCopy.totals, language)}
      </h5>
      <p className="mt-1 text-sm leading-relaxed text-mist">
        {t(levelUpCopy.totalsHelp, language).replace(
          "{tier}",
          String(characterTier(level)),
        )}
      </p>
      <dl className="mt-3 grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2 desk:grid-cols-3">
        {totals.map(({ option, used, limit }) => (
          <div key={option} className="flex justify-between gap-3">
            <dt className="min-w-0 text-bone">
              {t(advancementCopy[option].name, language)}
            </dt>
            <dd className="shrink-0 font-semibold text-gold">
              {used}/{limit}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function AdvancementEditor({
  language,
  record,
  assessment,
  level,
  slot,
  commit,
  report,
}: Pick<
  BuilderSectionProps,
  "language" | "record" | "assessment" | "commit" | "report"
> & {
  level: number;
  slot: 0 | 1;
}) {
  const locale = resourceLanguage(language);
  const entry = record.progression.levels.find(
    (candidate) => candidate.level === level,
  )!;
  const current = entry.advancements[slot];
  const [kind, setKind] = useState<
    PlayerCharacterAdvancementSelection["kind"] | ""
  >(current?.kind ?? "");
  const [sourceTier, setSourceTier] = useState<AdvancementSourceTier>(
    current?.sourceTier ??
      (Math.max(2, characterTier(level)) as AdvancementSourceTier),
  );
  const traitsMarkedElsewhere = traitsMarkedInTierElsewhere(
    record,
    assessment,
    level,
    slot,
  );
  const [firstTrait, setFirstTrait] = useState<PlayerTraitKey | "">(
    current?.kind === "traits" ? (current.traits[0] ?? "") : "",
  );
  const [secondTrait, setSecondTrait] = useState<PlayerTraitKey | "">(
    current?.kind === "traits" ? (current.traits[1] ?? "") : "",
  );
  const [firstExperience, setFirstExperience] = useState(
    current?.kind === "experiences" ? (current.experienceIds[0] ?? "") : "",
  );
  const [secondExperience, setSecondExperience] = useState(
    current?.kind === "experiences" ? (current.experienceIds[1] ?? "") : "",
  );
  const [definitionId, setDefinitionId] = useState(
    current?.kind === "domainCard" || current?.kind === "subclass"
      ? selectedCardDefinitionId(record, current.cardInstanceId)
      : "",
  );
  const currentMulticlass =
    current?.kind === "multiclass" ? current : undefined;
  const confirmedMulticlass = {
    classId: selectedCardDefinitionId(
      record,
      currentMulticlass?.classCardInstanceId ?? null,
    ),
    domain: currentMulticlass?.domain ?? "",
    foundationId: selectedCardDefinitionId(
      record,
      currentMulticlass?.foundationCardInstanceId ?? null,
    ),
  };
  const [multiclassClassId, setMulticlassClassId] = useState(
    selectedCardDefinitionId(
      record,
      currentMulticlass?.classCardInstanceId ?? null,
    ),
  );
  const [multiclassDomain, setMulticlassDomain] = useState<PlayerDomain | "">(
    currentMulticlass?.domain ?? "",
  );
  const [multiclassFoundationId, setMulticlassFoundationId] = useState(
    selectedCardDefinitionId(
      record,
      currentMulticlass?.foundationCardInstanceId ?? null,
    ),
  );

  const primaryClass = getCardDefinition(
    selectedCardDefinitionId(record, record.creation.classCardInstanceId),
  );
  const multiclassDomains = eligibleMulticlassDomains(record, assessment, level);
  const domainCards = getCards(locale, { family: "domain" }).filter(
    (card) => domainEligibleAtLevel(record, card.id, level, multiclassDomains),
  );
  const foundation = getCardDefinition(
    selectedCardDefinitionId(record, record.creation.foundationCardInstanceId),
  );
  const currentSubclassTier =
    current?.kind === "subclass"
      ? getCardDefinition(
          selectedCardDefinitionId(record, current.cardInstanceId),
        )
      : undefined;
  const foundationDefinitions = [
    foundation,
    ...record.progression.levels.flatMap((candidate) =>
      candidate.advancements.flatMap((selection) => {
        if (selection?.kind !== "multiclass") return [];
        const definition = getCardDefinition(
          selectedCardDefinitionId(record, selection.foundationCardInstanceId),
        );
        return definition?.family === "subclass" ? [definition] : [];
      }),
    ),
  ].filter(
    (candidate) =>
      candidate?.family === "subclass" && candidate.tier === "foundation",
  );
  const subclassCards = getCards(locale, { family: "subclass" }).filter(
    (card) => {
      if (card.family !== "subclass") return false;
      if (
        currentSubclassTier?.family === "subclass" &&
        card.id === currentSubclassTier.id
      ) {
        return true;
      }
      const branch = foundationDefinitions.find(
        (candidate) =>
          candidate?.family === "subclass" &&
          candidate.subclassId === card.subclassId,
      );
      if (!branch || branch.family !== "subclass") return false;
      const ownsSpecialization = record.cards.some((owned) => {
        const definition = getCardDefinition(owned.definitionId);
        return (
          definition?.family === "subclass" &&
          definition.subclassId === branch.subclassId &&
          definition.tier === "specialization"
        );
      });
      return card.tier === (ownsSpecialization ? "mastery" : "specialization");
    },
  );
  const primaryClassId =
    primaryClass?.family === "class" ? primaryClass.id : undefined;
  const multiclassClasses = getCards(locale, { family: "class" }).filter(
    (card) => card.family === "class" && card.id !== primaryClassId,
  );
  const selectedMulticlassClass = getCardDefinition(multiclassClassId);
  const multiclassFoundations = getCards(locale, {
    family: "subclass",
  }).filter(
    (card) =>
      card.family === "subclass" &&
      card.tier === "foundation" &&
      selectedMulticlassClass?.family === "class" &&
      card.classId === selectedMulticlassClass.id,
  );

  const tiers = ([2, 3, 4] as const).filter(
    (tier) => tier <= characterTier(level),
  );
  /** Chooses or clears one option for one source Tier. */
  const chooseOption = (
    option: AdvancementKind,
    tier: AdvancementSourceTier,
    selected: boolean,
  ) => {
    try {
      if (selected) {
        if (current?.kind === option && current.sourceTier === tier)
          commit(clearProgressionAdvancement(record, level, slot));
        setKind("");
        return;
      }
      if (
        option === "hitPoints" ||
        option === "stress" ||
        option === "evasion" ||
        option === "proficiency"
      ) {
        commit(
          setProgressionAdvancement(record, level, slot, {
            kind: option,
            sourceTier: tier,
          }),
        );
      }
      setKind(option);
      setSourceTier(tier);
    } catch (error) {
      report(error instanceof Error ? error.message : String(error));
    }
  };

  const multiclassReady = Boolean(
    multiclassClassId && multiclassDomain && multiclassFoundationId,
  );
  // The three choices are stored exactly as the dropdowns show them.
  const multiclassConfirmed =
    multiclassReady &&
    multiclassClassId === confirmedMulticlass.classId &&
    multiclassDomain === confirmedMulticlass.domain &&
    multiclassFoundationId === confirmedMulticlass.foundationId;

  /**
   * What is stored for this slot, as label and value rows, when the controls
   * show exactly that; `null` while there is something still to confirm.
   */
  const confirmedRows = ((): [string, string][] | null => {
    if (!current || current.kind !== kind || current.sourceTier !== sourceTier)
      return null;
    if (current.kind === "traits") {
      const [first, second] = current.traits;
      if (!first || !second || first !== firstTrait || second !== secondTrait)
        return null;
      return [
        [t(builderCopy.traitOne, language), t(traitCopy[first].label, language)],
        [t(builderCopy.traitTwo, language), t(traitCopy[second].label, language)],
      ];
    }
    if (current.kind === "experiences") {
      const [first, second] = current.experienceIds;
      if (
        !first ||
        !second ||
        first !== firstExperience ||
        second !== secondExperience
      )
        return null;
      return [first, second].map((id, index) => [
        `${t(builderCopy.experience, language)} ${index + 1}`,
        record.experiences.find((experience) => experience.id === id)?.name ??
          "",
      ]);
    }
    if (current.kind === "domainCard" || current.kind === "subclass") {
      const stored = selectedCardDefinitionId(record, current.cardInstanceId);
      if (!stored || stored !== definitionId) return null;
      return [
        [
          t(
            current.kind === "domainCard"
              ? builderCopy.domainCard
              : builderCopy.subclassCard,
            language,
          ),
          [...domainCards, ...subclassCards].find((card) => card.id === stored)
            ?.content.name ?? "",
        ],
      ];
    }
    if (current.kind === "multiclass") {
      if (!multiclassConfirmed) return null;
      return [
        [
          t(builderCopy.secondaryClass, language),
          multiclassClasses.find(
            (card) => card.id === confirmedMulticlass.classId,
          )?.content.name ?? "",
        ],
        [t(builderCopy.additionalDomain, language), confirmedMulticlass.domain],
        [
          t(builderCopy.foundation, language),
          multiclassFoundations.find(
            (card) => card.id === confirmedMulticlass.foundationId,
          )?.content.name ?? "",
        ],
      ];
    }
    // Hit Points, Stress, Evasion, Proficiency: nothing further to choose.
    return [];
  })();

  const apply = () => {
    try {
      let next: PlayerCharacterRecord;
      if (
        kind === "hitPoints" ||
        kind === "stress" ||
        kind === "evasion" ||
        kind === "proficiency"
      ) {
        next = setProgressionAdvancement(record, level, slot, {
          kind,
          sourceTier,
        });
      } else if (kind === "traits") {
        next = setProgressionAdvancement(record, level, slot, {
          kind,
          sourceTier,
          traits: [firstTrait || null, secondTrait || null],
        });
      } else if (kind === "experiences") {
        next = setProgressionAdvancement(record, level, slot, {
          kind,
          sourceTier,
          experienceIds: [firstExperience || null, secondExperience || null],
        });
      } else if (kind === "domainCard") {
        next = selectAdditionalDomainAdvancement(record, {
          level,
          slot,
          sourceTier,
          definitionId,
          destination: defaultDomainDestination(
            record,
            current?.kind === "domainCard" ? current.cardInstanceId : null,
          ),
        });
      } else if (kind === "subclass") {
        next = selectSubclassAdvancement(record, {
          level,
          slot,
          sourceTier,
          definitionId,
        });
      } else if (kind === "multiclass") {
        // One confirmation writes the three choices; a changed choice
        // overwrites the previous one.
        const target = { level, slot, sourceTier };
        next = startMulticlassAdvancement(record, target);
        if (multiclassClassId !== confirmedMulticlass.classId) {
          next = selectMulticlassClass(next, {
            ...target,
            definitionId: multiclassClassId,
          });
        }
        next = selectMulticlassDomain(next, {
          ...target,
          domain: multiclassDomain as PlayerDomain,
        });
        if (
          multiclassClassId !== confirmedMulticlass.classId ||
          multiclassFoundationId !== confirmedMulticlass.foundationId
        ) {
          next = selectMulticlassFoundation(next, {
            ...target,
            definitionId: multiclassFoundationId,
          });
        }
      } else {
        throw new Error("select-advancement");
      }
      commit(next);
    } catch (error) {
      report(describeRuleError(error, language));
    }
  };

  return (
    <section
      aria-label={t(
        slot === 0 ? builderCopy.advancementOne : builderCopy.advancementTwo,
        language,
      )}
      className="rounded-lg border border-edge bg-ink p-4"
    >
      <div className="flex flex-wrap items-center justify-end gap-3">
        {current || kind ? (
          <button
            type="button"
            className="min-h-11 rounded-lg border border-edge px-3 text-sm text-mist"
            onClick={() => {
              try {
                if (current)
                  commit(clearProgressionAdvancement(record, level, slot));
                setKind("");
              } catch (error) {
                report(describeRuleError(error, language));
              }
            }}
          >
            {t(builderCopy.clear, language)}
          </button>
        ) : null}
      </div>
      <div className={current || kind ? "mt-4" : ""}>
        <AdvancementTotals
          language={language}
          record={record}
          level={level}
          slot={slot}
        />
      </div>
      <div className="mt-4 grid items-start gap-4 desk:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          {(
            Object.keys(characterCreationCatalog.advancements) as AdvancementKind[]
          ).map((option) => {
            const choices = tiers
              .filter(
                (tier) =>
                  characterCreationCatalog.advancements[option]
                    .marksBySourceTier[tier],
              )
              .map((tier) => ({
                tier,
                status: advancementOptionStatus(record, level, slot, option, tier),
                selected: kind === option && sourceTier === tier,
              }));
            if (choices.length === 0) return null;
            const optionName = t(advancementCopy[option].name, language);
            const exhausted = choices.every(
              (choice) => choice.status.reason && !choice.selected,
            );
            const reasons = [
              ...new Set(
                choices.flatMap((choice) =>
                  choice.status.reason && !choice.selected
                    ? [choice.status.reason]
                    : [],
                ),
              ),
            ];
            return (
              <div
                key={option}
                role="group"
                aria-label={optionName}
                className={`rounded-lg border p-3 ${
                  choices.some((choice) => choice.selected)
                    ? "border-gold bg-gold/5"
                    : exhausted
                      ? "border-edge/60"
                      : "border-edge"
                }`}
              >
                <h5
                  className={`font-semibold ${exhausted ? "text-mist" : "text-bone"}`}
                >
                  {optionName}
                </h5>
                <p className="mt-1 text-sm leading-relaxed text-mist">
                  {t(advancementCopy[option].description, language)}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {choices.map(({ tier, status, selected }) => (
                    <button
                      key={tier}
                      type="button"
                      aria-label={`${t(selected ? levelUpCopy.deselect : levelUpCopy.add, language)} ${optionName} · Tier ${tier}`}
                      aria-pressed={selected}
                      disabled={!selected && Boolean(status.reason)}
                      className="min-h-11 rounded-lg border border-edge px-3 text-sm text-gold aria-pressed:border-gold aria-pressed:bg-gold/10 focus-visible:outline-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:text-haze disabled:opacity-60"
                      onClick={() => chooseOption(option, tier, selected)}
                    >
                      Tier {tier} · {status.used}/{status.limit}
                      {selected ? " ✓" : ""}
                    </button>
                  ))}
                </div>
                {reasons.map((reason) => (
                  <p key={reason} className="mt-2 text-sm text-mist">
                    {choices.length > 1
                      ? `${choices
                          .filter(
                            (choice) =>
                              choice.status.reason === reason && !choice.selected,
                          )
                          .map((choice) => `Tier ${choice.tier}`)
                          .join(", ")}: `
                      : ""}
                    {t(unavailableCopy[reason], language)}
                  </p>
                ))}
              </div>
            );
          })}
          {level < 5 ? (
            <p className="text-sm text-mist">
              {t(advancementCopy.multiclass.name, language)}:{" "}
              {t(unavailableCopy.level, language)}
            </p>
          ) : null}
        </div>
        <div
          className="min-w-0 space-y-3 rounded-lg border border-edge p-3 desk:sticky desk:top-20"
          aria-live="polite"
        >
          <h5 className="font-semibold text-gold">
            {kind
              ? t(advancementCopy[kind].name, language)
              : t(levelUpCopy.chooseOption, language)}
          </h5>
          {kind === "traits" ? (
            <>
              <Field label={t(builderCopy.traitOne, language)}>
                <BuilderSelect
                  value={firstTrait}
                  onChange={(event) =>
                    setFirstTrait(event.target.value as PlayerTraitKey)
                  }
                >
                  <option value="">{t(builderCopy.none, language)}</option>
                  {traitKeys.map((trait) => (
                    <option
                      key={trait}
                      value={trait}
                      disabled={traitsMarkedElsewhere.has(trait) || trait === secondTrait}
                    >
                      {t(traitCopy[trait].label, language)}
                      {traitsMarkedElsewhere.has(trait)
                        ? ` · ${t(levelUpCopy.traitOptionMarked, language)}`
                        : ""}
                    </option>
                  ))}
                </BuilderSelect>
              </Field>
              <Field label={t(builderCopy.traitTwo, language)}>
                <BuilderSelect
                  value={secondTrait}
                  onChange={(event) =>
                    setSecondTrait(event.target.value as PlayerTraitKey)
                  }
                >
                  <option value="">{t(builderCopy.none, language)}</option>
                  {traitKeys.map((trait) => (
                    <option
                      key={trait}
                      value={trait}
                      disabled={traitsMarkedElsewhere.has(trait) || trait === firstTrait}
                    >
                      {t(traitCopy[trait].label, language)}
                      {traitsMarkedElsewhere.has(trait)
                        ? ` · ${t(levelUpCopy.traitOptionMarked, language)}`
                        : ""}
                    </option>
                  ))}
                </BuilderSelect>
              </Field>
            </>
          ) : null}
          {kind === "experiences" ? (
            <>
              {[firstExperience, secondExperience].map((value, index) => (
                <Field
                  key={index}
                  label={`${t(builderCopy.experience, language)} ${index + 1}`}
                >
                  <BuilderSelect
                    value={value}
                    onChange={(event) =>
                      (index === 0 ? setFirstExperience : setSecondExperience)(
                        event.target.value,
                      )
                    }
                  >
                    <option value="">{t(builderCopy.none, language)}</option>
                    {acquiredExperiences(record, level).map((experience) => (
                      <option key={experience.id} value={experience.id}>
                        {experience.name}
                      </option>
                    ))}
                  </BuilderSelect>
                </Field>
              ))}
            </>
          ) : null}
          {kind === "domainCard" || kind === "subclass" ? (
            <Field
              label={
                kind === "domainCard"
                  ? t(builderCopy.domainCard, language)
                  : t(builderCopy.subclassCard, language)
              }
            >
              <BuilderSelect
                value={definitionId}
                onChange={(event) => setDefinitionId(event.target.value)}
              >
                <option value="">{t(builderCopy.none, language)}</option>
                <DomainCardOptions
                  cards={kind === "domainCard"
                  ? domainCards.filter(
                      (card) =>
                        card.family === "domain" &&
                        card.level <=
                          (additionalDomainCardLevelCap(sourceTier) ??
                            Number.POSITIVE_INFINITY),
                    )
                  : subclassCards}
                  owned={
                    kind === "domainCard"
                      ? cardDefinitionsOwnedElsewhere(
                          record,
                          current?.kind === "domainCard"
                            ? current.cardInstanceId
                            : null,
                        )
                      : undefined
                  }
                  ownedLabel={t(levelUpCopy.cardAlreadyOwned, language)}
                  extraCards={extraCardDefinitions(record)}
                />
              </BuilderSelect>
            </Field>
          ) : null}
          {kind === "domainCard" ? (
            <>
              <DomainCardPreview
                definitionId={definitionId}
                language={language}
              />
            </>
          ) : null}
          {kind === "multiclass" ? (
            <>
              <Field label={t(builderCopy.secondaryClass, language)}>
                <BuilderSelect
                  value={multiclassClassId}
                  onChange={(event) => {
                    setMulticlassClassId(event.target.value);
                    setMulticlassDomain("");
                    setMulticlassFoundationId("");
                  }}
                >
                  <option value="">{t(builderCopy.none, language)}</option>
                  {multiclassClasses.map((card) => (
                    <option key={card.id} value={card.id}>
                      {cardOptionName(card)}
                    </option>
                  ))}
                </BuilderSelect>
              </Field>
              <Field label={t(builderCopy.additionalDomain, language)}>
                <BuilderSelect
                  value={multiclassDomain}
                  onChange={(event) =>
                    setMulticlassDomain(event.target.value as PlayerDomain)
                  }
                >
                  <option value="">{t(builderCopy.none, language)}</option>
                  {selectedMulticlassClass?.family === "class"
                    ? selectedMulticlassClass.domains.map((domain) => (
                        <option key={domain} value={domain}>
                          {domain}
                        </option>
                      ))
                    : null}
                </BuilderSelect>
              </Field>
              <Field label={t(builderCopy.foundation, language)}>
                <BuilderSelect
                  value={multiclassFoundationId}
                  onChange={(event) =>
                    setMulticlassFoundationId(event.target.value)
                  }
                >
                  <option value="">{t(builderCopy.none, language)}</option>
                  {multiclassFoundations.map((card) => (
                    <option key={card.id} value={card.id}>
                      {cardOptionName(card)}
                    </option>
                  ))}
                </BuilderSelect>
              </Field>
            </>
          ) : null}
          {kind &&
          !["hitPoints", "stress", "evasion", "proficiency"].includes(kind) ? (
            <button
              type="button"
              disabled={
                !kind ||
                Boolean(
                  kind &&
                  advancementOptionStatus(record, level, slot, kind, sourceTier)
                    .reason,
                ) ||
                (kind === "multiclass" && !multiclassReady) ||
                // Nothing to confirm: the controls show what is stored.
                confirmedRows !== null
              }
              onClick={apply}
              className="mt-4 min-h-11 rounded-lg border border-gold bg-gold/10 px-4 font-semibold text-gold disabled:opacity-50"
            >
              {t(builderCopy.confirm, language)}
            </button>
          ) : null}
          {confirmedRows ? (
            <div
              role="status"
              className="mt-3 rounded-lg border border-gold bg-gold/10 p-3"
            >
              <p className="text-sm font-semibold text-gold">
                ✓ {t(levelUpCopy.advancementConfirmed, language)} ·{" "}
                {kind ? t(advancementCopy[kind].name, language) : ""}
              </p>
              {confirmedRows.length > 0 ? (
                <dl className="mt-2 grid gap-1 text-sm text-bone">
                  {confirmedRows.map(([label, value]) => (
                    <div key={label} className="flex flex-wrap gap-x-2">
                      <dt className="text-mist">{label}:</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function LevelUpSection({
  language,
  record,
  assessment,
  commit,
  report,
  selectedLevel,
}: BuilderSectionProps) {
  const locale = resourceLanguage(language);
  const entry = record.progression.levels.find(
    (candidate) => candidate.level === selectedLevel,
  );
  const scope = assessment.byScope[`level:${selectedLevel}`];
  const multiclassDomains = eligibleMulticlassDomains(record, assessment, selectedLevel);
  const domainCards = getCards(locale, { family: "domain" }).filter(
    (card) => domainEligibleAtLevel(record, card.id, selectedLevel, multiclassDomains),
  );
  const [collapsed, setCollapsed] = useState(false);
  // Opens on the first Advancement still to choose.
  const [editingSlot, setEditingSlot] = useState<0 | 1>(() => {
    const complete = (slot: 0 | 1) =>
      assessment.nodes.find(
        (node) => node.id === `level:${selectedLevel}.advancement.${slot}`,
      )?.status === "complete";
    return complete(0) && !complete(1) ? 1 : 0;
  });
  const [firstSlotWasComplete, setFirstSlotWasComplete] = useState(
    () =>
      assessment.nodes.find(
        (node) => node.id === `level:${selectedLevel}.advancement.0`,
      )?.status === "complete",
  );
  const [domainDefinitionId, setDomainDefinitionId] = useState(
    entry ? selectedCardDefinitionId(record, entry.domainCardInstanceId) : "",
  );
  const tierExperience = entry?.tierExperienceId
    ? record.experiences.find(
        (experience) => experience.id === entry.tierExperienceId,
      )
    : undefined;
  const [experienceDraft, setExperienceDraft] = useState(
    tierExperience?.name ?? "",
  );
  const hasMulticlass = record.progression.levels.some((candidate) =>
    candidate.advancements.some(
      (selection) => selection?.kind === "multiclass",
    ),
  );

  const companion = record.companion ?? createRangerCompanion();
  const companionIndex = companionExperienceIndex(record, selectedLevel);
  const companionProgress = companionLevel(record);
  const trainingRequirements = companionTrainingRequirements(
    record,
    selectedLevel,
  );
  const progress = (suffix: string) => {
    const nodes = assessment.nodes.filter(
      (item) =>
        item.scope === `level:${selectedLevel}` &&
        item.id.startsWith(`level:${selectedLevel}.${suffix}`),
    );
    const leaves = (items: typeof nodes): typeof nodes =>
      items.flatMap((item) =>
        // An Advancement counts once, even when it holds several choices.
        suffix !== "advancement" &&
        item.status !== "invalid" &&
        item.children?.length
          ? leaves(item.children)
          : [item],
      );
    const choices = leaves(nodes);
    const done = choices.filter((item) => item.status === "complete").length;
    return { done, total: choices.length };
  };
  const counter = (suffix: string) => {
    const { done, total } = progress(suffix);
    return `${done}/${total}`;
  };
  const isComplete = (suffix: string) => {
    const { done, total } = progress(suffix);
    return total > 0 && done === total;
  };

  // Confirming the first Advancement moves straight on to the second one.
  const slotComplete = (slot: 0 | 1) =>
    assessment.nodes.find(
      (node) => node.id === `level:${selectedLevel}.advancement.${slot}`,
    )?.status === "complete";
  const firstSlotComplete = slotComplete(0);
  if (firstSlotComplete !== firstSlotWasComplete) {
    setFirstSlotWasComplete(firstSlotComplete);
    if (firstSlotComplete && editingSlot === 0 && !slotComplete(1)) {
      setEditingSlot(1);
    }
  }

  const selectedContent = entry ? (
    <div id="selected-level-content" className="my-4 min-w-0 space-y-4">
      <section
        aria-labelledby="level-summary-title"
        className="mb-6 rounded-lg border border-gold-dim bg-gold/5 p-4"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-gold">
          {t(levelUpCopy.editingLevel, language)}
        </p>
        <h3
          id="level-summary-title"
          className="mt-1 font-display text-xl font-bold text-bone"
        >
          {t(builderCopy.levelTier, language)
            .replace("{level}", String(selectedLevel))
            .replace("{tier}", String(characterTier(selectedLevel)))}
        </h3>
        <p className="mt-2 text-sm text-mist">
          {scope?.completed ?? 0}/{scope?.total ?? 0}{" "}
          {t(builderCopy.complete, language)} · {scope?.pending ?? 0}{" "}
          {t(builderCopy.pending, language)} · {scope?.invalid ?? 0}{" "}
          {t(builderCopy.invalid, language)}
        </p>
      </section>
      {hasMulticlass ? (
        <p className="mb-6 rounded-lg border border-edge bg-ink p-4 text-sm leading-relaxed text-mist">
          {t(builderCopy.multiclassSubclassLimit, language)}
        </p>
      ) : null}

      {isTierAchievementLevel(selectedLevel) ? (
        <LevelModule
          className="rounded-lg border border-edge bg-ink p-4"
          title={`${t(levelUpCopy.achievement, language)} · ${counter("tier-experience")}`}
          complete={isComplete("tier-experience")}
          collapseWhenComplete="blur"
        >
          <p className="my-3 text-sm leading-relaxed text-mist">
            {t(levelUpCopy.achievementHelp, language)}
          </p>
          <Field label={t(builderCopy.tierExperience, language)}>
            <input
              className={fieldClass}
              value={experienceDraft}
              onChange={(event) => {
                setExperienceDraft(event.target.value);
                try {
                  commit(
                    setTierExperience(
                      record,
                      selectedLevel,
                      event.target.value,
                    ),
                  );
                } catch (error) {
                  report(describeRuleError(error, language));
                }
              }}
            />
          </Field>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            {experienceExampleGroups.map((group) => (
              <div key={group.label.en}>
                <dt className="text-sm font-semibold text-bone">
                  {t(group.label, language)}
                </dt>
                <dd className="text-sm leading-relaxed text-mist">
                  {group.examples[language].slice(0, 5).join(" · ")}
                </dd>
              </div>
            ))}
          </dl>
        </LevelModule>
      ) : null}

      <LevelModule
        className="mt-6 rounded-lg border border-edge bg-ink p-4"
        bodyClassName="mt-3 space-y-4"
        title={`${t(levelUpCopy.advancements, language)} · ${counter("advancement")}`}
        complete={isComplete("advancement")}
        collapseWhenComplete="now"
      >
        <p className="text-sm leading-relaxed text-mist">
          {t(levelUpCopy.advancementHelp, language)}
        </p>
        <div className="grid grid-cols-2 gap-3">
          {([0, 1] as const).map((slot) => (
            <button
              key={slot}
              type="button"
              aria-pressed={editingSlot === slot}
              onClick={() => setEditingSlot(slot)}
              className="min-h-11 rounded-lg border border-edge px-3 py-2 text-sm text-bone aria-pressed:border-gold aria-pressed:bg-gold/10 focus-visible:outline-2 focus-visible:outline-gold"
            >
              {t(
                slot === 0
                  ? builderCopy.advancementOne
                  : builderCopy.advancementTwo,
                language,
              )}
              <span className="mt-1 block text-xs text-mist">
                {entry.advancements[slot]
                  ? `${t(advancementCopy[entry.advancements[slot]!.kind].name, language)} · `
                  : ""}
                {t(
                  assessment.nodes.find(
                    (node) =>
                      node.id === `level:${selectedLevel}.advancement.${slot}`,
                  )?.status === "complete"
                    ? builderCopy.complete
                    : builderCopy.pending,
                  language,
                )}
              </span>
            </button>
          ))}
        </div>
        <AdvancementEditor
          key={`${selectedLevel}:${editingSlot}`}
          language={language}
          record={record}
          assessment={assessment}
          level={selectedLevel}
          slot={editingSlot}
          commit={commit}
          report={report}
        />
      </LevelModule>

      <LevelModule
        className="mt-6 rounded-lg border border-gold-dim bg-gold/5 p-4"
        title={t(levelUpCopy.automatic, language)}
      >
        <p className="mt-2 text-sm text-mist">
          {t(levelUpCopy.automaticHelp, language)}
        </p>
        <ul className="mt-3 space-y-2 text-sm text-bone">
          <li>{t(levelUpCopy.thresholds, language)}</li>
          {isTierAchievementLevel(selectedLevel) ? (
            <li>{t(levelUpCopy.proficiency, language)}</li>
          ) : null}
          {characterCreationCatalog.tiers.some(
            (tier) => tier.tier >= 3 && tier.minimumLevel === selectedLevel,
          ) ? (
            <li>{t(levelUpCopy.traits, language)}</li>
          ) : null}
        </ul>
      </LevelModule>
      {assessment.nodes.some((item) =>
        item.id.startsWith(`level:${selectedLevel}.domain-grant.`),
      ) ? (
        <LevelModule
          className="mt-6 rounded-lg border border-edge bg-ink p-4"
          bodyClassName="mt-3"
          title={`${t(levelUpCopy.grantHeading, language)} · ${counter("domain-grant")}`}
          complete={isComplete("domain-grant")}
          collapseWhenComplete="now"
        >
          <DomainGrantChoices
            scope={`level:${selectedLevel}`}
            language={language}
            record={record}
            assessment={assessment}
            commit={commit}
            report={report}
          />
        </LevelModule>
      ) : null}
      <LevelModule
        className="mt-6 rounded-lg border border-edge bg-ink p-4"
        title={`${t(levelUpCopy.domain, language)} · ${counter("domain-card")}`}
        complete={isComplete("domain-card")}
        pinnedAction={
          <ManageDomainLoadoutButton
            language={language}
            cards={record.cards}
            recall="free"
            extraInstanceIds={extraCardInstanceIds(record)}
            onMove={(instanceId, zone) => {
              try {
                commit(
                  placeProgressionDomainCard(record, {
                    instanceId,
                    destination: zone,
                  }),
                );
              } catch (error) {
                return describeRuleError(error, language);
              }
            }}
          />
        }
        collapseWhenComplete="now"
        action={entry.domainCardInstanceId ? (
            <button
              type="button"
              className="min-h-11 rounded-lg border border-edge px-3 text-mist"
              onClick={() => {
                try {
                  commit(clearProgressionDomainCard(record, selectedLevel));
                  setDomainDefinitionId("");
                } catch (error) {
                  report(describeRuleError(error, language));
                }
              }}
            >
              {t(builderCopy.clear, language)}
            </button>
          ) : null}
      >
        <p className="mt-3 text-sm leading-relaxed text-mist">
          {t(levelUpCopy.domainHelp, language)}
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label={t(builderCopy.domainCard, language)}>
            <BuilderSelect
              value={domainDefinitionId}
              onChange={(event) => setDomainDefinitionId(event.target.value)}
            >
              <option value="">{t(builderCopy.none, language)}</option>
              <DomainCardOptions
                cards={domainCards}
                owned={cardDefinitionsOwnedElsewhere(
                  record,
                  entry.domainCardInstanceId,
                )}
                ownedLabel={t(levelUpCopy.cardAlreadyOwned, language)}
                extraCards={extraCardDefinitions(record)}
              />
            </BuilderSelect>
          </Field>
        </div>
        <DomainCardPreview
          definitionId={domainDefinitionId}
          language={language}
        />
        <button
          type="button"
          disabled={!domainDefinitionId}
          className="mt-4 min-h-11 rounded-lg border border-gold bg-gold/10 px-4 font-semibold text-gold disabled:opacity-50"
          onClick={() => {
            try {
              commit(
                selectProgressionDomainCard(record, {
                  level: selectedLevel,
                  definitionId: domainDefinitionId,
                  destination: defaultDomainDestination(
                    record,
                    entry.domainCardInstanceId,
                  ),
                }),
              );
            } catch (error) {
              report(describeRuleError(error, language));
            }
          }}
        >
          {t(builderCopy.confirm, language)}
        </button>
      </LevelModule>
      {hasBeastboundCompanion(record) ? (
        <>
          {companionIndex !== null ? (
            <LevelModule
              className="mt-6 rounded-lg border border-edge bg-ink p-4"
              title={`5 · ${t(levelUpCopy.companionExperience, language)} · ${counter("companion-experience")}`}
              complete={isComplete("companion-experience")}
              collapseWhenComplete="blur"
            >
              <p className="my-3 text-sm text-mist">
                {t(levelUpCopy.companionExperienceHelp, language)}
              </p>
              <CompanionExperienceEditor
                companion={companion}
                level={companionProgress}
                index={companionIndex}
                language={language}
                onChange={(next) => commit({ ...record, companion: next })}
              />
              <CompanionExperienceExamples language={language} />
            </LevelModule>
          ) : null}
          {selectedLevel === companionProgress.joinedAtLevel ? (
            <p className="mt-6 rounded-lg border border-edge bg-ink p-4 text-sm leading-relaxed text-mist">
              {t(levelUpCopy.companionJoined, language).replace(
                "{level}",
                String(selectedLevel + 1),
              )}
            </p>
          ) : null}
          {trainingRequirements.length > 0 ? (
            <LevelModule
              className="mt-6 rounded-lg border border-edge bg-ink p-4"
              title={`${companionIndex !== null ? 6 : 5} · ${t(levelUpCopy.training, language)} · ${
                trainingRequirements.filter(
                  (item) => companion.training.length > item.index,
                ).length
              }/${trainingRequirements.length}`}
            >
              <p className="mt-3 text-sm leading-relaxed text-mist">
                {t(levelUpCopy.trainingHelp, language)}
              </p>
              <CompanionTrainingEditor
                companion={companion}
                level={companionProgress}
                cards={record.cards}
                language={language}
                through={(trainingRequirements.at(-1)?.index ?? -1) + 1}
                onChange={(next) => commit({ ...record, companion: next })}
                report={report}
              />
            </LevelModule>
          ) : null}
        </>
      ) : null}
    </div>
  ) : null;

  return (
    <>
      <BuilderSectionHeading
        title={t(builderCopy.levelUp, language)}
        description={t(levelUpCopy.intro, language)}
        action={
          <RulesGuide
            language={language}
            title={t(builderCopy.levelUp, language)}
            content={t(levelUpGuide, language)}
          />
        }
      />
      <div className="mb-6 max-w-sm">
        <LevelControl
          language={language}
          record={record}
          commit={commit}
          report={report}
          label={t(levelUpCopy.currentLevel, language)}
        />
      </div>
      {record.level < 2 || !entry ? (
        <p className="rounded-lg border border-edge bg-ink p-4 text-mist">
          {t(builderCopy.noAttainedLevels, language)}
        </p>
      ) : (
        <>
          <nav
            aria-label={t(builderCopy.levelChoice, language)}
            className="mb-6 flex flex-wrap gap-2"
          >
            {record.progression.levels.map((candidate) => {
              const summary = assessment.byScope[`level:${candidate.level}`];
              const current = candidate.level === selectedLevel;
              const counts = `${summary?.completed ?? 0}/${summary?.total ?? 0}`;
              const done =
                summary !== undefined && summary.completed === summary.total;
              return (
                <Link
                  key={candidate.level}
                  aria-label={`${t(builderCopy.levelTier, language)
                    .replace("{level}", String(candidate.level))
                    .replace(
                      "{tier}",
                      String(characterTier(candidate.level)),
                    )} · ${counts}`}
                  aria-expanded={current && !collapsed}
                  aria-controls={current ? "selected-level-content" : undefined}
                  aria-current={current ? "page" : undefined}
                  onClick={(event) => {
                    if (current) {
                      event.preventDefault();
                      setCollapsed((value) => !value);
                    } else setCollapsed(false);
                  }}
                  href={
                    `/personaje/${record.id}/crear?section=level-up&level=${candidate.level}` as Route
                  }
                  className="flex min-h-11 min-w-16 flex-col items-center justify-center rounded-lg border border-edge bg-ink px-3 py-1 text-bone aria-[current=page]:border-gold aria-[current=page]:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  <span className="font-display text-base font-bold leading-tight">
                    {candidate.level}
                  </span>
                  <span
                    className={`text-xs leading-tight ${done ? "text-hope-bright" : "text-mist"}`}
                  >
                    T{characterTier(candidate.level)} · {counts}
                  </span>
                </Link>
              );
            })}
          </nav>
          {collapsed ? null : selectedContent}
        </>
      )}
    </>
  );
}

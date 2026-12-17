"use client";

import { useState, type ReactNode } from "react";
import type { Route } from "next";
import Link from "next/link";
import { copy } from "@/components/character-cards/copy";
import { trainingCopy } from "@/components/player-character-builder/level-up-copy";
import { resourceLanguage, t, type Language } from "@/lib/i18n-core";
import { companionCreationProgress } from "@/lib/player-character-builder/companion";
import type {
  PlayerCharacterSheet,
  ResolvedPlayerStats,
} from "@/lib/player-character";
import { NO_ROLL_BONUS, damageRollBonus } from "@/lib/roll-bonuses";
import { rangeCopy } from "@/components/player-character-sheet/copy";
import { sourceShortName } from "@/components/player-character-sheet/presentation";
import { CardCarousel } from "@/components/character-cards/card-carousel";
import { SheetCard } from "@/components/character-cards/card-template";
import {
  FrameCorners,
  PillGroup,
  VitalRow,
} from "@/components/ui/primitives";
import { getCard } from "@/lib/card-catalog";
import type { CardStateOperation } from "@/lib/card-runtime";
import { CardUseMarks } from "@/components/character-cards/state-control";
import { findGuideSection } from "@/lib/card-guide-section";
import { LOYAL_FRIEND_USE, RANGER_COMPANION_SOURCE_REF } from "@/lib/ranger-companion";
import { FloatingModule } from "@/components/ui/floating-module";
import { InfoButton } from "@/components/ui/info-button";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  BEASTBOUND_MASTERY_DEFINITION_ID,
  RANGER_COMPANION_TRAINING,
  type ExecuteRangerCompanionActionInput,
  type RangerCompanionRecord,
  type ResolvedRangerCompanion,
} from "@/lib/ranger-companion";

export function RangerCompanionPanel({
  language,
  companion,
  character,
  hasMastery,
  loyalFriendUse,
  stats,
  damageProficiencyBonus = 0,
  onChange,
  onAction,
  onOpenRest,
}: {
  /** The owner's resolved stats: the Companion gains what applies to them. */
  stats?: ResolvedPlayerStats;
  /** The owner's active bonuses to Proficiency for damage only. */
  damageProficiencyBonus?: number;
  /** Opens the rest module; without it the downtime control acts here. */
  onOpenRest?: () => void;
  language: Language;
  companion: ResolvedRangerCompanion | null;
  character: PlayerCharacterSheet;
  hasMastery: boolean;
  /** Loyal Friend's use: the mark of its own card, shown here beside its controls. */
  loyalFriendUse?: {
    used: number;
    onChange: (operation: CardStateOperation, value?: number | string | boolean | string[]) => void;
  };
  /** Play marks only: Stress, availability, and per-rest uses. */
  onChange: (companion: RangerCompanionRecord) => void;
  onAction: (
    input: Omit<
      ExecuteRangerCompanionActionInput,
      "character" | "companion"
    >,
  ) => void;
}) {
  // Phone layout: which of Experiences and Training is shown.
  const [view, setView] = useState<"experiences" | "training">("experiences");
  const [rulesOpen, setRulesOpen] = useState(false);
  if (!companion) {
    return (
      <section id="ranger-companion" className="rounded-[14px] border border-edge bg-card p-3.5">
        <h3 className="font-display text-[11px] font-bold uppercase tracking-[0.18em] text-gold">{t(copy.rangerCompanion, language)}</h3>
        <Link
          href={`/personaje/${character.id}/crear?section=companion` as Route}
          className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-gold px-4 text-sm font-semibold text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {t(copy.companionConfigure, language)}
        </Link>
      </section>
    );
  }
  const creationProgress = companionCreationProgress(companion);
  const mutableRecord: RangerCompanionRecord = {
    name: companion.name,
    type: companion.type,
    attackDescription: companion.attackDescription,
    attackType: companion.attackType,
    experiences: companion.experiences.map(({ id, name }) => ({ id, name })),
    training: companion.training.map((selection) => ({ ...selection })),
    markedStress: companion.markedStress,
    available: companion.available,
    creatureComfortUsed: companion.creatureComfortUsed,
  };
  /** The Sheet records play; build fields are edited only in the Builder. */
  const mark = (
    patch: Partial<
      Pick<
        RangerCompanionRecord,
        "markedStress" | "available" | "creatureComfortUsed"
      >
    >,
  ) => onChange({ ...mutableRecord, ...patch });
  const builderHref =
    `/personaje/${character.id}/crear?section=companion` as Route;
  const trainingRows = Object.values(RANGER_COMPANION_TRAINING)
    .map((definition) => ({
      definition,
      selections: companion.training.filter(
        (item) => item.optionId === definition.id,
      ),
    }))
    .filter((row) => row.selections.length > 0);
  const trainingDetail = (
    selection: RangerCompanionRecord["training"][number],
  ) =>
    selection.optionId === "intelligent"
      ? companion.experiences.find(
          (experience) => experience.id === selection.experienceId,
        )?.name || null
      : selection.optionId === "vicious"
        ? t(
            selection.branch === "damage"
              ? copy.companionViciousDamage
              : copy.companionViciousRange,
            language,
          )
        : null;

  const unavailableReason = companion.available
    ? undefined
    : t(copy.companionReasonUnavailable, language);
  const toggleAvailability = () =>
    mark(
      companion.available
        ? { markedStress: companion.maxStress, available: false }
        : {
            // Back in the scene needs at least one unmarked Stress.
            markedStress: Math.min(
              companion.markedStress,
              Math.max(0, companion.maxStress - 1),
            ),
            available: true,
          },
    );
  /** The control a training performs, shown under its own row. */
  const trainingControl = (
    id: keyof typeof RANGER_COMPANION_TRAINING,
  ): ReactNode => {
    if (id === "armored") {
      return (
        <CompanionAction
          reason={unavailableReason}
          onClick={() => onAction({ action: "take-damage", useArmored: true })}
        >
          {t(copy.companionArmoredAction, language)}
        </CompanionAction>
      );
    }
    if (id === "creature-comfort") {
      const used = companion.creatureComfortUsed
        ? t(copy.companionUsedThisRest, language)
        : undefined;
      return (
        <>
          <CompanionAction
            reason={used}
            onClick={() => onAction({ action: "creature-comfort-hope" })}
          >
            {t(copy.companionComfortHope, language)}
          </CompanionAction>
          <CompanionAction
            reason={used}
            hideReason
            onClick={() => onAction({ action: "creature-comfort-stress" })}
          >
            {t(copy.companionComfortStress, language)}
          </CompanionAction>
          {companion.creatureComfortUsed ? (
            <CompanionAction onClick={() => mark({ creatureComfortUsed: false })}>
              {t(copy.restoreUse, language)}
            </CompanionAction>
          ) : null}
        </>
      );
    }
    if (id === "bonded") {
      return (
        <CompanionAction
          reason={
            unavailableReason ??
            (companion.markedStress >= companion.maxStress
              ? t(copy.companionNoUnmarkedStress, language)
              : undefined)
          }
          onClick={() => onAction({ action: "bonded" })}
        >
          {t(copy.companionBondedRoll, language)}
        </CompanionAction>
      );
    }
    return null;
  };
  const loyalReason =
    unavailableReason ??
    (loyalFriendUse?.used
      ? t(copy.companionUsedThisLongRest, language)
      : undefined);

  const masteryCard = hasMastery
    ? getCard(BEASTBOUND_MASTERY_DEFINITION_ID, resourceLanguage(language))
    : undefined;
  // The whole SRD text of the Companion, found by its source heading.
  const companionRules = findGuideSection(
    resourceLanguage(language),
    RANGER_COMPANION_SOURCE_REF.heading,
  );
  // Found by its identifier, so its name and text follow the card's language.
  const loyalFriend = masteryCard?.content.features.find(
    (feature) => feature.id === LOYAL_FRIEND_USE.featureId,
  );
  const loyalFriendText = loyalFriend?.rulesText;
  const loyalFriendName = loyalFriend?.name ?? "Loyal Friend";
  const trainingCount = trainingRows.length + (hasMastery ? 1 : 0);
  // The damage the roll opens with: the owner's Proficiency in the
  // Companion's die, plus what applies to the owner's Damage Rolls.
  const damageBonus = stats
    ? damageRollBonus(stats, companion.attack.type)
    : NO_ROLL_BONUS;
  const damageDice =
    stats?.proficiency.available && companion.attack.damageDie > 0
      ? Math.max(0, Math.floor(stats.proficiency.value) + damageProficiencyBonus)
      : null;
  const attackDie =
    companion.attack.damageDie > 0
      ? `${damageDice ?? ""}d${companion.attack.damageDie}${
          damageBonus.total > 0
            ? `+${damageBonus.total}`
            : damageBonus.total < 0
              ? damageBonus.total
              : ""
        }`
      : "—";
  const attackType = t(
    companion.attack.type === "magic"
      ? copy.companionMagic
      : copy.companionPhysical,
    language,
  );
  // On a phone the frames dissolve into one column, and Experiences and
  // Training share one place behind a selector.
  const phoneOnly = (shown: boolean) => (shown ? "" : "max-desk:hidden");

  return (
    <section
      id="ranger-companion"
      aria-label={t(copy.rangerCompanion, language)}
      className="flex min-h-0 min-w-0 max-w-full flex-1 flex-col gap-2 desk:grid desk:grid-cols-[268px_minmax(0,1fr)] desk:gap-5 desk:p-1.5"
    >
      {/* State: who the companion is, whether it is here, its Stress, and
          its Experiences. The small counterpart of the Sheet's State module. */}
      <MiniFrame className="desk:flex desk:min-h-0 desk:flex-col desk:gap-2.5 desk:overflow-y-auto desk:p-3">
        <section
          aria-label={t(copy.companionProfile, language)}
          className="order-1 flex flex-col gap-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-gold">
                {t(copy.tabCompanionLabel, language)}
              </span>
              <div className="flex items-center gap-2">
                <p className="wrap-break-word font-display text-[22px] font-bold leading-[1.05] tracking-[0.04em] text-bone">
                  {companion.name || t(copy.rangerCompanion, language)}
                </p>
                {companionRules ? (
                  <InfoButton
                    aria-haspopup="dialog"
                    label={t(copy.companionRules, language)}
                    active={rulesOpen}
                    onClick={() => setRulesOpen(true)}
                  />
                ) : null}
              </div>
              <p className="wrap-break-word text-[13px] text-ash">
                {companion.type || "—"}
              </p>
            </div>
            <div className="flex h-[58px] w-[54px] flex-none flex-col items-center justify-center rounded-xl border border-gold bg-field">
              <span className="font-mono text-xl font-bold leading-none text-bone">
                {companion.evasion}
              </span>
              <span className="mt-[3px] font-display text-[8.5px] font-bold uppercase tracking-[0.12em] text-gold">
                {t(copy.companionEvasion, language)}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 font-display text-[10px] font-bold uppercase tracking-[0.1em] ${
                companion.available
                  ? "border-gold text-gold-bright"
                  : "border-blood-bright text-blood-bright"
              }`}
            >
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ${
                  companion.available ? "bg-gold" : "bg-blood-bright"
                }`}
              />
              {t(
                companion.available
                  ? copy.companionAvailable
                  : copy.companionUnavailable,
                language,
              )}
            </span>
            <CompanionAction onClick={toggleAvailability}>
              {t(
                companion.available
                  ? copy.companionMarkUnavailable
                  : copy.companionMarkAvailable,
                language,
              )}
            </CompanionAction>
            {creationProgress.complete ? null : (
              <Link href={builderHref} className={linkClass}>
                {t(copy.companionIncomplete, language)}
              </Link>
            )}
          </div>
        </section>

        <section
          aria-label={t(copy.chipStress, language)}
          className="order-2 flex flex-col gap-1.5"
        >
          <VitalRow
            label={t(copy.chipStress, language)}
            marked={companion.markedStress}
            total={companion.maxStress}
            tone="fear"
            decreaseLabel={t(copy.companionStressClear, language)}
            increaseLabel={t(copy.companionStressMark, language)}
            onDecrease={() =>
              mark({ markedStress: companion.markedStress - 1, available: true })
            }
            onIncrease={() => {
              const markedStress = companion.markedStress + 1;
              mark({
                markedStress,
                // Marking Stress never brings an absent Companion back.
                available:
                  companion.available && markedStress < companion.maxStress,
              });
            }}
          />
          <p className="text-[12.5px] leading-[1.3] text-mist">
            {t(copy.companionStressRule, language)}
          </p>
          <div className="flex flex-wrap gap-2">
            {onOpenRest ? (
              // Downtime moves live in the rest module; this is a second way in.
              <CompanionAction onClick={onOpenRest}>
                {t(copy.companionOpenRest, language)}
              </CompanionAction>
            ) : (
              <CompanionAction
                reason={
                  character.marked.stress === 0
                    ? t(copy.companionNoOwnStress, language)
                    : undefined
                }
                onClick={() =>
                  onAction({ action: "downtime-clear-stress", amount: 1 })
                }
              >
                {t(copy.companionDowntime, language)}
              </CompanionAction>
            )}
          </div>
        </section>

        <section
          aria-label={t(copy.companionExperiences, language)}
          className={`order-5 flex flex-col rounded-xl border border-edge bg-field px-2.5 py-2 ${phoneOnly(view === "experiences")}`}
        >
          <h3 className="mb-1 font-display text-[10.5px] font-bold uppercase tracking-[0.14em] text-bone">
            {t(copy.experiences, language)}
          </h3>
          <p className="mb-1.5 text-[12.5px] leading-[1.3] text-mist">
            {t(copy.companionCommandRule, language)}
          </p>
          <ul>
            {companion.experiences.map((experience) => (
              <li
                key={experience.id}
                className="flex min-h-[38px] min-w-0 items-center justify-between gap-1.5 border-t border-edge-soft py-0.5"
              >
                <span className="min-w-0 wrap-break-word text-[14.5px] text-bone">
                  {experience.name || "—"}{" "}
                  <strong className="font-mono text-xs text-gold">
                    +{experience.modifier}
                  </strong>
                </span>
                {experience.name ? (
                  <CompanionAction
                    small
                    reason={unavailableReason}
                    hideReason
                    label={t(copy.companionCommandWith, language).replace(
                      "{name}",
                      experience.name,
                    )}
                    onClick={() =>
                      onAction({
                        action: "command",
                        spendHopeForExperience: true,
                        experienceId: experience.id,
                      })
                    }
                  >
                    {t(copy.companionCommandShort, language)}
                  </CompanionAction>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      </MiniFrame>

      <div className="order-3 flex min-h-0 min-w-0 flex-col gap-2 max-desk:contents desk:gap-5">
        {/* Action: the Command and the attack with its two rolls. */}
        <MiniFrame
          as="section"
          aria-label={t(copy.companionAction, language)}
          className="order-3 flex flex-none flex-wrap items-stretch gap-2 max-desk:!flex desk:p-2.5"
        >
          <div className="flex flex-none flex-col items-start justify-center gap-1 max-desk:basis-full">
            <button
              type="button"
              disabled={Boolean(unavailableReason)}
              onClick={() => onAction({ action: "command" })}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold bg-linear-to-b from-gold/25 to-gold/8 py-1.5 pl-3 pr-4 font-display text-[11px] font-bold uppercase tracking-[0.14em] text-gold-bright shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:from-gold/35 hover:to-gold/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:opacity-35"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-[18px] flex-none fill-current"
              >
                <ellipse cx="6" cy="10.5" rx="2" ry="2.7" />
                <ellipse cx="10" cy="6" rx="2" ry="2.8" />
                <ellipse cx="14.6" cy="6" rx="2" ry="2.8" />
                <ellipse cx="18.5" cy="10.5" rx="2" ry="2.7" />
                <path d="M12.3 11.5c-2.6 0-5.3 3.2-5.3 5.7 0 1.6 1.2 2.3 2.6 2.3 1 0 1.8-.5 2.7-.5s1.7.5 2.7.5c1.4 0 2.6-.7 2.6-2.3 0-2.5-2.7-5.7-5.3-5.7Z" />
              </svg>
              {t(copy.companionCommand, language)}
            </button>
            {unavailableReason ? (
              <span className="max-w-44 text-xs leading-snug text-ash">
                {unavailableReason}
              </span>
            ) : null}
          </div>
          <section
            aria-label={t(copy.companionAttackAndDamage, language)}
            className="flex min-w-0 flex-[1_1_15rem] flex-col justify-center gap-1 rounded-[10px] border border-edge bg-field px-2.5 py-2"
          >
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
              <div className="flex min-w-0 flex-[1_1_7rem] flex-col gap-px">
                <span className="font-display text-[10px] font-bold uppercase tracking-[0.16em] text-gold">
                  {t(copy.companionAttack, language)}
                </span>
                <p className="wrap-break-word text-[17px] font-semibold leading-[1.2] text-bone">
                  {companion.attackDescription || "—"}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <CompanionAction
                  primary
                  reason={unavailableReason}
                  hideReason
                  onClick={() => onAction({ action: "attack" })}
                >
                  {t(copy.companionAttackRoll, language)}
                </CompanionAction>
                <CompanionAction
                  reason={unavailableReason}
                  hideReason
                  onClick={() => onAction({ action: "attack-damage" })}
                >
                  {t(copy.companionDamageRoll, language)}
                </CompanionAction>
              </div>
            </div>
            <p className="text-[12.5px] leading-[1.3] text-mist">
              {t(rangeCopy[companion.attack.range], language)} ·{" "}
              <strong className="font-mono text-ash">{attackDie}</strong>{" "}
              {attackType} — {t(copy.companionAttackRule, language)}
            </p>
            {damageBonus.parts.length > 0 ? (
              <p
                data-companion-damage-bonus
                className="text-[12.5px] leading-[1.3] text-gold-bright"
              >
                {damageBonus.parts
                  .map(
                    (part) =>
                      `${part.value >= 0 ? "+" : "−"}${Math.abs(part.value)} ${sourceShortName(part.source, language)}`,
                  )
                  .join(" · ")}
              </p>
            ) : null}
          </section>
        </MiniFrame>

        {/* Phone only: Experiences and Training share the space below. */}
        <div className="order-4 flex-none desk:hidden">
          <PillGroup
            label={t(copy.companionSection, language)}
            value={view}
            onChange={setView}
            options={[
              {
                value: "experiences",
                label: t(copy.experiences, language),
                count: companion.experiences.length,
              },
              {
                value: "training",
                label: t(copy.companionTraining, language),
                count: trainingCount,
              },
            ]}
          />
        </div>

        {/* Training as small cards; each card owns the control of its mechanic. */}
        <MiniFrame
          as="section"
          aria-label={`${t(copy.companionTraining, language)} ${companion.training.length}/${companion.trainingBudget}`}
          className={`order-5 flex min-h-0 flex-1 flex-col desk:p-2.5 ${
            view === "training"
              ? "max-desk:!flex max-desk:h-[400px] max-desk:flex-none"
              : "max-desk:!hidden"
          }`}
        >
          <CardCarousel
            language={language}
            label={t(copy.companionTraining, language)}
            resetKey="training"
            emptyMessage={t(copy.companionNoTraining, language)}
            leading={
              <span className="flex min-h-10 items-center gap-2 rounded-full bg-gold px-[18px] font-display text-[11px] font-bold uppercase tracking-[0.12em] text-ink max-desk:hidden">
                {t(copy.companionTraining, language)}
                <span className="font-mono tracking-normal">
                  {companion.training.length}/{companion.trainingBudget}
                </span>
              </span>
            }
            trailing={
              <Link
                href={builderHref}
                title={t(copy.companionBuilderOnly, language)}
                className="mr-1.5 flex min-h-11 items-center text-sm text-gold underline underline-offset-2 hover:text-gold-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright"
              >
                {t(copy.companionEdit, language)}
              </Link>
            }
          >
            {trainingRows.map(({ definition, selections }, index) => {
              const details = selections
                .map(trainingDetail)
                .filter((detail): detail is string => Boolean(detail));
              const control = trainingControl(definition.id);
              return (
                <SheetCard
                  key={definition.id}
                  name={t(trainingCopy[definition.id].name, language)}
                  eyebrow={[
                    t(copy.companionTraining, language),
                    selections.length > 1 ? `×${selections.length}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  footer={[
                    details.length > 0 ? details.join(", ") : null,
                    `${index + 1}/${trainingCount}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  controls={control ?? undefined}
                >
                  {t(trainingCopy[definition.id].description, language)}
                </SheetCard>
              );
            })}
            {hasMastery ? (
              <SheetCard
                key="loyal-friend"
                name={loyalFriendName}
                uses={
                  loyalFriendUse ? (
                    <CardUseMarks
                      language={language}
                      label={loyalFriendName}
                      showLabel={false}
                      refresh="longRest"
                      used={loyalFriendUse.used}
                      limit={1}
                      readOnly={false}
                      onChange={loyalFriendUse.onChange}
                    />
                  ) : undefined
                }
                eyebrow={masteryCard?.content.name ?? "Beastbound"}
                footer={`${trainingCount}/${trainingCount}`}
                controls={
                  <>
                    <CompanionAction
                      reason={loyalReason}
                      onClick={() =>
                        onAction({ action: "loyal-friend", absorb: "owner-hp" })
                      }
                    >
                      {t(copy.companionLoyalOwner, language)}
                    </CompanionAction>
                    <CompanionAction
                      reason={loyalReason}
                      hideReason
                      onClick={() =>
                        onAction({
                          action: "loyal-friend",
                          absorb: "companion-stress",
                        })
                      }
                    >
                      {t(copy.companionLoyalCompanion, language)}
                    </CompanionAction>
                  </>
                }
              >
                {loyalFriendText}
              </SheetCard>
            ) : null}
          </CardCarousel>
        </MiniFrame>
      </div>
      {rulesOpen && companionRules ? (
        <FloatingModule
          eyebrow={t(copy.rangerCompanion, language)}
          title={t(copy.companionRules, language)}
          closeLabel={t(copy.moduleClose, language)}
          onClose={() => setRulesOpen(false)}
          size="xl"
        >
          <div className="info-prose">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{companionRules}</ReactMarkdown>
          </div>
        </FloatingModule>
      ) : null}
    </section>
  );
}

const linkClass =
  "inline-flex min-h-11 items-center rounded-[10px] border border-gold-dim px-3 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-gold no-underline hover:border-gold hover:text-gold-bright focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright";

/**
 * A gold frame of the Companion's small sheet. On a phone it dissolves: its
 * children join the single column of the view, which is already framed.
 */
function MiniFrame({
  as: Tag = "div",
  className = "",
  children,
  ...rest
}: {
  as?: "div" | "section";
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
}) {
  return (
    <Tag
      // The gold frame of `goldFrameClass`, spelled out for desktop widths only.
      className={`max-desk:contents desk:relative desk:rounded-[4px] desk:border desk:border-gold-dim desk:bg-ink desk:shadow-[inset_0_0_0_4px_var(--color-ink),inset_0_0_0_5px_rgb(212_168_67/0.3)] ${className}`}
      {...rest}
    >
      <FrameCorners className="max-desk:hidden" />
      {children}
    </Tag>
  );
}

/**
 * A Companion control. One that cannot be used now stays visible, disabled,
 * with its reason beside it (once per group: `hideReason` on its siblings).
 */
function CompanionAction({
  children,
  reason,
  hideReason = false,
  primary = false,
  small = false,
  label,
  onClick,
}: {
  /** A compact control inside a list row (44 px hit area on touch). */
  small?: boolean;
  /** Full accessible name when the visible text is shortened. */
  label?: string;
  children: ReactNode;
  reason?: string;
  hideReason?: boolean;
  primary?: boolean;
  onClick: () => void;
}) {
  return (
    <>
      <button
        type="button"
        disabled={Boolean(reason)}
        title={reason}
        aria-label={label}
        onClick={onClick}
        className={`max-w-full border leading-[1.2] text-gold-bright ${
          small
            ? "min-h-8 rounded-lg px-2 text-[12.5px] pointer-coarse:min-h-11"
            : "min-h-11 rounded-[10px] px-3 py-1 text-sm"
        } focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:opacity-35 ${
          primary
            ? "border-gold bg-gold/14 hover:bg-gold/25"
            : "border-gold-dim hover:border-gold hover:bg-gold/10"
        }`}
      >
        {children}
      </button>
      {reason && !hideReason ? (
        <span className="basis-full text-xs leading-snug text-ash">{reason}</span>
      ) : null}
    </>
  );
}

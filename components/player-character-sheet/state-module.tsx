import {
  BreakdownButton,
  BreakdownOverlay,
  useBreakdown,
} from "@/components/player-character-sheet/breakdown-context";
import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { t, type Language, type LocalizedText } from "@/lib/i18n-core";
import {
  characterTier,
  type PlayerCharacterSheet,
  type ResolvedPlayerStat,
  type ResolvedPlayerStats,
} from "@/lib/player-character";
import type { PlayerCharacterAssessment } from "@/lib/player-character-record";
import type {
  PlayerResource,
  PlayerResourceOperation,
} from "@/lib/player-resource";
import { copy } from "@/components/player-character-sheet/copy";
import { IdentityInfo } from "@/components/player-character-sheet/identity-info";
import {
  GoldFrame,
  PipRow,
  SectionTitle,
  VitalRow,
  type PipTone,
} from "@/components/ui/primitives";
import {
  modifierTitle,
  signed,
  statLabel,
} from "@/components/player-character-sheet/presentation";

/** Pips shown for Proficiency; a higher value adds pips. */
const PROFICIENCY_PIPS = 6;

interface Vital {
  resource: PlayerResource;
  statKey: "maxHope" | "maxHp" | "maxStress" | "armorSlots";
  label: LocalizedText;
  /** Label used where space is tight (the phone layout). */
  shortLabel: LocalizedText;
  marked: number;
  stat: ResolvedPlayerStat;
  tone: PipTone;
  up: PlayerResourceOperation;
  down: PlayerResourceOperation;
  upLabel: LocalizedText;
  downLabel: LocalizedText;
}

const controlClass =
  "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[10px] border px-2.5 font-display text-[11px] font-bold uppercase tracking-[0.1em] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright";

/** The "Edit character" look, shared with the rest control beside it. */
export const stateControlClass = {
  neutral: `${controlClass} border-edge bg-card text-bone hover:border-gold-dim`,
  accent: `${controlClass} border-gold bg-gold/10 text-gold-bright hover:bg-gold/20`,
};

function PencilIcon() {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function ThresholdBand({
  id,
  label,
  note,
  shape,
}: {
  id: string;
  label: string;
  note: string;
  shape: string;
}) {
  return (
    <div
      data-threshold-band={id}
      className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-px bg-band px-0.5 text-center ${shape}`}
    >
      <span className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-bone">
        {label}
      </span>
      <span className="text-xs leading-[1.1] text-band-note">{note}</span>
    </div>
  );
}

function ThresholdPlate({
  stat,
  language,
}: {
  stat: ResolvedPlayerStat;
  language: Language;
}) {
  return (
    <BreakdownButton
      target={stat.key}
      name={`${statLabel(stat.key, language)} ${stat.available ? stat.value : "—"}`}
      language={language}
      data-stat-key={stat.key}
      title={modifierTitle(stat, language)}
      className="flex w-10 flex-none items-center justify-center rounded-lg border-2 border-gold bg-bone font-mono text-[17px] font-bold text-ink"
    >
      {stat.available ? stat.value : "—"}
    </BreakdownButton>
  );
}

/** Hope and the three marks, with their bounds, tones, and stepper names. */
function sheetVitals(
  stats: ResolvedPlayerStats,
  marked: PlayerCharacterSheet["marked"],
): { hope: Vital; marks: Vital[] } {
  const hope: Vital = {
    resource: "hope",
    statKey: "maxHope",
    label: copy.hope,
    shortLabel: copy.hope,
    marked: marked.hope,
    stat: stats.maxHope,
    tone: "gold",
    up: "gain",
    down: "spend",
    upLabel: copy.gainHope,
    downLabel: copy.spendHope,
  };
  const marks: Vital[] = [
    {
      resource: "hp",
      statKey: "maxHp",
      label: copy.hitPoints,
      shortLabel: copy.hitPointsShort,
      marked: marked.hp,
      stat: stats.maxHp,
      tone: "blood",
      up: "mark",
      down: "clear",
      upLabel: copy.markHitPoint,
      downLabel: copy.clearHitPoint,
    },
    {
      resource: "stress",
      statKey: "maxStress",
      label: copy.stress,
      shortLabel: copy.stress,
      marked: marked.stress,
      stat: stats.maxStress,
      tone: "fear",
      up: "mark",
      down: "clear",
      upLabel: copy.markStress,
      downLabel: copy.clearStressSlot,
    },
    {
      resource: "armorSlots",
      statKey: "armorSlots",
      label: copy.armorSlots,
      shortLabel: copy.armor,
      marked: Math.min(marked.armorSlots, stats.armorSlots.value),
      stat: stats.armorSlots,
      tone: "ash",
      up: "mark",
      down: "clear",
      upLabel: copy.markArmorSlot,
      downLabel: copy.clearArmorSlot,
    },
  ];
  return { hope, marks };
}

type VitalChange = (
  resource: PlayerResource,
  operation: PlayerResourceOperation,
) => void;

function SheetVital({
  vital,
  language,
  onVitalChange,
  dense = false,
}: {
  vital: Vital;
  language: Language;
  onVitalChange: VitalChange;
  dense?: boolean;
}) {
  const openBreakdown = useBreakdown();
  return (
    <div
      data-stat-key={vital.statKey}
      title={modifierTitle(vital.stat, language)}
      className="min-w-0"
    >
      <VitalRow
        dense={dense}
        label={t(dense ? vital.shortLabel : vital.label, language)}
        marked={vital.marked}
        total={vital.stat.value}
        tone={vital.tone}
        unavailableText={
          vital.stat.available ? undefined : t(copy.pendingShort, language)
        }
        decreaseLabel={t(vital.downLabel, language)}
        increaseLabel={t(vital.upLabel, language)}
        {...(openBreakdown
          ? {
              onInfo: () => openBreakdown(vital.statKey),
              infoLabel: `${t(vital.label, language)}. ${t(copy.viewBreakdown, language)}`,
            }
          : {})}
        onDecrease={() => onVitalChange(vital.resource, vital.down)}
        onIncrease={() => onVitalChange(vital.resource, vital.up)}
      />
    </div>
  );
}

/**
 * The character's Experiences with their modifiers. With `onUse` each one is
 * a button: it spends the Hope an Experience costs and adds its modifier to
 * the roll being prepared in the dice interface.
 */
export function ExperiencesBox({
  language,
  character,
  onUse,
  hopeAvailable = true,
  className = "",
}: {
  language: Language;
  character: PlayerCharacterSheet;
  onUse?: (experience: PlayerCharacterSheet["experiences"][number]) => void;
  /** False when the character has no Hope to spend. */
  hopeAvailable?: boolean;
  className?: string;
}) {
  return (
    <section
      aria-labelledby="sheet-experiences-title"
      className={`flex flex-col rounded-xl border border-edge bg-field px-2.5 py-2 ${className}`}
    >
      <h2
        id="sheet-experiences-title"
        className="mb-1 font-display text-[11px] font-bold uppercase tracking-[0.14em] text-bone"
      >
        {t(copy.experiences, language)}
      </h2>
      <ul>
        {character.experiences.map((experience) => (
          <li
            key={experience.id}
            className="flex min-h-7 items-center justify-between gap-2 border-t border-edge-soft"
          >
            <span className="min-w-0 wrap-break-word text-[15px] text-bone">
              {experience.name}
            </span>
            {onUse ? (
              <button
                type="button"
                data-experience-roll={experience.id}
                aria-disabled={hopeAvailable ? undefined : true}
                aria-label={t(copy.useExperience, language)
                  .replace("{name}", experience.name)
                  .replace("{value}", signed(experience.modifier))}
                title={t(copy.experienceHopeCost, language)}
                onClick={() => onUse(experience)}
                className="relative flex-none rounded-md border border-gold-dim px-2 py-px font-mono text-xs font-bold text-gold after:absolute after:-inset-2 hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright aria-disabled:opacity-40 aria-disabled:hover:border-gold-dim aria-disabled:hover:bg-transparent"
              >
                {signed(experience.modifier)}
              </button>
            ) : (
              <span className="flex-none rounded-md border border-gold-dim px-2 py-px font-mono text-xs font-bold text-gold">
                {signed(experience.modifier)}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function AssessmentNotice({
  language,
  assessment,
  editHref,
}: {
  language: Language;
  assessment?: PlayerCharacterAssessment;
  editHref?: string;
}) {
  const pending = assessment?.summary.pending ?? 0;
  const invalid = assessment?.summary.invalid ?? 0;
  if (!assessment || (pending === 0 && invalid === 0)) return null;
  const title = t(invalid > 0 ? copy.buildInvalid : copy.buildPending, language);
  const body = (
    <>
      <strong className="font-display text-[10px] font-bold uppercase tracking-[0.12em] text-gold">
        {title}
      </strong>
      <span className="font-mono text-xs text-ash">
        {t(copy.buildCounts, language)
          .replace("{pending}", String(pending))
          .replace("{invalid}", String(invalid))}
      </span>
    </>
  );
  const className =
    "flex flex-wrap items-baseline gap-x-2 gap-y-0.5 rounded-[10px] border border-gold-dim bg-gold/5 px-2.5 py-1.5 no-underline";
  return editHref ? (
    <Link
      href={editHref as Route}
      aria-label={title}
      className={`${className} hover:border-gold`}
    >
      {body}
    </Link>
  ) : (
    <aside aria-label={title} className={className}>
      {body}
    </aside>
  );
}

/**
 * The left module of the Sheet (prototype SPEC section 6): identity, level,
 * "Edit character", rest, Proficiency, Hope, damage thresholds, Hit Points,
 * Stress, Armor Slots, Experiences, and the save status. Each vital appears
 * here and nowhere else, with its controls always visible.
 */
export function StateModule({
  language,
  character,
  stats,
  marked,
  subtitle,
  editHref,
  assessment,
  restControl,
  identityAction,
  onVitalChange,
  onUseExperience,
  breakdownControl,
  damageControl,
}: {
  /** Opens the breakdown of every derived number. */
  breakdownControl?: ReactNode;
  /** The last cell of the thresholds bar: opens the damage calculator. */
  damageControl?: ReactNode;
  onUseExperience?: (
    experience: PlayerCharacterSheet["experiences"][number],
  ) => void;
  language: Language;
  character: PlayerCharacterSheet;
  stats: ResolvedPlayerStats;
  marked: PlayerCharacterSheet["marked"];
  subtitle?: string;
  editHref?: string;
  assessment?: PlayerCharacterAssessment;
  restControl?: ReactNode;
  // ARCHITECTURE EXCEPTION: rule 9. This file was past 400 lines and gained
  // the `damageControl` and `identityAction` slots. It is split by
  // `code-refactor-program`. Approved by the owner, 2026-12-17.
  /** The control at the foot of the identity bubble. */
  identityAction?: ReactNode;
  onVitalChange: VitalChange;
}) {
  const tier = characterTier(stats.level.value);
  const proficiency = stats.proficiency.value;
  const proficiencyTotal = Math.max(PROFICIENCY_PIPS, proficiency);
  const { hope, marks } = sheetVitals(stats, marked);
  const vitalRow = (vital: Vital) => (
    <SheetVital
      key={vital.resource}
      vital={vital}
      language={language}
      onVitalChange={onVitalChange}
    />
  );

  return (
    <GoldFrame
      as="section"
      aria-label={t(copy.characterState, language)}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-3.5 pb-3.5 pt-4">
        <section
          aria-label={t(copy.identity, language)}
          className="flex flex-col gap-2.5"
        >
          <div className="relative flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="font-display text-[10px] font-bold uppercase tracking-[0.16em] text-gold">
                {t(copy.sheet, language)}
              </span>
              {/* A long name drops a size so it does not push the vitals down. */}
              <h1
                className={`wrap-break-word font-display font-bold leading-[1.05] tracking-[0.04em] text-bone ${
                  character.name.length > 16 ? "text-[21px]" : "text-[30px]"
                }`}
              >
                {character.name}
              </h1>
            </div>
            <IdentityInfo language={language} character={character} action={identityAction} />
            <div
              data-stat-key="level"
              data-tier={tier}
              title={modifierTitle(stats.level, language)}
              className="flex h-[76px] w-[68px] flex-none flex-col items-center justify-center gap-px rounded-[14px] border border-gold bg-field"
            >
              <span className="font-mono text-[26px] font-bold leading-none text-bone">
                {stats.level.value}
              </span>
              <span className="font-display text-[10px] font-bold uppercase tracking-[0.16em] text-gold">
                {t(copy.level, language)}
              </span>
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-mist">
                {t(copy.tier, language)} {tier}
              </span>
            </div>
          </div>
          {editHref || restControl ? (
            <div className="flex gap-2">
              {editHref ? (
                <Link
                  href={editHref as Route}
                  className={`${stateControlClass.neutral} no-underline`}
                >
                  <PencilIcon />
                  {t(copy.editCharacter, language)}
                </Link>
              ) : null}
              {restControl}
            </div>
          ) : null}
          {breakdownControl}
          <AssessmentNotice
            language={language}
            assessment={assessment}
            editHref={editHref}
          />
        </section>

        <section
          aria-label={t(copy.countOfTotal, language)
            .replace("{label}", t(copy.proficiency, language))
            .replace("{value}", String(proficiency))
            .replace("{total}", String(proficiencyTotal))}
          data-stat-key="proficiency"
          title={modifierTitle(stats.proficiency, language)}
          className="relative flex flex-col items-center gap-[7px]"
        >
          <BreakdownOverlay
            target="proficiency"
            name={`${t(copy.proficiency, language)} ${proficiency}`}
            language={language}
          />
          <div className="w-full">
            <SectionTitle>{t(copy.proficiency, language)}</SectionTitle>
          </div>
          <PipRow
            marked={proficiency}
            total={proficiencyTotal}
            size="md"
            className="min-h-[18px] gap-[11px]"
          />
        </section>

        {vitalRow(hope)}

        <span
          aria-hidden="true"
          className="h-px flex-none bg-linear-to-r from-transparent via-gold to-transparent"
        />

        <section
          aria-label={t(copy.damageThresholds, language)}
          className="flex min-h-12 items-stretch gap-0.5"
        >
          <ThresholdBand
            id="minor"
            label={t(copy.minor, language)}
            note={t(copy.markHpCount, language).replace("{count}", "1")}
            shape="rounded-[8px_4px_4px_8px]"
          />
          <ThresholdPlate stat={stats.majorThreshold} language={language} />
          <ThresholdBand
            id="major"
            label={t(copy.major, language)}
            note={t(copy.markHpCount, language).replace("{count}", "2")}
            shape="rounded-[4px]"
          />
          <ThresholdPlate stat={stats.severeThreshold} language={language} />
          <ThresholdBand
            id="severe"
            label={t(copy.severe, language)}
            note={t(copy.markHpCount, language).replace("{count}", "3")}
            shape={damageControl ? "rounded-[4px]" : "rounded-[4px_8px_8px_4px]"}
          />
          {damageControl}
        </section>

        <section
          aria-label={t(copy.resources, language)}
          className="flex flex-col gap-3"
        >
          {marks.map(vitalRow)}
        </section>

        <ExperiencesBox
          language={language}
          character={character}
          onUse={onUseExperience}
          hopeAvailable={hope.marked > 0}
        />

        {/* Pushed to the bottom: action results (portalled in by the card
            workspace, so every tab sees them), then the save status. */}
        <div className="mt-auto flex flex-col gap-2">
          <p className="text-xs text-mist">
            {subtitle ?? t(copy.localCharacter, language)}
          </p>
        </div>
      </div>
    </GoldFrame>
  );
}

/**
 * The State block of the phone layout: name, level, edit, rest, the four
 * vitals with their steppers, and the thresholds, fixed above every view.
 */
export function CompactStateModule({
  language,
  character,
  stats,
  marked,
  editHref,
  assessment,
  restControl,
  identityAction,
  damageControl,
  onVitalChange,
}: {
  language: Language;
  character: PlayerCharacterSheet;
  stats: ResolvedPlayerStats;
  marked: PlayerCharacterSheet["marked"];
  editHref?: string;
  assessment?: PlayerCharacterAssessment;
  restControl?: ReactNode;
  /** The control at the foot of the identity bubble. */
  identityAction?: ReactNode;
  /** The last cell of the thresholds bar: opens the damage calculator. */
  damageControl?: ReactNode;
  onVitalChange: VitalChange;
}) {
  const tier = characterTier(stats.level.value);
  const { hope, marks } = sheetVitals(stats, marked);
  const plate = (stat: ResolvedPlayerStat) => (
    <BreakdownButton
      target={stat.key}
      name={`${statLabel(stat.key, language)} ${stat.available ? stat.value : "—"}`}
      language={language}
      data-stat-key={stat.key}
      title={modifierTitle(stat, language)}
      className="flex w-9 flex-none items-center justify-center rounded-md border-2 border-gold bg-bone font-mono text-sm font-bold text-ink pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:-inset-y-3 pointer-coarse:after:-inset-x-1 pointer-coarse:after:content-['']"
    >
      {stat.available ? stat.value : "—"}
    </BreakdownButton>
  );
  const band = (id: string, label: LocalizedText) => (
    <div
      data-threshold-band={id}
      className="flex min-w-0 flex-1 items-center justify-center rounded-[4px] bg-band font-display text-[9px] font-bold uppercase tracking-[0.1em] text-bone"
    >
      {t(label, language)}
    </div>
  );

  return (
    <GoldFrame
      as="section"
      aria-label={t(copy.characterState, language)}
      className="flex flex-none flex-col gap-[7px] p-2.5"
    >
      <div className="relative flex items-center gap-1.5">
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-xl font-bold leading-[1.05] tracking-[0.04em] text-bone">
            {character.name}
          </h1>
        </div>
        <IdentityInfo language={language} character={character} action={identityAction} />
        <div
          data-stat-key="level"
          data-tier={tier}
          title={`${t(copy.tier, language)} ${tier}`}
          className="flex size-11 flex-none flex-col items-center justify-center rounded-[10px] border border-gold bg-field"
        >
          <span className="font-mono text-[17px] font-bold leading-none text-bone">
            {stats.level.value}
          </span>
          <span className="mt-0.5 font-display text-[8px] font-bold uppercase tracking-[0.12em] text-gold">
            {t(copy.level, language)}
          </span>
        </div>
        {editHref ? (
          <Link
            href={editHref as Route}
            aria-label={t(copy.editCharacter, language)}
            className="grid size-11 flex-none place-items-center rounded-[10px] border border-edge bg-card text-bone no-underline hover:border-gold-dim focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
          >
            <PencilIcon />
          </Link>
        ) : null}
        {/* The rest control keeps its accessible name; its text is hidden. */}
        {restControl ? (
          <div data-compact-rest className="flex w-11 flex-none">
            {restControl}
          </div>
        ) : null}
      </div>
      <AssessmentNotice
        language={language}
        assessment={assessment}
        editHref={editHref}
      />
      <div className="grid grid-cols-2 gap-x-2.5 gap-y-1.5">
        {[hope, ...marks].map((vital) => (
          <SheetVital
            key={vital.resource}
            vital={vital}
            language={language}
            onVitalChange={onVitalChange}
            dense
          />
        ))}
      </div>
      <section
        aria-label={t(copy.damageThresholds, language)}
        className="flex h-[30px] items-stretch gap-[3px]"
      >
        {band("minor", copy.minor)}
        {plate(stats.majorThreshold)}
        {band("major", copy.major)}
        {plate(stats.severeThreshold)}
        {band("severe", copy.severe)}
        {damageControl}
      </section>
    </GoldFrame>
  );
}

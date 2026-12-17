"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { CalculatorIcon } from "@/components/icons";
import { FloatingModule } from "@/components/ui/floating-module";
import {
  applyDamageOutcome,
  damageMarks,
  damageOutcome,
  freeArmorSlots,
  freeHitPoints,
  type AppliedDamage,
  type DamageOutcome,
} from "@/lib/damage-calculator";
import { t, type Language } from "@/lib/i18n-core";
import type {
  PlayerCharacterSheet,
  ResolvedPlayerStats,
} from "@/lib/player-character";
import { copy } from "./copy";
import { damageCopy, severityName } from "./damage-calculator-copy";

const FOCUS =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright";

/** The longest damage the field takes: four digits. */
const MAX_DIGITS = 4;

/** What the Sheet says after an outcome is applied. */
export function appliedDamageText(applied: AppliedDamage, language: Language) {
  return [
    `${t(damageCopy.hitPointsMarked, language)}: ${applied.hitPoints}`,
    ...(applied.armorSlots > 0
      ? [`${t(damageCopy.armorSlotsMarked, language)}: ${applied.armorSlots}`]
      : []),
  ].join(" · ");
}

/**
 * The cell of the thresholds bar that opens the damage calculator, and the
 * calculator itself. It holds the number and the two switches only while it
 * is open; `onApply` receives the marks to make.
 */
export function DamageCalculatorControl({
  language,
  character,
  stats,
  onApply,
  className,
}: {
  language: Language;
  character: PlayerCharacterSheet;
  stats: ResolvedPlayerStats;
  onApply: (applied: AppliedDamage) => void;
  /** The size of the cell in the bar it sits in. */
  className: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={t(damageCopy.title, language)}
        aria-haspopup="dialog"
        title={t(damageCopy.title, language)}
        onClick={() => setOpen(true)}
        className={`grid flex-none place-items-center border border-gold-dim bg-field text-gold hover:border-gold hover:bg-gold/10 ${FOCUS} ${className}`}
      >
        <CalculatorIcon size={18} />
      </button>
      {open ? (
        <DamageCalculator
          language={language}
          character={character}
          stats={stats}
          onClose={() => setOpen(false)}
          onApply={(applied) => {
            setOpen(false);
            onApply(applied);
          }}
        />
      ) : null}
    </>
  );
}

function DamageCalculator({
  language,
  character,
  stats,
  onClose,
  onApply,
}: {
  language: Language;
  character: PlayerCharacterSheet;
  stats: ResolvedPlayerStats;
  onClose: () => void;
  onApply: (applied: AppliedDamage) => void;
}) {
  const fieldId = useId();
  const fieldRef = useRef<HTMLInputElement>(null);
  const [entered, setEntered] = useState("");
  const [resistance, setResistance] = useState(false);
  const [armorSlot, setArmorSlot] = useState(false);

  const thresholds = {
    major: stats.majorThreshold.value,
    severe: stats.severeThreshold.value,
  };
  const armorFree = freeArmorSlots(character, stats) > 0;
  const outcome =
    entered === ""
      ? null
      : damageOutcome({
          damage: Number(entered),
          resistance,
          armorSlot: armorSlot && armorFree,
          thresholds,
        });
  const hitPointsFree = freeHitPoints(character, stats);
  const marks = outcome ? damageMarks(character, outcome, stats) : null;
  const hitPoints = marks?.hitPoints ?? 0;
  const nothingToMark = !marks || marks.hitPoints + marks.armorSlots === 0;
  const clear = () => {
    setEntered("");
    setResistance(false);
    setArmorSlot(false);
  };

  return (
    <FloatingModule
      title={t(damageCopy.title, language)}
      closeLabel={t(damageCopy.close, language)}
      onClose={onClose}
      initialFocusRef={fieldRef}
    >
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (outcome && !nothingToMark) {
            onApply(applyDamageOutcome(character, outcome, stats));
          }
        }}
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={fieldId}
            className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-gold"
          >
            {t(damageCopy.damage, language)}
          </label>
          <input
            id={fieldId}
            ref={fieldRef}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={entered}
            onChange={(event) =>
              setEntered(event.target.value.replace(/\D/g, "").slice(0, MAX_DIGITS))
            }
            className={`min-h-11 rounded-[10px] border border-edge bg-field px-3 font-mono text-lg text-bone ${FOCUS}`}
          />
          <p className="text-sm text-ash">
            {t(copy.major, language)} {thresholds.major} · {t(copy.severe, language)}{" "}
            {thresholds.severe}
          </p>
        </div>

        <CalculatorSwitch
          label={t(damageCopy.resistance, language)}
          note={t(damageCopy.resistanceNote, language)}
          on={resistance}
          onChange={setResistance}
        />
        <CalculatorSwitch
          label={t(damageCopy.armorSlot, language)}
          note={t(armorFree ? damageCopy.armorSlotNote : damageCopy.noArmorSlot, language)}
          on={armorSlot && armorFree}
          unavailable={!armorFree}
          onChange={setArmorSlot}
        />

        <section
          aria-label={t(damageCopy.outcome, language)}
          aria-live="polite"
          className="flex min-h-[7.5rem] flex-col gap-1 rounded-[10px] border border-gold-dim bg-ink p-3"
        >
          {outcome ? (
            <OutcomeLines
              language={language}
              outcome={outcome}
              resistance={resistance}
              hitPoints={hitPoints}
              hitPointsFree={hitPointsFree}
            />
          ) : (
            <p className="text-sm text-ash">{t(damageCopy.enterDamage, language)}</p>
          )}
        </section>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            aria-disabled={nothingToMark}
            className={`min-h-11 flex-1 rounded-[10px] bg-gold px-4 font-display text-xs font-bold uppercase tracking-[0.12em] text-ink hover:bg-gold-bright aria-disabled:opacity-50 ${FOCUS}`}
          >
            {t(damageCopy.apply, language)}
          </button>
          <button
            type="button"
            onClick={clear}
            className={`min-h-11 rounded-[10px] border border-edge px-4 font-display text-xs font-bold uppercase tracking-[0.12em] text-bone hover:border-gold-dim ${FOCUS}`}
          >
            {t(damageCopy.clear, language)}
          </button>
        </div>
        {outcome && nothingToMark ? (
          <p role="status" className="text-sm text-ash">
            {t(damageCopy.nothingToMark, language)}
          </p>
        ) : null}
      </form>
    </FloatingModule>
  );
}

function OutcomeLines({
  language,
  outcome,
  resistance,
  hitPoints,
  hitPointsFree,
}: {
  language: Language;
  outcome: DamageOutcome;
  resistance: boolean;
  hitPoints: number;
  hitPointsFree: number;
}) {
  const line = (label: string, value: ReactNode) => (
    <p className="flex items-baseline justify-between gap-3 text-[15px] text-bone">
      <span className="min-w-0 text-ash">{label}</span>
      <span className="flex-none font-mono font-bold text-gold-bright">{value}</span>
    </p>
  );
  return (
    <>
      {resistance
        ? line(t(damageCopy.afterResistance, language), outcome.finalDamage)
        : null}
      {line(
        t(damageCopy.threshold, language),
        t(severityName[outcome.severity], language),
      )}
      {line(t(damageCopy.hitPointsToMark, language), hitPoints)}
      {outcome.armorSlots > 0
        ? line(t(damageCopy.armorSlotsToMark, language), outcome.armorSlots)
        : null}
      {hitPoints < outcome.hitPoints ? (
        <p className="text-sm text-ash">
          {t(damageCopy.hitPointsLost, language).replace(
            "{free}",
            String(hitPointsFree),
          )}
        </p>
      ) : null}
    </>
  );
}

function CalculatorSwitch({
  label,
  note,
  on,
  unavailable = false,
  onChange,
}: {
  label: string;
  /** What the switch does, or why it cannot be turned on. */
  note: string;
  on: boolean;
  unavailable?: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-disabled={unavailable}
      onClick={() => {
        if (!unavailable) onChange(!on);
      }}
      className={`flex min-h-11 items-center justify-between gap-3 rounded-[10px] border bg-field px-3 py-1.5 text-left hover:border-gold-dim aria-disabled:opacity-60 ${FOCUS} ${
        on ? "border-gold text-gold-bright" : "border-edge text-bone"
      }`}
    >
      <span className="flex min-w-0 flex-col">
        <span className="wrap-break-word text-[15px]">{label}</span>
        <span className="text-xs text-ash">{note}</span>
      </span>
      <span
        aria-hidden="true"
        className={`relative h-5 w-9 flex-none rounded-full border transition-colors ${
          on ? "border-gold bg-gold/30" : "border-edge bg-card"
        }`}
      >
        <span
          className={`absolute top-1/2 size-3.5 -translate-y-1/2 rounded-full transition-[left] ${
            on ? "left-[18px] bg-gold-bright" : "left-0.5 bg-mist"
          }`}
        />
      </span>
    </button>
  );
}

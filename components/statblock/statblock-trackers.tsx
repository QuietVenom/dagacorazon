"use client";

import { t, useLanguage } from "@/lib/i18n";
import type { LocalizedText } from "@/lib/i18n";
import type { TrackerConfig, TrackerState } from "@/lib/types";

const texts = {
  clear: { en: "Clear", es: "Limpiar", pt: "Limpar" },
  reverse: { en: "Reverse", es: "Invertir", pt: "Reverter" },
  countdown: {
    en: "Countdown",
    es: "Cuenta atrás",
    pt: "Contagem",
  },
  tokens: { en: "Tokens", es: "Fichas", pt: "Fichas" },
} satisfies Record<string, LocalizedText>;

const MAX_PIPS = 30;

/** A keyboard- and touch-operable row of HP/Stress pips. */
export function Pips({
  count,
  marked,
  color,
  reverse,
  onChange,
  label = "Pip",
}: {
  count: number;
  marked: number;
  color: string;
  reverse: boolean;
  onChange: (n: number) => void;
  label?: string;
}) {
  const pips = Array.from({ length: Math.min(count, MAX_PIPS) });
  return (
    <div className="flex flex-wrap gap-0.5">
      {pips.map((_, index) => {
        const position = reverse ? count - index : index + 1;
        const filled = reverse ? position <= marked : index < marked;
        const selectedPosition = reverse ? position : index + 1;
        return (
          <button
            key={index}
            type="button"
            aria-label={`${label} ${index + 1}`}
            aria-pressed={filled}
            onClick={() =>
              onChange(
                filled && selectedPosition === marked
                  ? Math.max(0, marked - 1)
                  : selectedPosition,
              )
            }
            className="flex h-7 w-7 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-iron"
          >
            <span
              aria-hidden
              className="h-4 w-4 rounded-full border-2 transition-colors"
              style={{
                borderColor: color,
                background: filled ? color : "transparent",
              }}
            />
          </button>
        );
      })}
    </div>
  );
}

function TrackerCounter({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[13px] font-semibold text-iron">{label}:</span>
      <div className="flex items-center overflow-hidden rounded-md border border-iron-soft/40">
        <button
          type="button"
          aria-label={`${label}: −`}
          onClick={() => onChange(Math.max(0, value - 1))}
          className="flex h-8 w-8 items-center justify-center text-iron transition-colors hover:bg-iron/10 focus-visible:outline-2 focus-visible:outline-iron"
        >
          −
        </button>
        <span className="min-w-6 px-1 text-center text-sm font-bold text-iron">
          {value}
        </span>
        <button
          type="button"
          aria-label={`${label}: +`}
          onClick={() => onChange(value + 1)}
          className="flex h-8 w-8 items-center justify-center text-iron transition-colors hover:bg-iron/10 focus-visible:outline-2 focus-visible:outline-iron"
        >
          +
        </button>
      </div>
    </div>
  );
}

export function StatblockTrackers({
  name,
  trackers,
  state,
  hp,
  stress,
  hpLabel,
  stressLabel,
  onChange,
}: {
  name: string;
  trackers: TrackerConfig;
  state: TrackerState;
  hp: number;
  stress: number;
  hpLabel: string;
  stressLabel: string;
  onChange: (next: TrackerState) => void;
}) {
  const { language } = useLanguage();
  const showHp = trackers.health && hp > 0;
  const showStress = trackers.health && stress > 0;
  const anyTracker =
    showHp || showStress || trackers.countdown || trackers.token;
  if (!anyTracker) return null;

  const patch = (next: Partial<TrackerState>) =>
    onChange({ ...state, ...next });

  return (
    <div className="border-t-2 border-iron/20 px-4 py-3">
      {trackers.health && (
        <div className="mb-2 flex items-center justify-between">
          <span className="font-display text-sm font-bold text-iron">
            {name}
          </span>
          <label className="flex min-h-8 cursor-pointer items-center gap-1.5 text-[13px] text-iron">
            {t(texts.reverse, language)}
            <input
              type="checkbox"
              checked={state.reverse}
              onChange={(event) => patch({ reverse: event.target.checked })}
              className="h-5 w-5 accent-pip-stress"
            />
          </label>
        </div>
      )}
      <div className="flex flex-wrap gap-x-8 gap-y-2">
        {showHp && (
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="text-[13px] font-bold text-iron">
                {hpLabel}
              </span>
              <button
                type="button"
                onClick={() => patch({ markedHp: 0 })}
                className="min-h-7 rounded bg-iron/10 px-2 text-[11px] text-iron transition-colors hover:bg-iron/20 focus-visible:outline-2 focus-visible:outline-iron"
              >
                {t(texts.clear, language)}
              </button>
            </div>
            <Pips
              count={hp}
              marked={state.markedHp}
              color="var(--color-pip-hp)"
              reverse={state.reverse}
              onChange={(markedHp) => patch({ markedHp })}
              label={hpLabel}
            />
          </div>
        )}
        {showStress && (
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="text-[13px] font-bold text-iron">
                {stressLabel}
              </span>
              <button
                type="button"
                onClick={() => patch({ markedStress: 0 })}
                className="min-h-7 rounded bg-iron/10 px-2 text-[11px] text-iron transition-colors hover:bg-iron/20 focus-visible:outline-2 focus-visible:outline-iron"
              >
                {t(texts.clear, language)}
              </button>
            </div>
            <Pips
              count={stress}
              marked={state.markedStress}
              color="var(--color-pip-stress)"
              reverse={state.reverse}
              onChange={(markedStress) => patch({ markedStress })}
              label={stressLabel}
            />
          </div>
        )}
      </div>
      {(trackers.countdown || trackers.token) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          {trackers.countdown && (
            <TrackerCounter
              label={t(texts.countdown, language)}
              value={state.countdown}
              onChange={(countdown) => patch({ countdown })}
            />
          )}
          {trackers.token && (
            <TrackerCounter
              label={t(texts.tokens, language)}
              value={state.tokens}
              onChange={(tokens) => patch({ tokens })}
            />
          )}
        </div>
      )}
    </div>
  );
}

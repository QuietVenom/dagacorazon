"use client";

import type { TrackerConfig } from "@/lib/types";
import { t, useLanguage } from "@/lib/i18n";
import { Toggle } from "@/components/workshop/workshop-fields";

const copy = {
  title: { en: "Trackers", es: "Contadores", pt: "Contadores" },
  health: { en: "Health/Stress", es: "Salud / Estrés", pt: "Vida / Estresse" },
  countdown: { en: "Countdown", es: "Cuenta atrás", pt: "Contagem regressiva" },
  token: { en: "Tokens", es: "Fichas", pt: "Fichas" },
};

export function TrackerEditor({
  hasVitals,
  trackers,
  onChange,
}: {
  hasVitals: boolean;
  trackers: TrackerConfig;
  onChange: (trackers: TrackerConfig) => void;
}) {
  const { language } = useLanguage();
  return (
    <fieldset className="mt-5 rounded-lg border border-edge bg-ink p-4">
      <legend className="px-1 font-display text-sm font-semibold text-gold">{t(copy.title, language)}</legend>
      <div className="flex flex-wrap gap-x-8 gap-y-3">
        {hasVitals && <Toggle label={t(copy.health, language)} checked={trackers.health} onChange={(health) => onChange({ ...trackers, health })} />}
        <Toggle label={t(copy.countdown, language)} checked={trackers.countdown} onChange={(countdown) => onChange({ ...trackers, countdown })} />
        <Toggle label={t(copy.token, language)} checked={trackers.token} onChange={(token) => onChange({ ...trackers, token })} />
      </div>
    </fieldset>
  );
}

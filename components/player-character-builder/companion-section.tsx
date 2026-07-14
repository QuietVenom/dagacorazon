import { builderCopy } from "@/components/player-character-builder/copy";
import {
  BuilderSectionHeading,
  BuilderSelect,
  fieldClass,
} from "@/components/player-character-builder/shell";
import type { BuilderSectionProps } from "@/components/player-character-builder/types";
import { t } from "@/lib/i18n-core";
import { companionCreationProgress } from "@/lib/player-character-builder/companion";
import {
  createRangerCompanion,
  type RangerCompanionRecord,
} from "@/lib/ranger-companion";

export function CompanionSection({
  language,
  record,
  commit,
}: BuilderSectionProps) {
  const companion = record.companion ?? createRangerCompanion();
  const progress = companionCreationProgress(record.companion);
  const update = (patch: Partial<RangerCompanionRecord>) =>
    commit({ ...record, companion: { ...companion, ...patch } });
  const updateExperience = (index: number, name: string) =>
    update({
      experiences: companion.experiences.map((experience, candidate) =>
        candidate === index ? { ...experience, name } : experience,
      ),
    });

  return (
    <div className="min-w-0">
      <BuilderSectionHeading
        title={t(builderCopy.companion, language)}
        description={t(builderCopy.companionIntro, language)}
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gold-dim bg-gold/5 p-4">
        <div>
          <p className="font-display text-sm uppercase tracking-wider text-gold">
            {t(builderCopy.companionProfile, language)}
          </p>
          <p className="mt-1 text-sm text-bone">
            {t(builderCopy.companionBaseStats, language)}
          </p>
        </div>
        <div aria-live="polite" aria-atomic="true" className="text-sm text-bone">
          <span className="font-semibold text-gold">
            {t(builderCopy.companionProgress, language)
              .replace("{filled}", String(progress.filled))
              .replace("{total}", String(progress.total))}
          </span>
          <span className="sr-only"> · {progress.complete ? t(builderCopy.companionReady, language) : t(builderCopy.companionDraft, language)}</span>
        </div>
      </div>

      <div className="grid min-w-0 gap-5 md:grid-cols-2">
        <label className="min-w-0 space-y-2 text-sm font-semibold text-bone">
          <span>{t(builderCopy.companionName, language)}</span>
          <input
            className={fieldClass}
            value={companion.name}
            onChange={(event) => update({ name: event.target.value })}
          />
        </label>
        <label className="min-w-0 space-y-2 text-sm font-semibold text-bone">
          <span>{t(builderCopy.companionKind, language)}</span>
          <input
            className={fieldClass}
            value={companion.type}
            onChange={(event) => update({ type: event.target.value })}
          />
        </label>
      </div>

      <section className="mt-7 space-y-4" aria-labelledby="companion-experiences-heading">
        <div>
          <h3 id="companion-experiences-heading" className="font-display text-lg text-gold">
            {t(builderCopy.experiences, language)} · +2
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-mist">
            {t(builderCopy.companionExperiencesHelp, language)}
          </p>
        </div>
        <div className="grid min-w-0 gap-5 md:grid-cols-2">
          {[0, 1].map((index) => (
            <label key={index} className="min-w-0 space-y-2 text-sm font-semibold text-bone">
              <span>{t(index === 0 ? builderCopy.companionExperienceOne : builderCopy.companionExperienceTwo, language)}</span>
              <input
                className={fieldClass}
                value={companion.experiences[index]?.name ?? ""}
                onChange={(event) => updateExperience(index, event.target.value)}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="mt-7 space-y-4" aria-labelledby="companion-attack-heading">
        <div>
          <h3 id="companion-attack-heading" className="font-display text-lg text-gold">
            {t(builderCopy.companionAttack, language)}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-mist">
            {t(builderCopy.companionAttackHelp, language)}
          </p>
        </div>
        <div className="grid min-w-0 gap-5 md:grid-cols-[minmax(0,1fr)_minmax(12rem,0.45fr)]">
          <label className="min-w-0 space-y-2 text-sm font-semibold text-bone">
            <span>{t(builderCopy.companionAttackName, language)}</span>
            <input
              className={fieldClass}
              value={companion.attackDescription}
              onChange={(event) => update({ attackDescription: event.target.value })}
            />
          </label>
          <label className="min-w-0 space-y-2 text-sm font-semibold text-bone">
            <span>{t(builderCopy.companionDamageType, language)}</span>
            <BuilderSelect
              value={companion.attackType}
              onChange={(event) => update({ attackType: event.target.value as RangerCompanionRecord["attackType"] })}
            >
              <option value="physical">{t(builderCopy.companionPhysical, language)}</option>
              <option value="magic">{t(builderCopy.companionMagic, language)}</option>
            </BuilderSelect>
          </label>
        </div>
      </section>

      <p className="mt-7 rounded-lg border border-edge bg-ink/60 p-4 text-sm leading-relaxed text-mist">
        {progress.complete ? t(builderCopy.companionReady, language) : t(builderCopy.companionDraft, language)}{" "}
        {t(builderCopy.companionPortraitNote, language)}
      </p>
    </div>
  );
}

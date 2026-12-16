import { t, type Language } from "@/lib/i18n-core";
import type {
  PlayerCharacterSheet,
  ResolvedPlayerStat,
  ResolvedPlayerStats,
} from "@/lib/player-character";
import { builderCopy } from "@/components/player-character-builder/copy";
import { subclassName } from "@/components/player-character-builder/subclass-choice";
import {
  copy as sheetCopy,
  domainCopy,
  traitCopy,
  traitKeys,
} from "@/components/player-character-sheet/copy";
import { signed } from "@/components/player-character-sheet/presentation";

const EMPTY = "—";

const labelClass =
  "font-display text-[10px] uppercase tracking-[0.16em] text-mist";

function TextFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className={labelClass}>{label}</dt>
      <dd className="mt-0.5 wrap-break-word text-bone">{value || EMPTY}</dd>
    </div>
  );
}

function NumberFact({
  label,
  stat,
  format = String,
}: {
  label: string;
  stat: ResolvedPlayerStat;
  format?: (value: number) => string;
}) {
  return (
    <div className="min-w-0 rounded-lg border border-edge bg-field/70 px-1 py-1.5 text-center">
      <dt className="truncate font-display text-[10px] uppercase tracking-[0.04em] text-mist sm:tracking-[0.06em] desk:tracking-[0.14em]" title={label}>
        {label}
      </dt>
      <dd className="font-display text-lg font-bold leading-tight text-bone">
        {stat.available ? format(stat.value) : EMPTY}
      </dd>
    </div>
  );
}

interface SummaryProps {
  language: Language;
  character: PlayerCharacterSheet;
  stats: ResolvedPlayerStats;
}

/**
 * Read-only identity of the character being built, shown beside its name.
 * Every value comes from the same projection the Sheet uses; a value the build
 * cannot yet determine shows a dash.
 */
export function BuilderIdentitySummary({
  language,
  character,
  stats,
}: SummaryProps) {
  const heritage = [character.ancestry, character.community]
    .filter(Boolean)
    .join(" · ");
  const domains = character.domains
    .map((domain) => t(domainCopy[domain], language))
    .join(" · ");

  return (
    <div aria-label={t(builderCopy.summary, language)} role="group">
      <dl className="grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3 desk:grid-cols-[auto_repeat(4,minmax(0,1fr))]">
        <TextFact
          label={t(builderCopy.level, language)}
          value={String(stats.level.value)}
        />
        <TextFact
          label={t(builderCopy.class, language)}
          value={character.className}
        />
        <TextFact
          label={t(builderCopy.subclass, language)}
          value={subclassName(character.subclass)}
        />
        <TextFact label={t(builderCopy.heritage, language)} value={heritage} />
        <TextFact label={t(sheetCopy.domains, language)} value={domains} />
      </dl>
    </div>
  );
}

/** Defenses first, Traits below, under the header's separator line. */
export function BuilderStatsSummary({
  language,
  stats,
}: Omit<SummaryProps, "character">) {
  return (
    <div
      aria-label={t(builderCopy.summaryStats, language)}
      role="group"
      className="mt-4 space-y-2 border-t border-edge pt-4"
    >
      <dl className="grid grid-cols-4 gap-2">
        <NumberFact
          label={t(sheetCopy.armor, language)}
          stat={stats.armorScore}
        />
        <NumberFact
          label={t(sheetCopy.evasion, language)}
          stat={stats.evasion}
        />
        <NumberFact
          label={t(builderCopy.summaryHp, language)}
          stat={stats.maxHp}
        />
        <NumberFact
          label={t(sheetCopy.stress, language)}
          stat={stats.maxStress}
        />
      </dl>
      <dl className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {traitKeys.map((trait) => (
          <NumberFact
            key={trait}
            label={t(traitCopy[trait].label, language)}
            stat={stats[trait]}
            format={signed}
          />
        ))}
      </dl>
    </div>
  );
}

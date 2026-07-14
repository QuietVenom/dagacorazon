"use client";

import { t } from "@/lib/i18n-core";
import { setCharacterLevel } from "@/lib/player-character-builder";
import { builderCopy } from "@/components/player-character-builder/copy";
import { describeRuleError } from "@/components/player-character-builder/level-up-copy";
import {
  BuilderSelect,
  Field,
} from "@/components/player-character-builder/shell";
import type { BuilderSectionProps } from "@/components/player-character-builder/types";

type LevelControlProps = Pick<
  BuilderSectionProps,
  "language" | "record" | "commit" | "report"
> & {
  /** Overrides "Level" where another Level is shown beside the control. */
  label?: string;
};

function levelRangeLabel(
  language: LevelControlProps["language"],
  from: number,
  to: number,
) {
  return t(
    from === to ? builderCopy.levelSingle : builderCopy.levelRange,
    language,
  )
    .replace("{from}", String(from))
    .replace("{to}", String(to));
}

/**
 * The character's Level, changeable in either direction with no confirmation.
 * Lowering hides higher Levels and raising restores them; the note names the
 * Levels currently saved and hidden. Shared by Getting Started and Level Up.
 */
export function LevelControl({
  language,
  record,
  commit,
  report,
  label,
}: LevelControlProps) {
  const hiddenLevels = record.dormantProgression.levels;
  const changeLevel = (level: number) => {
    const next = setCharacterLevel(record, level);
    commit(next);
    const hiddenBefore = hiddenLevels.length;
    const hiddenAfter = next.dormantProgression.levels.length;
    if (hiddenAfter > hiddenBefore) {
      report(
        t(builderCopy.levelsHidden, language).replace(
          "{levels}",
          levelRangeLabel(language, level + 1, record.level),
        ),
      );
    } else if (hiddenAfter < hiddenBefore) {
      report(
        t(builderCopy.levelsRestored, language).replace(
          "{levels}",
          levelRangeLabel(
            language,
            record.level + 1,
            record.level + hiddenBefore - hiddenAfter,
          ),
        ),
      );
    }
  };
  return (
    <div className="min-w-0">
      <Field label={label ?? t(builderCopy.level, language)}>
        <BuilderSelect
          value={record.level}
          aria-describedby={
            hiddenLevels.length > 0 ? "hidden-levels-note" : undefined
          }
          onChange={(event) => {
            try {
              changeLevel(Number(event.target.value));
            } catch (error) {
              report(describeRuleError(error, language));
            }
          }}
        >
          {Array.from({ length: 10 }, (_, index) => index + 1).map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </BuilderSelect>
      </Field>
      {/* Outside the label so the control's accessible name stays "Level". */}
      {hiddenLevels.length > 0 ? (
        <p
          id="hidden-levels-note"
          className="mt-2 rounded-lg border border-gold-dim bg-gold/5 px-3 py-2 text-sm leading-relaxed text-mist"
        >
          {t(builderCopy.hiddenLevelsNote, language).replace(
            "{levels}",
            levelRangeLabel(
              language,
              hiddenLevels[0].level,
              hiddenLevels[hiddenLevels.length - 1].level,
            ),
          )}
        </p>
      ) : null}
    </div>
  );
}

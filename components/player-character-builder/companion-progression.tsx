"use client";

import { useState } from "react";
import { t, type Language } from "@/lib/i18n-core";
import {
  assertValidRangerCompanion,
  RANGER_COMPANION_TRAINING,
  setRangerCompanionExperience,
  type RangerCompanionCardContext,
  type RangerCompanionLevel,
  type RangerCompanionRecord,
  type RangerCompanionTrainingId,
  type RangerCompanionTrainingSelection,
} from "@/lib/ranger-companion";
import { builderCopy } from "./copy";
import { companionExamples, levelUpCopy, trainingCopy } from "./level-up-copy";
import { BuilderSelect, Field, fieldClass } from "./shell";

export function CompanionExperienceEditor({
  companion,
  level,
  index,
  language,
  onChange,
}: {
  companion: RangerCompanionRecord;
  level: RangerCompanionLevel;
  index: number;
  language: Language;
  onChange: (next: RangerCompanionRecord) => void;
}) {
  const [error, setError] = useState(false);
  const experience = companion.experiences[index];
  const modifier =
    2 +
    companion.training.filter(
      (item) =>
        item.optionId === "intelligent" && item.experienceId === experience?.id,
    ).length;
  return (
    <div className="min-w-0">
      <Field
        label={`${t(builderCopy.experience, language)} ${index + 1} (+${modifier})`}
      >
        <input
          key={`${experience?.id}:${experience?.name}`}
          className={fieldClass}
          defaultValue={experience?.name ?? ""}
          aria-invalid={error || undefined}
          onBlur={(event) => {
            try {
              onChange(
                setRangerCompanionExperience(
                  companion,
                  level,
                  index,
                  event.target.value,
                ),
              );
              setError(false);
            } catch {
              setError(true);
              event.target.value = experience?.name ?? "";
            }
          }}
        />
      </Field>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-fear-bright">
          {t(levelUpCopy.inUse, language)}
        </p>
      ) : null}
    </div>
  );
}

export function CompanionExperienceExamples({
  language,
}: {
  language: Language;
}) {
  return (
    <p className="mt-3 text-sm leading-relaxed text-mist">
      <strong>{t(builderCopy.experienceExamples, language)}: </strong>
      {t(companionExamples, language)}
    </p>
  );
}

export function CompanionTrainingEditor({
  companion,
  level,
  cards,
  language,
  through,
  onChange,
  report,
}: {
  companion: RangerCompanionRecord;
  level: RangerCompanionLevel;
  cards: RangerCompanionCardContext;
  language: Language;
  through: number;
  onChange: (next: RangerCompanionRecord) => void;
  report: (message: string) => void;
}) {
  const [choosing, setChoosing] = useState<RangerCompanionTrainingId | null>(
    null,
  );
  const [target, setTarget] = useState(companion.experiences[0].id);
  const [branch, setBranch] = useState<"damage" | "range">("damage");
  const apply = (training: RangerCompanionTrainingSelection[]) => {
    try {
      const maxStress =
        3 + training.filter((item) => item.optionId === "resilient").length;
      const markedStress = Math.min(companion.markedStress, maxStress);
      const next = {
        ...companion,
        training,
        markedStress,
        available: markedStress < maxStress,
      };
      assertValidRangerCompanion(next, level, cards);
      onChange(next);
    } catch (error) {
      report(error instanceof Error ? error.message : String(error));
    }
  };
  const add = (id: RangerCompanionTrainingId) => {
    const selection: RangerCompanionTrainingSelection =
      id === "intelligent"
        ? { optionId: id, experienceId: target }
        : id === "vicious"
          ? { optionId: id, branch }
          : { optionId: id };
    apply([...companion.training, selection]);
    setChoosing(null);
  };
  return (
    <div className="mt-4 space-y-4">
      <p className="text-sm text-gold">
        {t(levelUpCopy.remaining, language).replace(
          "{count}",
          String(Math.max(0, through - companion.training.length)),
        )}
      </p>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        {Object.values(RANGER_COMPANION_TRAINING).map((option) => {
          const used = companion.training.filter(
            (item) => item.optionId === option.id,
          ).length;
          const selected = used > 0 || choosing === option.id;
          const canAdd =
            used < option.maximum && companion.training.length < through;
          const removeLast = () => {
            const index = companion.training.findLastIndex(
              (item) => item.optionId === option.id,
            );
            apply(
              companion.training.filter((_, candidate) => candidate !== index),
            );
          };
          const choose = () => {
            if (option.id === "intelligent" || option.id === "vicious")
              setChoosing(option.id);
            else add(option.id);
          };
          return (
            <div
              key={option.id}
              className={`flex min-w-0 flex-wrap items-start justify-between gap-3 rounded-lg border p-3 ${selected ? "border-gold bg-gold/5" : "border-edge"}`}
            >
              <div className="min-w-0 flex-1 basis-48">
                <h4 className="font-semibold text-bone">
                  {t(trainingCopy[option.id].name, language)} · {used}/
                  {option.maximum}
                </h4>
                <p className="mt-1 text-sm leading-relaxed text-mist">
                  {t(trainingCopy[option.id].description, language)}
                </p>
              </div>
              <button
                type="button"
                className="min-h-11 rounded-lg border border-gold-dim px-3 text-gold disabled:opacity-50"
                aria-pressed={selected}
                disabled={!selected && !canAdd}
                onClick={() => {
                  if (choosing === option.id) setChoosing(null);
                  else if (used > 0) removeLast();
                  else choose();
                }}
              >
                {t(selected ? levelUpCopy.deselect : levelUpCopy.add, language)}
              </button>
              {used > 0 ? (
                <div className="w-full space-y-2 text-sm text-mist">
                  {companion.training.map((selection, index) =>
                    selection.optionId === option.id &&
                    (selection.optionId === "intelligent" ||
                      selection.optionId === "vicious") ? (
                      <div
                        key={index}
                        className="flex items-center justify-between gap-2"
                      >
                        <span>
                          {selection.optionId === "intelligent"
                            ? companion.experiences.find(
                                (item) => item.id === selection.experienceId,
                              )?.name
                            : t(levelUpCopy[selection.branch], language)}
                        </span>
                        {used > 1 ? (
                          <button
                            type="button"
                            className="min-h-11 px-3 text-gold"
                            aria-label={`${t(levelUpCopy.deselect, language)} ${t(trainingCopy[option.id].name, language)} ${index + 1}`}
                            onClick={() =>
                              apply(
                                companion.training.filter(
                                  (_, candidate) => candidate !== index,
                                ),
                              )
                            }
                          >
                            ×
                          </button>
                        ) : null}
                      </div>
                    ) : null,
                  )}
                  {canAdd && choosing !== option.id ? (
                    <button
                      type="button"
                      className="min-h-11 rounded-lg border border-edge px-3 text-gold"
                      onClick={choose}
                    >
                      {t(levelUpCopy.addAnother, language)}
                    </button>
                  ) : null}
                </div>
              ) : null}
              {choosing === option.id ? (
                <div className="w-full space-y-3 border-t border-edge pt-3">
                  {option.id === "intelligent" ? (
                    <Field label={t(levelUpCopy.target, language)}>
                      <BuilderSelect
                        value={target}
                        onChange={(event) => setTarget(event.target.value)}
                      >
                        {companion.experiences.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name || item.id}
                          </option>
                        ))}
                      </BuilderSelect>
                    </Field>
                  ) : (
                    <Field label={t(levelUpCopy.branch, language)}>
                      <BuilderSelect
                        value={branch}
                        onChange={(event) =>
                          setBranch(event.target.value as "damage" | "range")
                        }
                      >
                        <option value="damage">
                          {t(levelUpCopy.damage, language)}
                        </option>
                        <option value="range">
                          {t(levelUpCopy.range, language)}
                        </option>
                      </BuilderSelect>
                    </Field>
                  )}
                  <button
                    type="button"
                    className="min-h-11 rounded-lg border border-gold px-3 text-gold"
                    onClick={() => {
                      add(option.id);
                      setChoosing(null);
                    }}
                  >
                    {t(builderCopy.confirm, language)}
                  </button>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

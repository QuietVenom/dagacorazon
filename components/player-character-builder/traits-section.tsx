"use client";

import { useState } from "react";
import {
  getClassCreationDefinition,
  getTraitGuidance,
  INITIAL_TRAIT_KEYS,
  type InitialTraitKey,
} from "@/lib/character-creation-catalog";
import { resourceLanguage, t } from "@/lib/i18n-core";
import {
  applyClassTraitPreset,
  setInitialTraits,
} from "@/lib/player-character-builder/commands";
import { builderCopy } from "@/components/player-character-builder/copy";
import {
  emptyInitialTraits,
  MANUAL_TRAIT_SLOTS,
  manualSlotsToTraits,
  traitsToManualSlots,
  updateManualTraitSlot,
  type ManualTraitSlotId,
} from "@/components/player-character-builder/trait-assignment";
import {
  BuilderSectionHeading,
  BuilderSelect,
  Field,
} from "@/components/player-character-builder/shell";
import type { BuilderSectionProps } from "@/components/player-character-builder/types";

function selectedDefinitionId(
  record: BuilderSectionProps["record"],
  instanceId: string | null,
) {
  return record.cards.find((card) => card.id === instanceId)?.definitionId ?? "";
}

const slotCopy: Record<ManualTraitSlotId, keyof typeof builderCopy> = {
  plusTwo: "traitForPlusTwo",
  plusOneA: "traitForPlusOneA",
  plusOneB: "traitForPlusOneB",
  minusOne: "traitForMinusOne",
};

const formatModifier = (value: number | null) =>
  value === null ? "—" : value >= 0 ? `+${value}` : String(value);

function CurrentTraitsSummary({
  language,
  locale,
  traits,
}: {
  language: BuilderSectionProps["language"];
  locale: ReturnType<typeof resourceLanguage>;
  traits: BuilderSectionProps["record"]["creation"]["traits"];
}) {
  const summary = INITIAL_TRAIT_KEYS.map((trait) => {
    const label = getTraitGuidance(trait, locale)?.label ?? trait;
    const value = traits[trait];
    const spokenValue =
      value === null ? t(builderCopy.traitPending, language) : formatModifier(value);
    return { trait, label, value, spokenValue };
  });

  return (
    <section
      aria-labelledby="current-traits-title"
      className="mt-5 rounded-xl border border-gold-dim bg-ink p-4 sm:p-5"
    >
      <div>
        <h3
          id="current-traits-title"
          className="font-display text-xl font-bold text-bone"
        >
          {t(builderCopy.currentTraits, language)}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-mist">
          {t(builderCopy.currentTraitsHelp, language)}
        </p>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 desk:grid-cols-6">
        {summary.map(({ trait, label, value, spokenValue }) => (
          <div
            key={trait}
            role="group"
            aria-label={`${label}: ${spokenValue}`}
            className={`rounded-lg border px-3 py-3 text-center ${
              value === null
                ? "border-edge bg-card text-mist"
                : "border-gold-dim bg-gold/10 text-bone"
            }`}
          >
            <dt className="truncate text-xs font-semibold uppercase tracking-[0.08em]">
              {label}
            </dt>
            <dd className="mt-1 font-display text-2xl font-bold text-gold">
              {formatModifier(value)}
            </dd>
            {value === null ? (
              <span className="mt-1 block text-xs text-mist">
                {t(builderCopy.traitPending, language)}
              </span>
            ) : null}
          </div>
        ))}
      </dl>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {summary.map(({ label, spokenValue }) => `${label}: ${spokenValue}`).join("; ")}
      </p>
    </section>
  );
}

export function TraitsSection({
  language,
  record,
  commit,
  report,
}: BuilderSectionProps) {
  const locale = resourceLanguage(language);
  const [useSuggested, setUseSuggested] = useState(false);
  const classDefinitionId = selectedDefinitionId(
    record,
    record.creation.classCardInstanceId,
  );
  const classRecommendation = getClassCreationDefinition(classDefinitionId);
  const reconstruction = traitsToManualSlots(record.creation.traits);
  const selectedTraits = new Set(Object.values(reconstruction.slots));

  const updateSlot = (slotId: ManualTraitSlotId, trait: InitialTraitKey | null) => {
    try {
      const slots = updateManualTraitSlot(reconstruction.slots, slotId, trait);
      commit(setInitialTraits(record, manualSlotsToTraits(slots)));
    } catch (error) {
      report(error instanceof Error ? error.message : String(error));
    }
  };

  return (
    <>
      <BuilderSectionHeading
        title={t(builderCopy.traits, language)}
        description={t(builderCopy.traitGuideIntro, language)}
      />

      <p className="rounded-lg border border-gold-dim bg-gold/10 px-4 py-3 font-semibold text-bone">
        {t(builderCopy.manualTraits, language)}
      </p>

      <CurrentTraitsSummary
        language={language}
        locale={locale}
        traits={record.creation.traits}
      />

      {classRecommendation ? (
        <section className="mt-6 rounded-xl border border-gold-dim bg-ink p-4 sm:p-5">
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
            <span>
              <span className="block font-display text-lg font-bold text-bone">
                {t(builderCopy.useSuggestedTraits, language)}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-mist">
                {t(builderCopy.suggestedTraitsHelp, language)}
              </span>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={useSuggested}
              className="size-5 shrink-0 accent-gold"
              onChange={(event) => {
                if (!event.target.checked) {
                  setUseSuggested(false);
                  return;
                }
                try {
                  commit(applyClassTraitPreset(record, classDefinitionId));
                  setUseSuggested(true);
                  report(t(builderCopy.presetApplied, language));
                } catch (error) {
                  report(error instanceof Error ? error.message : String(error));
                }
              }}
            />
          </label>
          <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 desk:grid-cols-6">
            {INITIAL_TRAIT_KEYS.map((trait) => (
              <div key={trait} className="rounded-lg border border-edge bg-card p-2 text-center">
                <dt className="truncate text-xs text-mist">
                  {getTraitGuidance(trait, locale)?.label ?? trait}
                </dt>
                <dd className="mt-1 font-display text-lg font-bold text-gold">
                  {formatModifier(classRecommendation.traits[trait])}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {reconstruction.status === "invalid" ? (
        <section role="alert" className="mt-6 rounded-xl border border-blood bg-blood/10 p-4">
          <h3 className="font-display text-lg font-bold text-bone">
            {t(builderCopy.invalidTraitsTitle, language)}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-mist">
            {t(builderCopy.invalidTraitsHelp, language)}
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {INITIAL_TRAIT_KEYS.map((trait) => (
              <div key={trait} className="flex justify-between gap-2 rounded-lg border border-edge bg-ink px-3 py-2">
                <dt className="text-mist">
                  {getTraitGuidance(trait, locale)?.label ?? trait}
                </dt>
                <dd className="font-bold text-bone">
                  {formatModifier(record.creation.traits[trait])}
                </dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            className="mt-4 min-h-11 rounded-lg border border-blood px-4 font-semibold text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            onClick={() => commit(setInitialTraits(record, emptyInitialTraits()))}
          >
            {t(builderCopy.resetInitialTraits, language)}
          </button>
        </section>
      ) : (
        <fieldset className="mt-6" disabled={useSuggested}>
          <legend className="font-display text-xl font-bold text-bone">
            {t(builderCopy.manualTraitAssignment, language)}
          </legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {MANUAL_TRAIT_SLOTS.map((slot) => (
              <Field
                key={slot.id}
                label={t(builderCopy[slotCopy[slot.id]], language)}
              >
                <BuilderSelect
                  disabled={useSuggested}
                  value={reconstruction.slots[slot.id] ?? ""}
                  onChange={(event) =>
                    updateSlot(
                      slot.id,
                      (event.target.value || null) as InitialTraitKey | null,
                    )
                  }
                >
                  <option value="">{t(builderCopy.none, language)}</option>
                  {INITIAL_TRAIT_KEYS.map((trait) => (
                    <option
                      key={trait}
                      value={trait}
                      disabled={
                        selectedTraits.has(trait) &&
                        reconstruction.slots[slot.id] !== trait
                      }
                    >
                      {getTraitGuidance(trait, locale)?.label ?? trait}
                    </option>
                  ))}
                </BuilderSelect>
              </Field>
            ))}
          </div>
        </fieldset>
      )}

      <section className="mt-8 border-t border-edge pt-6">
        <h3 className="font-display text-xl font-bold text-bone">
          {t(builderCopy.traitReference, language)}
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 desk:grid-cols-3">
          {INITIAL_TRAIT_KEYS.map((trait) => {
            const guidance = getTraitGuidance(trait, locale);
            return guidance ? (
              <article
                key={trait}
                className="rounded-xl border border-edge bg-ink p-4"
              >
                <h4 className="font-display text-lg font-bold text-gold">
                  {guidance.label}
                </h4>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.1em] text-bone">
                  {guidance.actionExamples.join(" · ")}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-mist">
                  {guidance.description}
                </p>
              </article>
            ) : null;
          })}
        </div>
      </section>
    </>
  );
}

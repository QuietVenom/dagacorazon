"use client";

import { useId, useRef, useState } from "react";
import { getCards } from "@/lib/card-catalog";
import type { MixedAncestryFeatureSource } from "@/lib/card-runtime";
import { resourceLanguage, t, type Language } from "@/lib/i18n-core";
import { PHONE_LAYOUT_QUERY } from "@/lib/layout-frontier";
import { FloatingDialog } from "@/components/ui/floating-dialog";

const copy = {
  originalForm: {
    en: "Original form: {ancestry}",
    es: "Forma original: {ancestry}",
    pt: "Forma original: {ancestry}",
  },
  assumedForm: {
    en: "Assumed form: {ancestry} · {feature}",
    es: "Forma asumida: {ancestry} · {feature}",
    pt: "Forma assumida: {ancestry} · {feature}",
  },
  originalHint: {
    en: "Your full Ancestry applies.",
    es: "Aplica tu Ascendencia completa.",
    pt: "Sua Ancestralidade completa se aplica.",
  },
  assumedHint: {
    en: "{ancestry}'s benefits are suspended until you return to your original form.",
    es: "Los beneficios de {ancestry} quedan suspendidos hasta que vuelvas a tu forma original.",
    pt: "Os benefícios de {ancestry} ficam suspensos até você voltar à sua forma original.",
  },
  trigger: { en: "Change Shape", es: "Cambiar de forma", pt: "Mudar de forma" },
  help: {
    en: "Choose an Ancestry and one of its features. While you hold that form, only that feature applies and your original Ancestry's benefits are suspended. Changing shape uses a downtime move during a rest; you can also correct a mistake here.",
    es: "Elige una Ascendencia y uno de sus rasgos. Mientras mantengas esa forma solo aplica ese rasgo y los beneficios de tu Ascendencia original quedan suspendidos. Cambiar de forma usa un movimiento de descanso; aquí también puedes corregir un error.",
    pt: "Escolha uma Ancestralidade e uma de suas características. Enquanto mantiver essa forma, só essa característica se aplica e os benefícios da sua Ancestralidade original ficam suspensos. Mudar de forma usa um movimento de descanso; aqui você também pode corrigir um erro.",
  },
  ancestries: { en: "Ancestries", es: "Ascendencias", pt: "Ancestralidades" },
  pick: {
    en: "Select an Ancestry to read its features.",
    es: "Selecciona una Ascendencia para leer sus rasgos.",
    pt: "Selecione uma Ancestralidade para ler suas características.",
  },
  chooseFeature: {
    en: "Choose one feature",
    es: "Elige un rasgo",
    pt: "Escolha uma característica",
  },
  assume: { en: "Assume this form", es: "Asumir esta forma", pt: "Assumir esta forma" },
  returnOriginal: {
    en: "Return to original form",
    es: "Volver a la forma original",
    pt: "Voltar à forma original",
  },
  cancel: { en: "Cancel", es: "Cancelar", pt: "Cancelar" },
  close: { en: "Close", es: "Cerrar", pt: "Fechar" },
} as const;

const buttonClass =
  "min-h-11 rounded-lg border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-50";

function sourceKey(source: MixedAncestryFeatureSource | null | undefined) {
  return source ? `${source.definitionId}:${source.featureId}` : "";
}

/**
 * Floating module where a Shapeshifter inspects Ancestries, picks exactly one
 * feature and confirms the assumed form, or returns to the original form.
 * Nothing is saved until a confirm control is used.
 */
export function ChangeShapeDialog({
  language,
  current,
  onAssume,
  onReturn,
  onClose,
}: {
  language: Language;
  current: MixedAncestryFeatureSource | null;
  onAssume: (source: MixedAncestryFeatureSource) => void;
  onReturn: () => void;
  onClose: () => void;
}) {
  const titleId = useId();
  const helpId = useId();
  const groupName = useId();
  const detailRef = useRef<HTMLElement>(null);
  const ancestries = getCards(resourceLanguage(language), { family: "ancestry" });
  const [ancestryId, setAncestryId] = useState(current?.definitionId ?? "");
  const [featureId, setFeatureId] = useState(current?.featureId ?? "");
  const ancestry = ancestries.find((card) => card.id === ancestryId);
  const choice =
    ancestry && ancestry.features.some((feature) => feature.id === featureId)
      ? { definitionId: ancestry.id, featureId }
      : null;

  return (
    <FloatingDialog labelledBy={titleId} describedBy={helpId} onClose={onClose} size="xl">
      <header className="flex items-start justify-between gap-3 border-b border-edge px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <h2 id={titleId} className="font-display text-xl font-bold text-bone">
            {t(copy.trigger, language)}
          </h2>
          <p id={helpId} className="mt-1 text-sm leading-relaxed text-mist">
            {t(copy.help, language)}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t(copy.close, language)}
          className="grid size-11 shrink-0 place-items-center rounded-lg border border-edge text-mist hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto px-4 py-4 sm:px-6 desk:grid-cols-[16rem_minmax(0,1fr)] desk:grid-rows-[minmax(0,1fr)] desk:overflow-hidden">
        <section aria-label={t(copy.ancestries, language)} className="min-w-0 desk:min-h-0 desk:overflow-y-auto desk:pr-1">
          <h3 className="font-display text-[10px] font-bold uppercase tracking-widest text-gold">
            {t(copy.ancestries, language)}
          </h3>
          <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 desk:grid-cols-1">
            {ancestries.map((card) => {
              const selected = card.id === ancestryId;
              return (
                <li key={card.id}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setAncestryId(card.id);
                      setFeatureId(
                        card.id === current?.definitionId ? current.featureId : "",
                      );
                      // Stacked (narrow) layout: bring the features into view.
                      if (window.matchMedia?.(PHONE_LAYOUT_QUERY).matches ?? true) {
                        requestAnimationFrame(() =>
                          detailRef.current?.scrollIntoView?.({ block: "start", behavior: "smooth" }),
                        );
                      }
                    }}
                    className={`min-h-11 w-full rounded-lg border px-3 py-2 text-left text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                      selected
                        ? "border-gold bg-gold/10 text-bone"
                        : "border-edge bg-ink text-mist hover:text-bone"
                    }`}
                  >
                    {card.content.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section ref={detailRef} aria-live="polite" className="min-w-0 rounded-lg border border-edge p-3 sm:p-4 desk:min-h-0 desk:overflow-y-auto">
          {ancestry ? (
            <fieldset className="min-w-0">
              <legend className="font-display text-lg font-bold text-bone">
                {ancestry.content.name}
              </legend>
              <p className="mt-3 font-display text-[10px] font-bold uppercase tracking-widest text-gold">
                {t(copy.chooseFeature, language)}
              </p>
              <div className="mt-2 space-y-2">
                {ancestry.features.map((feature) => {
                  const content = ancestry.content.features.find(
                    (item) => item.id === feature.id,
                  );
                  const checked = feature.id === featureId;
                  return (
                    <label
                      key={feature.id}
                      className={`flex min-h-11 cursor-pointer gap-3 rounded-lg border p-3 ${
                        checked ? "border-gold bg-gold/10" : "border-edge bg-ink"
                      }`}
                    >
                      <input
                        type="radio"
                        name={groupName}
                        value={feature.id}
                        checked={checked}
                        onChange={() => setFeatureId(feature.id)}
                        className="mt-1 size-4 shrink-0 accent-gold"
                      />
                      <span className="min-w-0">
                        <span className="block font-semibold text-bone">
                          {content?.name ?? feature.id}
                        </span>
                        <span className="mt-1 block whitespace-pre-line text-sm leading-relaxed text-mist">
                          {content?.rulesText}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {ancestry.content.description ? (
                <p className="mt-4 border-t border-edge pt-3 text-sm leading-relaxed text-mist">
                  {ancestry.content.description}
                </p>
              ) : null}
            </fieldset>
          ) : (
            <p className="text-sm text-mist">{t(copy.pick, language)}</p>
          )}
        </section>
      </div>

      <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-edge px-4 py-3 sm:px-6">
        {current ? (
          <button
            type="button"
            onClick={() => {
              onReturn();
              onClose();
            }}
            className={`${buttonClass} mr-auto border-edge text-bone hover:border-gold-dim`}
          >
            {t(copy.returnOriginal, language)}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onClose}
          className={`${buttonClass} border-edge text-mist hover:text-bone`}
        >
          {t(copy.cancel, language)}
        </button>
        <button
          type="button"
          disabled={!choice || sourceKey(choice) === sourceKey(current)}
          onClick={() => {
            if (!choice) return;
            onAssume(choice);
            onClose();
          }}
          className={`${buttonClass} border-gold bg-gold/10 text-gold`}
        >
          {t(copy.assume, language)}
        </button>
      </footer>
    </FloatingDialog>
  );
}

/**
 * Shapeshifter form status plus the Change Shape trigger; focus returns to the
 * trigger when the module closes.
 */
export function ChangeShapeControl({
  language,
  originalAncestry,
  current,
  onAssume,
  onReturn,
}: {
  language: Language;
  /** Name of the recorded (birth) Ancestry. */
  originalAncestry: string;
  current: MixedAncestryFeatureSource | null;
  onAssume: (source: MixedAncestryFeatureSource) => void;
  onReturn: () => void;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const form = current
    ? getCards(resourceLanguage(language), { family: "ancestry" }).find(
        (card) => card.id === current.definitionId,
      )
    : undefined;
  const featureName =
    form?.content.features.find((item) => item.id === current?.featureId)?.name ??
    current?.featureId ??
    "";

  return (
    <div className="mt-4 space-y-2 rounded-lg border border-gold-dim/60 p-3">
      <p className="text-sm font-semibold text-bone" role="status">
        {current
          ? t(copy.assumedForm, language)
              .replace("{ancestry}", form?.content.name ?? current.definitionId)
              .replace("{feature}", featureName)
          : t(copy.originalForm, language).replace("{ancestry}", originalAncestry)}
      </p>
      <p className="text-xs leading-relaxed text-mist">
        {current
          ? t(copy.assumedHint, language).replace("{ancestry}", originalAncestry)
          : t(copy.originalHint, language)}
      </p>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={`${buttonClass} border-gold-dim text-gold hover:bg-gold/10`}
      >
        {t(copy.trigger, language)}
      </button>
      {open ? (
        <ChangeShapeDialog
          language={language}
          current={current}
          onAssume={onAssume}
          onReturn={onReturn}
          onClose={() => {
            setOpen(false);
            triggerRef.current?.focus();
          }}
        />
      ) : null}
    </div>
  );
}

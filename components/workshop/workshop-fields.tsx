"use client";

import { useState } from "react";
import type { CreatorField } from "@/lib/creators";
import {
  t,
  useLanguage,
  type Language,
  type LocalizedText,
} from "@/lib/i18n";
import {
  fieldHasExplanations,
  valueExplanationFor,
} from "@/lib/information";
import { isValidDamage, normalizeDamage } from "@/lib/dice";
import { ValueHelp } from "@/components/info-popovers";

const damageCopy = {
  invalidDamage: {
    en: "Invalid format. Dice: d4, d6, d8, d10, d12, d20 (e.g. 1d8+3).",
    es: "Formato no válido. Dados: d4, d6, d8, d10, d12, d20 (p. ej. 1d8+3).",
    pt: "Formato inválido. Dados: d4, d6, d8, d10, d12, d20 (ex. 1d8+3).",
  },
} satisfies Record<string, LocalizedText>;

export const fieldClasses =
  "w-full rounded-lg border border-edge bg-field px-3.5 py-2.5 font-body text-[15px] text-bone placeholder:italic placeholder:text-mist focus:border-gold-dim focus:shadow-[0_0_0_3px_rgba(212,168,67,0.1)] focus:outline-none transition-[border-color,box-shadow]";

export const facetClasses =
  "cursor-pointer rounded-lg border border-edge bg-field px-3 py-1.5 font-body text-[13px] text-bone focus:border-gold-dim focus:outline-none";

export function getOptionLabel(
  field: CreatorField,
  value: string,
  language: Language,
) {
  const option = field.options?.find((item) => item.value === value);
  return option ? t(option.label, language) : value;
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-bone select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-gold" : "bg-edge"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-abyss transition-transform ${
            checked ? "translate-x-4.5" : "translate-x-0.5"
          }`}
        />
      </button>
      <span>{label}</span>
    </label>
  );
}

export function DamageInput({
  id,
  value,
  onChange,
  placeholder,
  className,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const { language } = useLanguage();
  const [touched, setTouched] = useState(false);
  const invalid = touched && !isValidDamage(value);
  return (
    <>
      <input
        id={id}
        className={`${className ?? fieldClasses} ${
          invalid
            ? "border-blood/70 focus:border-blood focus:shadow-none"
            : ""
        }`}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={() => {
          setTouched(true);
          const normalized = normalizeDamage(value);
          if (normalized !== value) onChange(normalized);
        }}
      />
      {invalid && (
        <p className="mt-1 text-[11px] text-blood-bright">
          {t(damageCopy.invalidDamage, language)}
        </p>
      )}
    </>
  );
}

export function Field({
  field,
  value,
  onChange,
  schemaId,
}: {
  field: CreatorField;
  value: string;
  onChange: (value: string) => void;
  schemaId: string;
}) {
  const { language } = useLanguage();
  const id = `field-${field.key}`;
  const placeholder = field.placeholder
    ? t(field.placeholder, language)
    : undefined;
  const showHelp = fieldHasExplanations(schemaId, field.key);
  const explanation = valueExplanationFor(schemaId, field.key, value);
  const selectedOption = field.options?.find(
    (option) => option.value === value,
  );
  const helpLabel = selectedOption
    ? t(selectedOption.label, language)
    : t(field.label, language);

  return (
    <div
      className={
        field.width === "full"
          ? "col-span-2"
          : "col-span-2 sm:col-span-1"
      }
    >
      <div className="mb-1.5 flex items-center gap-2">
        <label
          htmlFor={id}
          className="block font-display text-[11px] font-semibold tracking-wider text-mist uppercase"
        >
          {t(field.label, language)}
        </label>
        {showHelp && (
          <ValueHelp
            label={helpLabel}
            explanation={
              explanation ? t(explanation, language) : undefined
            }
          />
        )}
      </div>
      {field.type === "textarea" ? (
        <textarea
          id={id}
          className={`${fieldClasses} min-h-20 resize-y leading-relaxed`}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : field.type === "select" ? (
        <select
          id={id}
          className={`${fieldClasses} cursor-pointer`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">—</option>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {t(option.label, language)}
            </option>
          ))}
        </select>
      ) : field.damage ? (
        <DamageInput
          id={id}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
        />
      ) : (
        <input
          id={id}
          className={fieldClasses}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}

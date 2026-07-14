import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { t, type Language } from "@/lib/i18n-core";
import { copy } from "@/components/character-cards/copy";

/**
 * Shown where a card value depends on a Trait the character has not assigned.
 * The control keeps its stored value; this explains what is missing and where
 * to fix it.
 */
export function TraitsNeededNotice({
  language,
  characterId,
  id,
}: {
  language: Language;
  characterId: string;
  id?: string;
}) {
  return (
    <p id={id} className="flex-[1_1_100%] text-xs leading-relaxed text-ash">
      {t(copy.traitsNeeded, language)}{" "}
      <Link
        href={`/personaje/${characterId}/crear?section=traits` as Route}
        className="text-gold underline underline-offset-2 hover:text-gold-bright focus-visible:outline focus-visible:outline-gold"
      >
        {t(copy.traitsNeededLink, language)}
      </Link>
    </p>
  );
}

export function ActionButton({
  children,
  disabled,
  onClick,
}: {
  children: ReactNode;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="min-h-11 rounded-lg border border-edge px-3 py-2 text-xs text-bone hover:border-gold-dim focus-visible:outline focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

export function NumberField({
  label,
  value,
  minimum = 0,
  maximum,
  disabled = false,
  onChange,
}: {
  label: string;
  value: number;
  minimum?: number;
  maximum?: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <label className="text-xs text-mist">
      {label}
      <input
        type="number"
        min={minimum}
        max={maximum}
        value={value}
        disabled={disabled}
        onChange={(event) =>
          onChange(
            Math.min(
              maximum ?? Number.POSITIVE_INFINITY,
              Math.max(minimum, Number(event.target.value) || minimum),
            ),
          )
        }
        className="mt-1 min-h-11 w-full rounded-lg border border-edge bg-ink px-3 font-mono text-bone disabled:cursor-not-allowed disabled:opacity-40"
      />
    </label>
  );
}

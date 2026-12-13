"use client";

import type { ReactNode } from "react";
import { PlusIcon } from "@/components/icons";

export const toolButtonClasses =
  "flex min-h-10 pointer-coarse:min-h-11 w-full items-center gap-2 rounded-lg border border-edge bg-ink px-3 py-2 text-left font-display text-[11px] font-semibold tracking-wide text-mist uppercase transition-colors hover:border-gold-dim hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export function CatalogHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="font-display text-[10px] font-semibold tracking-[0.15em] text-mist uppercase">
      {children}
    </h3>
  );
}

export function CatalogSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <select
      aria-label={label}
      className="min-h-10 w-full cursor-pointer rounded-lg border border-edge bg-field px-2.5 py-1.5 text-[13px] text-bone focus:border-gold-dim focus:outline-none"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {children}
    </select>
  );
}

export function AddCatalogButton({
  disabled,
  label,
  onClick,
}: {
  disabled: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`${toolButtonClasses} justify-center border-gold-dim/60 bg-gold/10 text-gold disabled:cursor-not-allowed disabled:opacity-40`}
      disabled={disabled}
      onClick={onClick}
    >
      <PlusIcon /> {label}
    </button>
  );
}

export function EmptyCatalog({ children }: { children: ReactNode }) {
  return (
    <p className="text-[13px] leading-snug text-mist italic">{children}</p>
  );
}

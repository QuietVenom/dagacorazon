"use client";

import { createContext, useContext, type ReactNode } from "react";
import { t, type Language } from "@/lib/i18n-core";
import { copy } from "@/components/player-character-sheet/copy";

/**
 * Opens the breakdown at a number (its row key) or at a section (its group
 * key). Absent outside a Sheet that offers the breakdown.
 */
export const BreakdownContext = createContext<((target?: string) => void) | null>(
  null,
);

export function useBreakdown() {
  return useContext(BreakdownContext);
}

export const breakdownOpenClass =
  "cursor-pointer transition-[filter,background-color] hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright";

/**
 * A number of the Sheet that opens its own breakdown. It is a button where
 * the breakdown exists and plain content where it does not.
 */
export function BreakdownButton({
  target,
  name,
  language,
  className = "",
  children,
  ...rest
}: {
  /** The row or the section the breakdown opens at. */
  target: string;
  /** What the control shows, for its accessible name: "Evasion 14". */
  name: string;
  language: Language;
  className?: string;
  children: ReactNode;
  title?: string;
  [dataAttribute: `data-${string}`]: string | undefined;
}) {
  const open = useBreakdown();
  if (!open) {
    return (
      <div className={className} {...rest}>
        {children}
      </div>
    );
  }
  return (
    <button
      type="button"
      data-breakdown-open={target}
      aria-haspopup="dialog"
      aria-label={`${name}. ${t(copy.viewBreakdown, language)}`}
      onClick={() => open(target)}
      className={`${className} ${breakdownOpenClass}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/**
 * The same opener laid over a block that holds its own heading or marks,
 * which a button cannot contain. The block must be `relative`.
 */
export function BreakdownOverlay({
  target,
  name,
  language,
}: {
  target: string;
  name: string;
  language: Language;
}) {
  const open = useBreakdown();
  if (!open) return null;
  return (
    <button
      type="button"
      data-breakdown-open={target}
      aria-haspopup="dialog"
      aria-label={`${name}. ${t(copy.viewBreakdown, language)}`}
      onClick={() => open(target)}
      className="absolute -inset-1 z-10 cursor-pointer rounded-md hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-gold-bright"
    />
  );
}

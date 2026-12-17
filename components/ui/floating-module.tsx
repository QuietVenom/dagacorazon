"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { FloatingDialog } from "@/components/ui/floating-dialog";

/**
 * A floating module: the shared dialog with a title, a close control, and a
 * scrolling body, in the app's look. Focus returns
 * to the control that opened it when it closes.
 */
export function FloatingModule({
  title,
  eyebrow,
  closeLabel,
  onClose,
  size = "md",
  initialFocusRef,
  children,
}: {
  /** The control focused on open; the panel itself when omitted. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  title: string;
  /** Small label over the title: the card or section the module belongs to. */
  eyebrow?: string;
  closeLabel: string;
  onClose: () => void;
  size?: "md" | "xl";
  children: ReactNode;
}) {
  const titleId = useId();
  // Read while rendering: the dialog moves focus into itself in its own
  // effect, which runs before this component's.
  const [opener] = useState<Element | null>(() =>
    typeof document === "undefined" ? null : document.activeElement,
  );
  useEffect(
    () => () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    },
    [opener],
  );
  return (
    <FloatingDialog
      labelledBy={titleId}
      onClose={onClose}
      size={size}
      initialFocusRef={initialFocusRef}
    >
      <header className="flex flex-none items-center justify-between gap-3 border-b border-edge-soft px-4 py-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          {eyebrow ? (
            <span className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-mist">
              {eyebrow}
            </span>
          ) : null}
          <h2
            id={titleId}
            className="wrap-break-word font-display text-[13px] font-bold uppercase tracking-[0.18em] text-gold"
          >
            {title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="grid size-11 shrink-0 place-items-center rounded-full border border-gold-dim text-gold hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">{children}</div>
    </FloatingDialog>
  );
}

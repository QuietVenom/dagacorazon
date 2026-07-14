"use client";

import { useEffect, type ReactNode } from "react";

/** Element a screen provides for its toasts, through `ToastRegion`. */
export const TOAST_REGION_ID = "sheet-notice-slot";

export type ToastTone = "info" | "error";

/**
 * Where a screen's toasts appear: over the page, under the site navigation,
 * out of the layout. The region lets clicks through; each toast takes them.
 */
export function ToastRegion({ children }: { children?: ReactNode }) {
  return (
    <div
      id={TOAST_REGION_ID}
      data-toast-region
      className="pointer-events-none fixed inset-x-4 top-[calc(var(--spacing-site-nav)+0.75rem)] z-[80] mx-auto flex max-w-sm flex-col gap-2 min-[901px]:left-auto min-[901px]:right-5 min-[901px]:mx-0 min-[901px]:w-[22rem]"
    >
      {children}
    </div>
  );
}

/**
 * A short message that leaves by itself. `error` is a message the user
 * must act on (red, announced at once); `info` reports a result.
 */
export function Toast({
  tone = "info",
  dismissLabel,
  onDismiss,
  children,
}: {
  tone?: ToastTone;
  dismissLabel: string;
  /** Called by the close control and when the toast's time runs out. */
  onDismiss: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, tone === "error" ? 8000 : 5000);
    return () => window.clearTimeout(timer);
    // The timer belongs to the toast's lifetime, not to each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tone]);
  return (
    <div
      data-toast={tone}
      className={`pointer-events-auto flex animate-fade-in items-start gap-1 rounded-xl border py-0.5 pl-3 pr-0.5 text-sm leading-snug shadow-[0_10px_30px_rgba(0,0,0,0.55)] backdrop-blur ${
        tone === "error"
          ? "border-blood-bright bg-[#3a1016]/95 text-bone"
          : "border-gold-dim bg-ink/95 text-bone"
      }`}
    >
      <div
        role={tone === "error" ? "alert" : "status"}
        className="flex min-w-0 flex-1 flex-col gap-1 py-2.5"
      >
        {children}
      </div>
      <button
        type="button"
        aria-label={dismissLabel}
        onClick={onDismiss}
        className="grid size-9 shrink-0 place-items-center rounded-lg text-mist pointer-coarse:size-11 hover:text-bone focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}

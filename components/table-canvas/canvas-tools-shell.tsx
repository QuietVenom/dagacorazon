"use client";

import { useRef, type ReactNode } from "react";
import { ChevronIcon, PlusIcon } from "@/components/icons";
import { canvasTexts } from "@/components/table-canvas/canvas-copy";
import { t, useLanguage } from "@/lib/i18n";
import { useContainedScroll } from "@/lib/use-contained-scroll";

export function CanvasToolsShell({
  isDesktop,
  panelOpen,
  mobileToolsOpen,
  onPanelOpenChange,
  onMobileToolsOpenChange,
  children,
}: {
  isDesktop: boolean;
  panelOpen: boolean;
  mobileToolsOpen: boolean;
  onPanelOpenChange: (open: boolean) => void;
  onMobileToolsOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  const { language } = useLanguage();
  const overlayRef = useRef<HTMLDivElement>(null);
  useContainedScroll(overlayRef, !isDesktop && mobileToolsOpen);

  if (isDesktop) {
    if (!panelOpen) return null;
    return (
      <aside className="@container flex w-60 shrink-0 flex-col gap-2 overflow-y-auto border-r border-edge bg-ink/60 p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h1 className="font-display text-sm font-bold tracking-wider text-gold uppercase">
            {t(canvasTexts.title, language)}
          </h1>
          <button
            type="button"
            aria-label={t(canvasTexts.collapsePanel, language)}
            title={t(canvasTexts.collapsePanel, language)}
            onClick={() => onPanelOpenChange(false)}
            className="-mr-1 flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-md text-mist transition-colors hover:bg-white/5 hover:text-bone"
          >
            <ChevronIcon size={18} className="rotate-90" />
          </button>
        </div>
        {children}
      </aside>
    );
  }

  if (!mobileToolsOpen) return null;
  return (
    // On a phone the tools are a sheet over the canvas. From `sm:` (a tablet)
    // they stand at the left side instead: no backdrop, and the canvas beside
    // them stays in view and in use.
    <div ref={overlayRef} className="fixed inset-0 z-60 sm:pointer-events-none">
      <button
        type="button"
        aria-label={t(canvasTexts.closePanel, language)}
        className="absolute inset-0 cursor-default bg-black/50 sm:hidden"
        onClick={() => onMobileToolsOpenChange(false)}
      />
      {/* One size whatever is open inside: it starts under the navigation, so
          the catalog sections sit mid-screen and open into room of their own. */}
      <aside className="@container absolute inset-x-0 top-[calc(var(--spacing-site-nav)+0.75rem)] bottom-0 flex flex-col rounded-t-2xl border-t border-edge bg-ink/95 shadow-2xl shadow-black/70 backdrop-blur sm:pointer-events-auto sm:top-(--spacing-site-nav) sm:right-auto sm:w-72 sm:rounded-none sm:border-t-0 sm:border-r">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-edge/60 px-4 py-2">
          <h1 className="font-display text-sm font-bold tracking-wider text-gold uppercase">
            {t(canvasTexts.title, language)}
          </h1>
          <button
            type="button"
            aria-label={t(canvasTexts.closePanel, language)}
            onClick={() => onMobileToolsOpenChange(false)}
            className="-mr-2 flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md text-mist transition-colors hover:bg-white/5 hover:text-bone"
          >
            ✕
          </button>
        </div>
        <div className="pb-safe flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-4">
          {children}
        </div>
      </aside>
    </div>
  );
}

export function CanvasToolsTrigger({
  isDesktop,
  panelOpen,
  mobileToolsOpen,
  onPanelOpenChange,
  onMobileToolsOpenChange,
}: {
  isDesktop: boolean;
  panelOpen: boolean;
  mobileToolsOpen: boolean;
  onPanelOpenChange: (open: boolean) => void;
  onMobileToolsOpenChange: (open: boolean) => void;
}) {
  const { language } = useLanguage();

  if (isDesktop && !panelOpen) {
    return (
      <button
        type="button"
        aria-label={t(canvasTexts.expandPanel, language)}
        title={t(canvasTexts.expandPanel, language)}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={() => onPanelOpenChange(true)}
        className="absolute top-3 left-3 z-10 flex min-h-10 items-center gap-1.5 rounded-lg border border-edge bg-ink/85 px-2.5 py-1.5 font-display text-[11px] font-semibold tracking-wide text-gold uppercase backdrop-blur transition-colors hover:border-gold-dim"
      >
        <ChevronIcon size={16} className="-rotate-90" />
        {t(canvasTexts.title, language)}
      </button>
    );
  }

  if (!isDesktop && !mobileToolsOpen) {
    return (
      <button
        type="button"
        aria-label={t(canvasTexts.tools, language)}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={() => onMobileToolsOpenChange(true)}
        className="absolute top-3 left-3 z-10 flex min-h-10 items-center gap-1.5 rounded-lg border border-edge bg-ink/85 px-3 py-2 font-display text-[11px] font-semibold tracking-wide text-gold uppercase backdrop-blur transition-colors hover:border-gold-dim active:bg-gold/10"
      >
        <PlusIcon size={14} /> {t(canvasTexts.tools, language)}
      </button>
    );
  }

  return null;
}

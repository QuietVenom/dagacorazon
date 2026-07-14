"use client";

import type { ReactNode } from "react";
import { ChevronIcon, PlusIcon } from "@/components/icons";
import { canvasTexts } from "@/components/table-canvas/canvas-copy";
import { t, useLanguage } from "@/lib/i18n";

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

  if (isDesktop) {
    if (!panelOpen) return null;
    return (
      <aside className="flex w-60 shrink-0 flex-col gap-2 overflow-y-auto border-r border-edge bg-ink/60 p-4">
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
    <>
      <button
        type="button"
        aria-label={t(canvasTexts.closePanel, language)}
        className="fixed inset-0 z-60 cursor-default bg-black/50"
        onClick={() => onMobileToolsOpenChange(false)}
      />
      <aside className="pb-safe fixed inset-x-0 bottom-0 z-60 flex max-h-[85dvh] flex-col gap-2 overflow-y-auto rounded-t-2xl border-t border-edge bg-ink/95 p-4 shadow-2xl shadow-black/70 backdrop-blur">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h1 className="font-display text-sm font-bold tracking-wider text-gold uppercase">
            {t(canvasTexts.title, language)}
          </h1>
          <button
            type="button"
            aria-label={t(canvasTexts.closePanel, language)}
            onClick={() => onMobileToolsOpenChange(false)}
            className="-mr-1 flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-md text-mist transition-colors hover:bg-white/5 hover:text-bone"
          >
            ✕
          </button>
        </div>
        {children}
      </aside>
    </>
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

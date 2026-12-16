"use client";

import { useSyncExternalStore } from "react";
import { t, type Language } from "@/lib/i18n-core";
import { copy } from "@/components/player-character-sheet/copy";
import { PHONE_LAYOUT_QUERY } from "@/lib/layout-frontier";

/** Stable English keys used in the URL (`?tab=`); labels are localized. */
export const SHEET_TABS = [
  // Only on the phone layout, where traits and attacks are a view.
  "action",
  "cards",
  "inventory",
  "vault",
  "details",
  "companion",
] as const;
export type SheetTab = (typeof SHEET_TABS)[number];

const tabLabel = {
  action: copy.tabAction,
  cards: copy.tabCards,
  inventory: copy.tabInventory,
  details: copy.tabDetails,
  vault: copy.tabVault,
  companion: copy.tabCompanion,
} as const;

/**
 * Unknown or unavailable keys (and the retired `play`) fall back to the first
 * available tab: Cards on a desktop, Action on a phone.
 */
export function resolveSheetTab(
  value: string | null | undefined,
  available: readonly SheetTab[],
): SheetTab {
  return available.find((tab) => tab === value) ?? available[0] ?? "cards";
}

const NARROW_QUERY = PHONE_LAYOUT_QUERY;

/** True below the app's frontier, where the Sheet uses its phone layout. */
export function useNarrowSheet(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia?.(NARROW_QUERY);
      media?.addEventListener("change", notify);
      return () => media?.removeEventListener("change", notify);
    },
    () => window.matchMedia?.(NARROW_QUERY).matches ?? false,
    () => false,
  );
}

/** The views of the phone layout; "more" holds Details and the Companion. */
export type SheetView = "action" | "cards" | "inventory" | "vault" | "more";

const VIEW_ICON: Record<SheetView, string> = {
  action: "M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2",
  cards: "M4 5h11v15H4zM15 8l5 1.5-3 11L15 20",
  inventory: "M6 8V7a6 6 0 0 1 12 0v1M4 8h16l-1.5 12h-13z",
  vault: "M4 5h16v14H4zM12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M7 19v2M17 19v2",
  more: "M5 12h.01M12 12h.01M19 12h.01",
};

/** The bar of views fixed at the bottom of the phone layout. */
export function SheetViewBar({
  language,
  views,
  active,
  onSelect,
}: {
  language: Language;
  views: readonly { view: SheetView; tab: SheetTab }[];
  active: SheetView;
  onSelect: (tab: SheetTab) => void;
}) {
  const label = (view: SheetView) =>
    view === "more"
      ? t(copy.tabMore, language)
      : view === "cards"
        ? t(copy.tabCardsShort, language)
        : t(tabLabel[view], language);
  const move = (index: number) => {
    const next = views[(index + views.length) % views.length];
    onSelect(next.tab);
    document.getElementById(sheetTabId(next.tab))?.focus();
  };
  return (
    <div
      role="tablist"
      aria-label={t(copy.tabs, language)}
      // Sticky: in a window too short for the fixed shell the page scrolls
      // and the bar stays at the bottom of the window.
      className="sticky bottom-0 z-20 grid flex-none auto-cols-fr grid-flow-col border-t border-gold-dim bg-ink pb-[env(safe-area-inset-bottom)]"
    >
      {views.map(({ view, tab }, index) => {
        const selected = view === active;
        return (
          <button
            key={view}
            type="button"
            role="tab"
            id={sheetTabId(tab)}
            aria-selected={selected}
            aria-controls={sheetPanelId(tab)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onSelect(tab)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                move(index + 1);
              } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                move(index - 1);
              } else if (event.key === "Home") {
                event.preventDefault();
                move(0);
              } else if (event.key === "End") {
                event.preventDefault();
                move(views.length - 1);
              }
            }}
            className={`flex min-h-[60px] min-w-0 flex-col items-center justify-center gap-[3px] font-display text-[8.5px] font-bold uppercase tracking-[0.1em] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright ${
              selected
                ? "bg-gold/10 text-gold-bright shadow-[inset_0_2px_0_var(--color-gold)]"
                : "text-mist"
            }`}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={VIEW_ICON[view]} />
            </svg>
            <span className="max-w-full truncate px-0.5">{label(view)}</span>
          </button>
        );
      })}
    </div>
  );
}

export const sheetTabId = (tab: SheetTab) => `sheet-tab-${tab}`;
export const sheetPanelId = (tab: SheetTab) => `sheet-panel-${tab}`;

/** Element beside the tabs for an action of the open tab. */
export const SHEET_TAB_ACTIONS_SLOT_ID = "sheet-tab-actions-slot";

export function SheetTabBar({
  language,
  tabs,
  active,
  onSelect,
}: {
  language: Language;
  tabs: readonly SheetTab[];
  active: SheetTab;
  onSelect: (tab: SheetTab) => void;
}) {
  const move = (from: SheetTab, step: number) => {
    const index = tabs.indexOf(from);
    const next = tabs[(index + step + tabs.length) % tabs.length];
    onSelect(next);
    document.getElementById(sheetTabId(next))?.focus();
  };

  return (
    <div className="flex flex-none flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
    <div
      role="tablist"
      aria-label={t(copy.tabs, language)}
      className="flex flex-wrap gap-1.5"
    >
      {tabs.map((tab) => {
        const selected = tab === active;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            id={sheetTabId(tab)}
            aria-selected={selected}
            aria-controls={sheetPanelId(tab)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onSelect(tab)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                move(tab, 1);
              } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                move(tab, -1);
              } else if (event.key === "Home") {
                event.preventDefault();
                move(tabs[0], 0);
              } else if (event.key === "End") {
                event.preventDefault();
                move(tabs[tabs.length - 1], 0);
              }
            }}
            className={`min-h-11 rounded-[10px] border px-4 font-display text-xs font-bold uppercase tracking-[0.12em] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright ${
              selected
                ? "border-gold bg-gold/10 text-gold-bright"
                : "border-edge bg-transparent text-mist hover:text-bone"
            }`}
          >
            {t(tabLabel[tab], language)}
          </button>
        );
      })}
    </div>
    {/* The card workspace puts the Loadout and Vault manager here, so the
        Vault's filters keep their row. Shown with the Vault tab only. */}
    <div
      id={SHEET_TAB_ACTIONS_SLOT_ID}
      className={active === "vault" ? "flex items-center" : "hidden"}
    />
    </div>
  );
}

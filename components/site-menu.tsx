"use client";

import { useState } from "react";
import { MenuIcon } from "@/components/icons";
import { NAV_ENTRIES, NavEntryControl } from "@/components/site-nav-entries";
import { FloatingModule } from "@/components/ui/floating-module";
import { t, ui, useLanguage } from "@/lib/i18n";

/**
 * The navigation's menu below the desktop layout: one button that opens a
 * floating module with every entry the bar has no room for.
 */
export function SiteMenu({ className = "" }: { className?: string }) {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        aria-label={t(ui.menu, language)}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`grid size-11 shrink-0 place-items-center rounded-md border border-gold-dim/60 text-gold transition-colors hover:bg-gold/10 active:bg-gold/15 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright ${className}`}
      >
        <MenuIcon size={20} />
      </button>
      {open ? (
        <FloatingModule
          title={t(ui.menu, language)}
          closeLabel={t(ui.close, language)}
          onClose={close}
        >
          <ul className="flex flex-col gap-2">
            {NAV_ENTRIES.map((entry, index) => (
              <li key={index}>
                <NavEntryControl entry={entry} place="menu" onNavigate={close} />
              </li>
            ))}
          </ul>
        </FloatingModule>
      ) : null}
    </>
  );
}

"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import { GiHammerDrop } from "react-icons/gi";
import { t, ui, useLanguage } from "@/lib/i18n";
import { CommunityIcon, LogoIcon, MapIcon, SwordIcon } from "@/components/icons";
import { SiteMenu } from "@/components/site-menu";
import { NAV_ENTRIES, NavEntryControl } from "@/components/site-nav-entries";

const sections: {
  pathname: Route;
  label: typeof ui.workshop;
  Icon: ComponentType<{ size?: number }>;
}[] = [
  { pathname: "/taller", label: ui.workshop, Icon: GiHammerDrop },
  { pathname: "/mesa", label: ui.table, Icon: MapIcon },
  { pathname: "/personaje", label: ui.characters, Icon: SwordIcon },
  { pathname: "/comunidad", label: ui.community, Icon: CommunityIcon },
];

export function SiteNav() {
  const pathname = usePathname();
  const { language } = useLanguage();

  return (
    <header className="sticky top-0 z-50 border-b border-edge bg-abyss/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-1 px-3 desk:gap-3 desk:px-5">
        <Link
          href="/"
          aria-label="Dagacorazón"
          className="flex shrink-0 items-center gap-2.5 font-display text-sm font-bold tracking-[0.15em] text-gold max-desk:size-11 max-desk:justify-center"
        >
          <LogoIcon size={24} />
          {/* The wordmark and the section names belong to the desktop layout. */}
          <span className="max-desk:hidden">DAGACORAZÓN</span>
        </Link>

        <div className="flex items-center gap-0.5 rounded-lg bg-white/3 desk:gap-1 desk:p-1">
          {sections.map(({ pathname: p, label, Icon }) => {
            const isActive = pathname === p || pathname.startsWith(p + "/");
            return (
              <Link
                key={p}
                href={p}
                aria-current={isActive ? "page" : undefined}
                aria-label={t(label, language)}
                className={`flex items-center justify-center gap-1.5 rounded-md font-display text-[11px] font-semibold tracking-wider uppercase transition-colors max-desk:size-11 desk:px-2.5 desk:py-1.5 ${
                  isActive
                    ? "bg-gold text-abyss"
                    : "text-mist hover:bg-white/5 hover:text-bone active:bg-white/10"
                }`}
              >
                <Icon size={18} />
                <span className="max-desk:hidden">{t(label, language)}</span>
              </Link>
            );
          })}
        </div>

        {/* Every entry in the bar on the desktop layout; one menu below it. */}
        <div className="flex items-center gap-2 max-desk:hidden">
          {NAV_ENTRIES.map((entry, index) => (
            <NavEntryControl key={index} entry={entry} place="bar" />
          ))}
        </div>
        <SiteMenu className="desk:hidden" />
      </nav>
    </header>
  );
}

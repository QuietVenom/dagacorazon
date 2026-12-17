"use client";

import Link from "next/link";
import type { Route } from "next";
import type { ComponentType } from "react";
import { HeartIcon, InstallIcon } from "@/components/icons";
import { languages, t, ui, useLanguage, type LocalizedText } from "@/lib/i18n";

/** The project's donation page, on Stripe. */
const DONATE_URL = "https://donate.stripe.com/fZu4gzdg09CA76oa0pawo00";

type Icon = ComponentType<{ size?: number }>;

/**
 * What the navigation offers besides its sections. Declared once: the desktop
 * bar and the phone menu both read this list.
 */
export type NavEntry =
  | { kind: "language" }
  | { kind: "page"; href: Route; label: LocalizedText; Icon?: Icon }
  | { kind: "external"; href: string; label: LocalizedText; Icon: Icon };

export const NAV_ENTRIES: readonly NavEntry[] = [
  { kind: "language" },
  { kind: "page", href: "/instalar", label: ui.install, Icon: InstallIcon },
  { kind: "external", href: DONATE_URL, label: ui.donate, Icon: HeartIcon },
  { kind: "page", href: "/entrar", label: ui.signIn },
];

/** Where an entry is drawn: in the desktop bar, or as a row of the phone menu. */
type Place = "bar" | "menu";

const FOCUS =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright";

const LINK_CLASS: Record<Place, string> = {
  bar: `flex shrink-0 items-center gap-1.5 rounded-md border border-gold-dim/60 px-2.5 py-1.5 font-display text-[11px] font-semibold tracking-wider text-gold uppercase transition-colors hover:bg-gold/10 active:bg-gold/15 ${FOCUS}`,
  menu: `flex min-h-11 items-center gap-3 rounded-md border border-edge bg-field px-4 font-display text-xs font-bold tracking-[0.12em] text-bone uppercase transition-colors hover:border-gold-dim active:bg-gold/10 ${FOCUS}`,
};

const LANGUAGE_BUTTON: Record<Place, string> = {
  bar: "px-2 py-1.5",
  menu: "min-h-11 flex-1",
};

export function NavEntryControl({
  entry,
  place,
  onNavigate,
}: {
  entry: NavEntry;
  place: Place;
  /** Called when the entry leaves the page, so a menu can close. */
  onNavigate?: () => void;
}) {
  const { language, setLanguage } = useLanguage();
  switch (entry.kind) {
    case "language":
      return (
        <div
          role="group"
          aria-label={t(ui.language, language)}
          className="flex rounded-md border border-edge text-[11px] font-semibold"
        >
          {languages.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setLanguage(option)}
              aria-pressed={language === option}
              className={`uppercase transition-colors first:rounded-l-md last:rounded-r-md ${FOCUS} ${LANGUAGE_BUTTON[place]} ${
                language === option
                  ? "bg-gold-dim/30 text-gold-bright"
                  : "text-mist hover:text-bone active:text-bone"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      );
    case "page":
      return (
        <Link href={entry.href} onClick={onNavigate} className={LINK_CLASS[place]}>
          {entry.Icon ? <entry.Icon size={14} /> : null}
          {t(entry.label, language)}
        </Link>
      );
    case "external":
      return (
        <a
          href={entry.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onNavigate}
          className={LINK_CLASS[place]}
        >
          <entry.Icon size={14} />
          {t(entry.label, language)}
        </a>
      );
    default: {
      const unhandled: never = entry;
      return unhandled;
    }
  }
}

import type { Route } from "next";
import Link from "next/link";
import { DownloadIcon } from "@/components/icons";
import { downloadJsonFile } from "@/lib/browser-download";
import { t } from "@/lib/i18n-core";
import {
  characterFilename,
  serializeCharacterFile,
} from "@/lib/player-character-transfer";
import { builderCopy } from "@/components/player-character-builder/copy";
import { hasBeastboundCompanion } from "@/lib/player-character-builder/companion";
import type {
  BuilderSectionId,
  BuilderSectionProps,
} from "@/components/player-character-builder/types";

const sections: Array<{
  id: BuilderSectionId;
  copy: keyof typeof builderCopy;
  prefixes: string[];
}> = [
  { id: "start", copy: "start", prefixes: [] },
  {
    id: "class",
    copy: "class",
    prefixes: ["creation.class", "creation.foundation"],
  },
  {
    id: "traits",
    copy: "traits",
    prefixes: ["creation.traits"],
  },
  {
    id: "equipment",
    copy: "equipment",
    prefixes: ["creation.equipment."],
  },
  {
    id: "domains",
    copy: "domains",
    prefixes: ["creation.domain-card.", "creation.domain-grant."],
  },
  {
    id: "companion",
    copy: "companion",
    prefixes: ["creation.companion"],
  },
  {
    id: "heritage",
    copy: "heritage",
    prefixes: ["creation.ancestry", "creation.community"],
  },
  { id: "background", copy: "background", prefixes: [] },
  {
    id: "experiences",
    copy: "experiences",
    prefixes: ["creation.experience."],
  },
  { id: "connections", copy: "connections", prefixes: [] },
  {
    id: "level-up",
    copy: "levelUp",
    prefixes: ["level:"],
  },
];

function sectionCounts(
  assessment: BuilderSectionProps["assessment"],
  prefixes: readonly string[],
) {
  const nodes = assessment.nodes.filter((node) =>
    prefixes.some((prefix) => node.id.startsWith(prefix)),
  );
  return {
    pending: nodes.filter((node) => node.status === "pending").length,
    invalid: nodes.filter((node) => node.status === "invalid").length,
    complete: nodes.filter((node) => node.status === "complete").length,
  };
}

export function BuilderShell({
  language,
  record,
  assessment,
  activeSection,
  saveMessage,
  identity,
  summary,
  children,
}: Pick<BuilderSectionProps, "language" | "record" | "assessment"> & {
  activeSection: BuilderSectionId;
  saveMessage: string;
  /** Read-only identity facts shown to the right of the name. */
  identity?: React.ReactNode;
  /** Read-only defenses and Traits shown under the separator line. */
  summary?: React.ReactNode;
  children: React.ReactNode;
}) {
  // Below the frontier the Builder is one column; on a tablet it keeps a
  // readable measure instead of stretching across the window.
  return (
    <main className="mx-auto w-full max-w-[96rem] px-3 py-5 max-desk:max-w-[52rem] sm:px-6 desk:py-8">
      <header className="rounded-card border border-gold-dim bg-ink p-4 shadow-xl sm:p-6">
        {/* The name and the actions share a row; the identity facts take the
            full width under them, so no fact is squeezed at any window size. */}
        <div className="grid items-center gap-4 desk:grid-cols-[minmax(0,1fr)_auto] desk:gap-x-8">
          <div className="min-w-0">
            <p className="font-display text-xs uppercase tracking-[0.22em] text-gold">
              Daggerheart
            </p>
            <h1 className="wrap-break-word font-display text-2xl font-bold text-bone sm:text-3xl">
              {record.identity.name || t(builderCopy.title, language)}
            </h1>
          </div>
          {identity ? (
            <div className="min-w-0 desk:col-span-2 desk:row-start-2">{identity}</div>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                downloadJsonFile(
                  characterFilename(record.identity.name),
                  serializeCharacterFile(record),
                )
              }
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-edge px-4 font-display text-sm font-bold text-mist hover:border-gold-dim hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <DownloadIcon size={15} />
              {t(builderCopy.downloadJson, language)}
            </button>
            <Link
              href={`/personaje/${record.id}` as Route}
              className="inline-flex min-h-11 items-center rounded-lg border border-gold bg-gold/10 px-4 font-display text-sm font-bold text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {t(builderCopy.sheet, language)}
            </Link>
          </div>
        </div>
        <div
          aria-live="polite"
          className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-mist"
        >
          <span>{saveMessage}</span>
          <span>
            {assessment.summary.pending} {t(builderCopy.pending, language)}
          </span>
          <span>
            {assessment.summary.invalid} {t(builderCopy.invalid, language)}
          </span>
        </div>
        {summary ?? null}
      </header>

      <div className="mt-5 grid min-w-0 gap-5 desk:grid-cols-[17rem_minmax(0,1fr)]">
        <nav
          aria-label={t(builderCopy.title, language)}
          className="rounded-card border border-edge bg-card p-2 desk:sticky desk:top-4 desk:self-start"
        >
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 desk:grid-cols-1">
            {sections.filter((section) => section.id !== "companion" || hasBeastboundCompanion(record)).map((section) => {
              const counts = sectionCounts(assessment, section.prefixes);
              const selected = section.id === activeSection;
              return (
                <li key={section.id}>
                  <Link
                    href={
                      `/personaje/${record.id}/crear?section=${section.id}${
                        section.id === "level-up"
                          ? `&level=${Math.max(2, record.level)}`
                          : ""
                      }` as Route
                    }
                    aria-current={selected ? "page" : undefined}
                    className={`flex min-h-11 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
                      selected
                        ? "border-gold bg-gold/10 text-bone"
                        : "border-edge bg-ink text-mist hover:text-bone"
                    } focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold`}
                  >
                    <span>{t(builderCopy[section.copy], language)}</span>
                    {section.prefixes.length > 0 ? (
                      <span className="text-xs">
                        {counts.invalid > 0
                          ? `!${counts.invalid}`
                          : counts.pending > 0
                            ? `${counts.pending}`
                            : "✓"}
                        <span className="sr-only">
                          {counts.invalid > 0
                            ? ` ${t(builderCopy.invalid, language)}`
                            : counts.pending > 0
                              ? ` ${t(builderCopy.pending, language)}`
                              : ` ${t(builderCopy.complete, language)}`}
                        </span>
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <section className="min-w-0 rounded-card border border-edge bg-card p-4 shadow-xl sm:p-6">
          {children}
        </section>
      </div>
    </main>
  );
}

export function BuilderSectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  /** Optional control rendered beside the title, e.g. a rules guide trigger. */
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-6 border-b border-edge pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-bone">{title}</h2>
        {action ?? null}
      </div>
      {description ? (
        <p className="mt-2 max-w-3xl leading-relaxed text-mist">{description}</p>
      ) : null}
    </header>
  );
}

export const fieldClass =
  "min-h-11 w-full rounded-lg border border-edge bg-field px-3 py-2 text-bone placeholder:text-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export function BuilderSelect({
  className = "",
  children,
  disabled,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <span className="relative block">
      <select
        {...props}
        disabled={disabled}
        className={`${fieldClass} appearance-none pr-11 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      >
        {children}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        className={`pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-gold ${disabled ? "opacity-40" : ""}`}
      >
        <path
          d="m5 7.5 5 5 5-5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Field({
  label,
  children,
  help,
}: {
  label: string;
  children: React.ReactNode;
  help?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block font-semibold text-bone">{label}</span>
      {children}
      {help ? <span className="mt-1 block text-sm text-mist">{help}</span> : null}
    </label>
  );
}

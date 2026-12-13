"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { MdContentCopy, MdStar, MdStarBorder } from "react-icons/md";
import { DownloadIcon, EditIcon, TrashIcon } from "@/components/icons";
import { CharacterDamageDetails } from "@/components/character-lobby/damaged-character";
import { characterLobbyCopy as copy } from "@/components/character-lobby/copy";
import {
  resolveCharacterClassName,
  type CharacterClassNames,
} from "@/components/character-lobby/presentation";
import type { DamagedCharacter } from "@/lib/character-storage";
import {
  resourceLanguage,
  t,
  type Language,
} from "@/lib/i18n-core";
import type {
  PlayerCharacterRecord,
  PlayerCharacterRequirementSummary,
} from "@/lib/player-character-record";
import { hasExtraCards } from "@/lib/player-character-extra-cards";

const actionButton =
  "inline-flex min-h-11 items-center gap-2 rounded-md border border-edge px-3 font-display text-[10px] font-semibold tracking-wider text-mist uppercase transition-colors hover:border-gold-dim hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-edge disabled:hover:text-mist";
const dangerButton =
  "inline-flex min-h-11 items-center gap-2 rounded-md border border-edge px-3 font-display text-[10px] font-semibold tracking-wider text-mist uppercase transition-colors hover:border-blood/60 hover:bg-blood/15 hover:text-blood-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/** Confirmation that names the character and offers its download first. */
function DeleteConfirmation({
  name,
  language,
  onDownload,
  onConfirm,
  onCancel,
}: {
  name: string;
  language: Language;
  onDownload: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const titleId = useId();
  const bodyId = useId();
  return (
    <div
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      className="border-t border-blood/50 bg-blood/10 p-4 sm:p-5"
    >
      <p id={titleId} className="font-display text-base font-semibold text-bone">
        {t(copy.deleteTitle, language)}{" "}
        <span className="text-gold">{name}</span>
      </p>
      <p id={bodyId} className="mt-1 text-sm leading-relaxed text-mist">
        {t(copy.deleteBody, language)}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={actionButton} onClick={onDownload}>
          <DownloadIcon size={14} /> {t(copy.download, language)}
        </button>
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-md border border-blood bg-blood/25 px-3 font-display text-[10px] font-semibold tracking-wider text-bone uppercase hover:bg-blood/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          onClick={onConfirm}
        >
          {t(copy.confirmDelete, language)}
        </button>
        <button type="button" autoFocus className={actionButton} onClick={onCancel}>
          {t(copy.cancel, language)}
        </button>
      </div>
    </div>
  );
}

/** Derived build status: neutral progress, or a red count when choices break a rule. */
function BuildStatus({
  summary,
  language,
}: {
  summary: PlayerCharacterRequirementSummary;
  language: Language;
}) {
  if (summary.invalid > 0) {
    return (
      <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-blood/60 bg-blood/15 px-2.5 py-1 text-xs font-semibold text-blood-bright">
        <span aria-hidden>!</span>
        {summary.invalid} {t(copy.needsFixing, language)}
      </p>
    );
  }
  if (summary.completed >= summary.total) {
    return (
      <p className="mt-2 text-xs text-mist">{t(copy.buildComplete, language)}</p>
    );
  }
  return (
    <p className="mt-2 text-xs text-mist">
      <span className="font-mono text-mist">
        {summary.completed}/{summary.total}
      </span>{" "}
      {t(copy.buildProgress, language)}
    </p>
  );
}

export function CharacterCard({
  record,
  language,
  classNames,
  summary,
  favorite,
  onToggleFavorite,
  cloneBlocked,
  onClone,
  onDownload,
  onDelete,
}: {
  record: PlayerCharacterRecord;
  language: Language;
  classNames: CharacterClassNames;
  summary: PlayerCharacterRequirementSummary;
  /** Marked as a favourite in this browser. */
  favorite: boolean;
  onToggleFavorite: () => void;
  /** True while the name still carries a clone tag. */
  cloneBlocked: boolean;
  onClone: () => void;
  onDownload: () => void;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const blockedId = useId();
  const name = record.identity.name.trim() || t(copy.unnamed, language);
  const className =
    resolveCharacterClassName(record, classNames) ??
    t(copy.classPending, language);
  const initial =
    record.identity.name
      .trim()
      .replace(/^\[[^\]]*\]\s*/, "")
      .charAt(0)
      .toLocaleUpperCase(resourceLanguage(language)) || "?";
  const invalid = summary.invalid > 0;

  return (
    <article
      className={`group relative overflow-hidden rounded-card border bg-ink shadow-lg shadow-black/15 transition-colors ${
        invalid
          ? "border-blood/60"
          : "border-edge hover:border-gold-dim focus-within:border-gold-dim"
      }`}
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100" />
      <button
        type="button"
        data-favorite={favorite}
        aria-pressed={favorite}
        aria-label={`${t(favorite ? copy.removeFavorite : copy.addFavorite, language)}: ${name}`}
        onClick={onToggleFavorite}
        className={`absolute right-2 top-2 z-10 grid size-11 place-items-center rounded-full transition-colors hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold ${
          favorite ? "text-gold-bright" : "text-mist hover:text-gold"
        }`}
      >
        {favorite ? <MdStar size={22} /> : <MdStarBorder size={22} />}
      </button>
      <div className="flex min-w-0 gap-4 p-4 pr-14 sm:p-5 sm:pr-14">
        <div className="grid size-16 shrink-0 place-items-center rounded-xl border border-gold-dim/50 bg-[radial-gradient(circle_at_35%_25%,rgba(198,155,73,0.2),transparent_55%),linear-gradient(145deg,rgba(44,40,68,0.95),rgba(14,14,25,0.95))] font-display text-2xl font-bold text-gold shadow-inner">
          {initial}
        </div>
        <div className="min-w-0 flex-1">
          <Link
            href={`/personaje/${record.id}`}
            className="block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
            aria-label={`${t(copy.openSheet, language)}: ${name}`}
          >
            <h3 className="truncate font-display text-lg font-semibold text-bone transition-colors group-hover:text-gold-bright">
              {name}
            </h3>
          </Link>
          <p className="mt-1 text-sm text-mist">
            {t(copy.level, language)} {record.level} · {className}
          </p>
          <BuildStatus summary={summary} language={language} />
          {hasExtraCards(record) ? (
            <p className="mt-2">
              <span
                data-extra-tag
                className="rounded-full border border-gold px-2 py-0.5 font-display text-[9px] font-bold uppercase tracking-[0.14em] text-gold-bright"
              >
                {t(copy.extraCards, language)}
              </span>
            </p>
          ) : null}
          <Link
            href={`/personaje/${record.id}/crear`}
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-md border border-edge px-3 font-display text-[10px] font-semibold tracking-wider text-gold uppercase transition-colors hover:border-gold-dim hover:bg-gold/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            aria-label={`${t(copy.continueBuilding, language)}: ${name}`}
          >
            <EditIcon size={14} />
            {t(copy.continueBuilding, language)}
          </Link>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-edge px-4 py-3 sm:px-5">
        <button
          type="button"
          className={actionButton}
          disabled={cloneBlocked}
          aria-describedby={cloneBlocked ? blockedId : undefined}
          aria-label={`${t(copy.clone, language)}: ${name}`}
          onClick={onClone}
        >
          <MdContentCopy size={14} /> {t(copy.clone, language)}
        </button>
        <button
          type="button"
          className={actionButton}
          aria-label={`${t(copy.download, language)}: ${name}`}
          onClick={onDownload}
        >
          <DownloadIcon size={14} /> {t(copy.download, language)}
        </button>
        <button
          type="button"
          className={dangerButton}
          aria-label={`${t(copy.delete, language)}: ${name}`}
          aria-expanded={confirming}
          onClick={() => setConfirming(true)}
        >
          <TrashIcon size={14} /> {t(copy.delete, language)}
        </button>
        {cloneBlocked ? (
          <p id={blockedId} className="basis-full text-xs leading-relaxed text-mist">
            {t(copy.cloneBlocked, language)}
          </p>
        ) : null}
      </div>
      {confirming ? (
        <DeleteConfirmation
          name={name}
          language={language}
          onDownload={onDownload}
          onConfirm={onDelete}
          onCancel={() => setConfirming(false)}
        />
      ) : null}
    </article>
  );
}

/** A stored character that cannot be read: explained, downloadable, deletable. */
export function DamagedCharacterCard({
  damaged,
  language,
  onDownload,
  onDelete,
}: {
  damaged: DamagedCharacter;
  language: Language;
  onDownload: () => void;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const name = damaged.name?.trim() || t(copy.unnamed, language);
  return (
    <article
      role="alert"
      className="overflow-hidden rounded-card border border-blood/70 bg-[linear-gradient(145deg,rgba(74,22,28,0.35),rgba(14,14,25,0.95))] shadow-lg shadow-black/15"
    >
      <div className="p-4 sm:p-5">
        <p className="font-display text-[10px] font-semibold tracking-[0.2em] text-blood-bright uppercase">
          {t(copy.damagedTitle, language)}
        </p>
        <h3 className="mt-1 truncate font-display text-lg font-semibold text-bone">
          {name}
        </h3>
        <CharacterDamageDetails error={damaged.error} language={language} />
      </div>
      <div className="flex flex-wrap gap-2 border-t border-blood/40 px-4 py-3 sm:px-5">
        <button
          type="button"
          className={actionButton}
          aria-label={`${t(copy.download, language)}: ${name}`}
          onClick={onDownload}
        >
          <DownloadIcon size={14} /> {t(copy.download, language)}
        </button>
        <button
          type="button"
          className={dangerButton}
          aria-label={`${t(copy.delete, language)}: ${name}`}
          aria-expanded={confirming}
          onClick={() => setConfirming(true)}
        >
          <TrashIcon size={14} /> {t(copy.delete, language)}
        </button>
      </div>
      {confirming ? (
        <DeleteConfirmation
          name={name}
          language={language}
          onDownload={onDownload}
          onConfirm={onDelete}
          onCancel={() => setConfirming(false)}
        />
      ) : null}
    </article>
  );
}

"use client";

import { useState } from "react";
import { EditIcon, TrashIcon } from "@/components/icons";
import {
  sessionDialogTexts as texts,
  type SessionDialogBusy,
  type SessionDialogMessage,
} from "@/components/canvas-sessions/session-dialog-copy";
import type { CanvasSessionSummary } from "@/lib/canvas";
import { t, useLanguage } from "@/lib/i18n";
import { htmlLang } from "@/lib/i18n-core";

export function SessionList({
  sessions,
  activeSessionId,
  busy,
  setBusy,
  setMessage,
  onSelect,
  onRename,
  onDelete,
}: {
  sessions: CanvasSessionSummary[];
  activeSessionId: string | null;
  busy: SessionDialogBusy;
  setBusy: (busy: SessionDialogBusy) => void;
  setMessage: (message: SessionDialogMessage | null) => void;
  onSelect: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => Promise<void>;
}) {
  const { language } = useLanguage();
  const [sessionToDelete, setSessionToDelete] =
    useState<CanvasSessionSummary | null>(null);
  const [sessionToRename, setSessionToRename] =
    useState<CanvasSessionSummary | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const dateFormatter = new Intl.DateTimeFormat(htmlLang(language), {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const renameSelectedSession = () => {
    if (!sessionToRename || !renameValue.trim()) return;
    try {
      onRename(sessionToRename.id, renameValue);
      setSessionToRename(null);
      setRenameValue("");
      setMessage({
        tone: "success",
        text: t(texts.renameSuccess, language),
      });
    } catch {
      setMessage({ tone: "error", text: t(texts.renameError, language) });
    }
  };

  const deleteSelectedSession = async () => {
    if (!sessionToDelete) return;
    setBusy("delete");
    setMessage(null);
    try {
      await onDelete(sessionToDelete.id);
      setSessionToDelete(null);
      setMessage({
        tone: "success",
        text: t(texts.deleteSuccess, language),
      });
    } catch {
      setMessage({ tone: "error", text: t(texts.deleteError, language) });
    } finally {
      setBusy(null);
    }
  };

  if (sessions.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-edge p-5 text-center text-sm text-haze">
        {t(texts.empty, language)}
      </p>
    );
  }

  return sessions.map((session) => {
    const isActive = session.id === activeSessionId;
    const isConfirmingDelete = sessionToDelete?.id === session.id;
    const isRenaming = sessionToRename?.id === session.id;
    const canDelete = sessions.length > 1 && busy === null;

    return (
      <div
        key={session.id}
        className={`rounded-xl border transition-colors ${
          isActive
            ? "border-gold-dim bg-gold/10"
            : "border-edge bg-ink/45 hover:border-gold-dim/60"
        }`}
      >
        <div className="flex items-center gap-2 p-2">
          <button
            type="button"
            onClick={() => onSelect(session.id)}
            aria-pressed={isActive}
            aria-label={session.name}
            className="flex min-h-10 min-w-0 flex-1 items-center justify-between gap-4 rounded-lg p-2 text-left focus-visible:outline-2 focus-visible:outline-gold"
          >
            <span className="min-w-0">
              <span className="block truncate font-display text-sm font-semibold text-bone">
                {session.name}
              </span>
              <span className="mt-1 block text-xs text-haze">
                {t(texts.updated, language)}{" "}
                {dateFormatter.format(new Date(session.updatedAt))}
              </span>
            </span>
            {isActive && (
              <span className="shrink-0 rounded-full border border-gold-dim/70 bg-gold/15 px-2.5 py-1 font-display text-[10px] font-bold tracking-wider text-gold uppercase">
                {t(texts.active, language)}
              </span>
            )}
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => {
              setSessionToDelete(null);
              setSessionToRename(session);
              setRenameValue(session.name);
              setMessage(null);
            }}
            aria-label={`${t(texts.editSession, language)}: ${session.name}`}
            title={t(texts.editSession, language)}
            className="flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-lg text-haze transition-colors hover:bg-gold/10 hover:text-gold focus-visible:outline-2 focus-visible:outline-gold disabled:opacity-30"
          >
            <EditIcon size={16} />
          </button>
          <button
            type="button"
            disabled={!canDelete}
            onClick={() => {
              setSessionToRename(null);
              setSessionToDelete(session);
              setMessage(null);
            }}
            aria-label={`${t(texts.deleteSession, language)}: ${session.name}`}
            title={
              sessions.length <= 1
                ? t(texts.keepOneSession, language)
                : t(texts.deleteSession, language)
            }
            className="flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-lg text-haze transition-colors hover:bg-blood/15 hover:text-blood-bright focus-visible:outline-2 focus-visible:outline-blood-bright disabled:cursor-not-allowed disabled:opacity-30"
          >
            <TrashIcon size={16} />
          </button>
        </div>

        {isRenaming && (
          <form
            className="flex gap-2 border-t border-gold-dim/30 bg-gold/5 px-4 py-3 max-sm:flex-col"
            onSubmit={(event) => {
              event.preventDefault();
              renameSelectedSession();
            }}
          >
            <label className="sr-only" htmlFor={`session-name-${session.id}`}>
              {t(texts.sessionName, language)}
            </label>
            <input
              id={`session-name-${session.id}`}
              autoFocus
              value={renameValue}
              onChange={(event) => setRenameValue(event.target.value)}
              className="min-h-10 min-w-0 flex-1 rounded-md border border-edge bg-field px-3 py-1.5 text-sm text-bone focus:border-gold-dim focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setSessionToRename(null);
                setRenameValue("");
              }}
              className="min-h-10 rounded-md border border-edge px-3 py-1.5 text-xs text-mist hover:text-bone"
            >
              {t(texts.cancel, language)}
            </button>
            <button
              type="submit"
              disabled={!renameValue.trim()}
              className="min-h-10 rounded-md border border-gold-dim bg-gold/10 px-3 py-1.5 text-xs font-semibold text-gold hover:bg-gold/15 disabled:opacity-40"
            >
              {t(texts.saveName, language)}
            </button>
          </form>
        )}

        {isConfirmingDelete && (
          <div
            role="group"
            aria-label={`${t(texts.deleteSession, language)}: ${session.name}`}
            className="border-t border-blood/35 bg-blood/10 px-4 py-3"
          >
            <p className="text-sm leading-snug text-bone">
              {t(texts.deleteConfirmation, language)}
            </p>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => setSessionToDelete(null)}
                className="min-h-10 rounded-md border border-edge px-3 py-1.5 text-xs text-mist hover:text-bone disabled:opacity-50"
              >
                {t(texts.cancel, language)}
              </button>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void deleteSelectedSession()}
                className="flex min-h-10 items-center gap-1.5 rounded-md border border-blood/70 bg-blood/20 px-3 py-1.5 text-xs font-semibold text-blood-bright hover:bg-blood/30 disabled:opacity-50"
              >
                <TrashIcon />
                {t(texts.delete, language)}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  });
}

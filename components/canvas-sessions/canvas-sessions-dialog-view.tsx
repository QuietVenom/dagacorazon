"use client";

import { useRef, useState } from "react";
import {
  PlusIcon,
  SessionsIcon,
} from "@/components/icons";
import {
  sessionDialogTexts as texts,
  type SessionDialogBusy,
  type SessionDialogMessage,
} from "@/components/canvas-sessions/session-dialog-copy";
import { SessionList } from "@/components/canvas-sessions/session-list";
import { SessionTransferControls } from "@/components/canvas-sessions/session-transfer-controls";
import { useDialogFocus } from "@/components/canvas-sessions/use-dialog-focus";
import type {
  CanvasSessionDownload,
  CanvasSessionSummary,
} from "@/lib/canvas";
import { t, useLanguage } from "@/lib/i18n";
import { useContainedScroll } from "@/lib/use-contained-scroll";

export interface CanvasSessionsDialogProps {
  open: boolean;
  sessions: CanvasSessionSummary[];
  activeSessionId: string | null;
  onClose: () => void;
  onSelect: (id: string) => void;
  onCreate: (name: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => Promise<void>;
  onExport: (id: string) => Promise<CanvasSessionDownload>;
  onImport: (source: string) => Promise<string>;
}

export function CanvasSessionsDialogView({
  open,
  sessions,
  activeSessionId,
  onClose,
  onSelect,
  onCreate,
  onRename,
  onDelete,
  onExport,
  onImport,
}: CanvasSessionsDialogProps) {
  const { language } = useLanguage();
  const [newName, setNewName] = useState("");
  const [busy, setBusy] = useState<SessionDialogBusy>(null);
  const [message, setMessage] = useState<SessionDialogMessage | null>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  useContainedScroll(overlayRef, open);
  const closeRef = useRef<HTMLButtonElement>(null);

  useDialogFocus({
    open,
    onClose,
    dialogRef,
    initialFocusRef: closeRef,
  });

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="canvas-sessions-title"
        aria-describedby="canvas-sessions-description"
        className="flex max-h-[min(760px,calc(100vh-2rem))] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-gold-dim/50 bg-card shadow-2xl shadow-black/70"
      >
        <header className="flex items-start justify-between gap-4 border-b border-edge bg-ink/70 px-6 py-5">
          <div>
            <div className="mb-1 flex items-center gap-2 text-gold">
              <SessionsIcon size={20} />
              <h2
                id="canvas-sessions-title"
                className="font-display text-lg font-bold tracking-wide uppercase"
              >
                {t(texts.title, language)}
              </h2>
            </div>
            <p
              id="canvas-sessions-description"
              className="text-sm text-mist"
            >
              {t(texts.description, language)}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t(texts.close, language)}
            className="rounded-lg border border-edge px-3 py-1.5 text-sm text-mist transition-colors hover:border-gold-dim hover:text-bone focus-visible:outline-2 focus-visible:outline-gold"
          >
            {t(texts.close, language)}
          </button>
        </header>

        <div className="overflow-y-auto p-6">
          <div className="space-y-2">
            <SessionList
              sessions={sessions}
              activeSessionId={activeSessionId}
              busy={busy}
              setBusy={setBusy}
              setMessage={setMessage}
              onSelect={onSelect}
              onRename={onRename}
              onDelete={onDelete}
            />
          </div>

          <form
            className="mt-6 flex gap-2 border-t border-edge pt-5 max-sm:flex-col"
            onSubmit={(event) => {
              event.preventDefault();
              try {
                onCreate(newName.trim() || t(texts.newSession, language));
                setNewName("");
                setMessage(null);
              } catch {
                setMessage({
                  tone: "error",
                  text: t(texts.createError, language),
                });
              }
            }}
          >
            <label className="sr-only" htmlFor="new-session-name">
              {t(texts.newName, language)}
            </label>
            <input
              id="new-session-name"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              placeholder={t(texts.newPlaceholder, language)}
              className="min-w-0 flex-1 rounded-lg border border-edge bg-field px-3 py-2 text-sm text-bone placeholder:text-mist focus:border-gold-dim focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy !== null}
              className="flex items-center justify-center gap-2 rounded-lg border border-gold-dim bg-gold/10 px-4 py-2 font-display text-xs font-semibold tracking-wide text-gold uppercase transition-colors hover:bg-gold/15 disabled:opacity-50"
            >
              <PlusIcon /> {t(texts.newSession, language)}
            </button>
          </form>

          {message && (
            <p
              role="status"
              className={`mt-4 rounded-lg border px-3 py-2 text-sm ${
                message.tone === "success"
                  ? "border-emerald-700/60 bg-emerald-950/30 text-emerald-300"
                  : "border-blood/60 bg-blood/15 text-blood-bright"
              }`}
            >
              {message.text}
            </p>
          )}
        </div>

        <footer className="flex flex-wrap justify-end gap-2 border-t border-edge bg-ink/55 px-6 py-4">
          <SessionTransferControls
            activeSessionId={activeSessionId}
            busy={busy}
            setBusy={setBusy}
            setMessage={setMessage}
            onExport={onExport}
            onImport={onImport}
          />
        </footer>
      </section>
    </div>
  );
}

"use client";

import { useState } from "react";
import { PlusIcon } from "@/components/icons";
import {
  sessionDialogTexts as texts,
  type SessionDialogBusy,
  type SessionDialogMessage,
} from "@/components/canvas-sessions/session-dialog-copy";
import { SessionList } from "@/components/canvas-sessions/session-list";
import { SessionTransferControls } from "@/components/canvas-sessions/session-transfer-controls";
import { FloatingModule } from "@/components/ui/floating-module";
import type { CanvasSessionDownload, CanvasSessionSummary } from "@/lib/canvas";
import { t, useLanguage } from "@/lib/i18n";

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

  if (!open) return null;

  // The shared floating module: focus, Tab, Escape, the dimmed area, and its
  // own gestures are the same here as in every other window of the app.
  return (
    <FloatingModule
      title={t(texts.title, language)}
      closeLabel={t(texts.close, language)}
      onClose={onClose}
    >
      <p className="mb-4 text-sm text-mist">{t(texts.description, language)}</p>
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
      <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-edge pt-4">
        <SessionTransferControls
          activeSessionId={activeSessionId}
          busy={busy}
          setBusy={setBusy}
          setMessage={setMessage}
          onExport={onExport}
          onImport={onImport}
        />
      </div>
    </FloatingModule>
  );
}

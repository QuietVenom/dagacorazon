"use client";

import { useRef } from "react";
import { DownloadIcon, UploadIcon } from "@/components/icons";
import {
  sessionDialogTexts as texts,
  type SessionDialogBusy,
  type SessionDialogMessage,
} from "@/components/canvas-sessions/session-dialog-copy";
import type { CanvasSessionDownload } from "@/lib/canvas";
import { t, useLanguage } from "@/lib/i18n";

export function SessionTransferControls({
  activeSessionId,
  busy,
  setBusy,
  setMessage,
  onExport,
  onImport,
}: {
  activeSessionId: string | null;
  busy: SessionDialogBusy;
  setBusy: (busy: SessionDialogBusy) => void;
  setMessage: (message: SessionDialogMessage | null) => void;
  onExport: (id: string) => Promise<CanvasSessionDownload>;
  onImport: (source: string) => Promise<string>;
}) {
  const { language } = useLanguage();
  const fileRef = useRef<HTMLInputElement>(null);

  const download = async () => {
    if (!activeSessionId) return;
    setBusy("export");
    setMessage(null);
    try {
      const exported = await onExport(activeSessionId);
      const url = URL.createObjectURL(
        new Blob([exported.contents], { type: "application/json" }),
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = exported.filename;
      anchor.hidden = true;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch {
      setMessage({ tone: "error", text: t(texts.exportError, language) });
    } finally {
      setBusy(null);
    }
  };

  const importFile = async (file: File) => {
    setBusy("import");
    setMessage(null);
    try {
      await onImport(await file.text());
      setMessage({ tone: "success", text: t(texts.imported, language) });
    } catch {
      setMessage({ tone: "error", text: t(texts.importError, language) });
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void importFile(file);
        }}
      />
      <button
        type="button"
        disabled={busy !== null}
        onClick={() => fileRef.current?.click()}
        className="flex min-h-10 items-center gap-2 rounded-lg border border-edge bg-field px-4 py-2 font-display text-xs font-semibold tracking-wide text-mist uppercase transition-colors hover:border-gold-dim hover:text-bone disabled:opacity-50"
      >
        <UploadIcon />
        {busy === "import"
          ? t(texts.importing, language)
          : t(texts.import, language)}
      </button>
      <button
        type="button"
        disabled={busy !== null || !activeSessionId}
        onClick={() => void download()}
        className="flex min-h-10 items-center gap-2 rounded-lg border border-gold-dim bg-gold/10 px-4 py-2 font-display text-xs font-semibold tracking-wide text-gold uppercase transition-colors hover:bg-gold/15 disabled:opacity-50"
      >
        <DownloadIcon />
        {busy === "export"
          ? t(texts.exporting, language)
          : t(texts.export, language)}
      </button>
    </>
  );
}

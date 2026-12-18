"use client";

import { useMemo, useState } from "react";
import { DownloadIcon } from "@/components/icons";
import { downloadPdfCopy as copy } from "@/components/player-character-sheet/download-pdf-copy";
import type { CharacterCardInstance } from "@/lib/card-runtime";
import { t, type Language } from "@/lib/i18n-core";
import { activeModes } from "@/lib/pdf-sheet/active-modes";
import type { PlayerCharacterSheet } from "@/lib/player-character";
import type { ResolvedRangerCompanion } from "@/lib/ranger-companion";

type DownloadState =
  | { kind: "idle" }
  | { kind: "working" }
  | { kind: "done"; leftOut: string[] }
  | { kind: "failed" };

/**
 * Downloads the character as a fillable PDF. The PDF is built in the browser
 * when the button is pressed; the library and the template load then.
 */
export function DownloadPdf({
  language,
  character,
  cards,
  companion,
}: {
  language: Language;
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  companion: ResolvedRangerCompanion | null;
}) {
  const [state, setState] = useState<DownloadState>({ kind: "idle" });
  const modes = useMemo(
    () => activeModes({ character, cards, language }),
    [character, cards, language],
  );
  const working = state.kind === "working";

  const download = async () => {
    if (working) return;
    setState({ kind: "working" });
    try {
      const { downloadCharacterPdf } = await import("@/lib/pdf-sheet/download");
      const leftOut = await downloadCharacterPdf({ character, cards, companion, language });
      setState({ kind: "done", leftOut });
    } catch {
      setState({ kind: "failed" });
    }
  };

  return (
    <div className="flex flex-col gap-1.5 border-t border-edge py-2">
      <button
        type="button"
        aria-disabled={working}
        onClick={download}
        className="flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-gold-dim bg-field px-4 font-display text-xs font-bold uppercase tracking-[0.12em] text-gold hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright aria-disabled:opacity-60"
      >
        <DownloadIcon size={14} />
        {t(copy.action, language)}
      </button>
      {modes.length > 0 ? (
        <p className="text-xs leading-snug text-ash">
          {t(copy.includes, language)} {modes.join(", ")}.
        </p>
      ) : null}
      <p role="status" className="text-xs leading-snug text-ash empty:hidden">
        {working ? t(copy.working, language) : null}
        {state.kind === "done" ? t(copy.done, language) : null}
        {state.kind === "done" && state.leftOut.length > 0
          ? ` ${t(copy.leftOut, language)} ${state.leftOut.join(", ")}.`
          : null}
      </p>
      {state.kind === "failed" ? (
        <p role="alert" className="text-xs leading-snug text-blood-bright">
          {t(copy.failed, language)}
        </p>
      ) : null}
    </div>
  );
}

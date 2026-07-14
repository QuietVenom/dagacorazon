"use client";

import { useId, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { t, type Language } from "@/lib/i18n-core";
import { builderCopy } from "@/components/player-character-builder/copy";
import { FloatingDialog } from "@/components/ui/floating-dialog";

/**
 * Builder-scoped "Rules & guidance" control: a labelled trigger that opens a
 * floating, scrollable dialog with the section's SRD-grounded guide. Opening
 * or closing it never touches character state.
 */
export function RulesGuide({
  language,
  title,
  content,
}: {
  language: Language;
  /** Accessible dialog title, e.g. the section name. */
  title: string;
  /** Localized Markdown guide content. */
  content: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gold-dim bg-gold/5 px-4 py-2 font-display text-sm font-bold text-gold transition-colors hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        <span aria-hidden="true">ℹ</span>
        {t(builderCopy.rulesGuide, language)}
      </button>

      {open ? (
        <FloatingDialog labelledBy={titleId} onClose={close}>
          <div className="flex items-center justify-between gap-3 border-b border-edge bg-ink/60 px-4 py-2">
            <h3
              id={titleId}
              className="font-display text-sm font-bold tracking-wider text-gold uppercase"
            >
              {t(builderCopy.rulesGuide, language)} · {title}
            </h3>
            <button
              type="button"
              onClick={close}
              aria-label={t(builderCopy.closeGuide, language)}
              className="-mr-1 flex size-11 shrink-0 items-center justify-center rounded-md text-mist transition-colors hover:bg-white/5 hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              ✕
            </button>
          </div>
          <div className="info-prose overflow-y-auto px-5 py-4">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
          </div>
          <div className="border-t border-edge px-4 py-3">
            <button
              type="button"
              onClick={close}
              className="min-h-11 w-full rounded-lg border border-edge px-4 font-semibold text-bone transition-colors hover:border-gold-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto"
            >
              {t(builderCopy.closeGuide, language)}
            </button>
          </div>
        </FloatingDialog>
      ) : null}
    </>
  );
}

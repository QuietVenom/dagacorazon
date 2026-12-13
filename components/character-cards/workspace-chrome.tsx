"use client";

import { useState } from "react";
import { SlotPortal } from "@/components/character-cards/slot-portal";
import { copy } from "@/components/character-cards/copy";
import { cardLabeler } from "@/lib/card-labeler";
import type { CardExternalInstruction } from "@/lib/card-runtime";
import {
  TOAST_REGION_ID,
  Toast,
  type ToastTone,
} from "@/components/ui/toast";
import type { Language } from "@/lib/i18n-core";
import { t } from "@/lib/i18n-core";


export function CardWorkspaceFeedback({
  language,
  notice,
  noticeKey = 0,
  noticeTone = "info",
  externalInstructions,
}: {
  language: Language;
  notice?: string;
  noticeKey?: number;
  noticeTone?: ToastTone;
  externalInstructions: readonly CardExternalInstruction[];
}) {
  const shown = `${noticeKey}:${notice ?? ""}`;
  const [dismissed, setDismissed] = useState<string>();
  if ((!notice && externalInstructions.length === 0) || dismissed === shown) {
    return null;
  }
  // On the Sheet the result of an action is a toast, visible from every tab.
  // It carries what the table must resolve, so both leave together.
  return (
    <SlotPortal slotId={TOAST_REGION_ID}>
      <Toast
        key={shown}
        tone={noticeTone}
        dismissLabel={t(copy.noticeDismiss, language)}
        onDismiss={() => setDismissed(shown)}
      >
        {notice ? <p>{notice}</p> : null}
        {externalInstructions.length > 0 ? (
          <div
            role="group"
            aria-label={t(copy.externalResults, language)}
            className="border-t border-edge pt-1"
          >
            <p className="font-display text-[10px] font-bold uppercase tracking-wider text-sky-300">
              {t(copy.externalResults, language)}
            </p>
            <ul className="text-[13px] text-ash">
              {externalInstructions.map((instruction) => {
                // In the language its card is served in.
                const labels = cardLabeler(instruction.source.definitionId, language);
                return (
                  <li key={instruction.id}>
                    {labels.effect(instruction.source.featureId, instruction.effect)}
                    {instruction.amount !== undefined
                      ? `: ${instruction.amount}`
                      : ""}{" "}
                    · {labels.target(instruction.target)}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </Toast>
    </SlotPortal>
  );
}

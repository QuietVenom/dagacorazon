"use client";

import { useState } from "react";
import { SlotPortal } from "@/components/character-cards/slot-portal";
import { copy, humanize } from "@/components/character-cards/copy";
import type { CardExternalInstruction } from "@/lib/card-runtime";
import {
  TOAST_REGION_ID,
  Toast,
  type ToastTone,
} from "@/components/ui/toast";
import type { Language } from "@/lib/i18n-core";
import { t } from "@/lib/i18n-core";


export function CardWorkspaceHeader({
  language,
  restPlanning,
  longRestPlanning,
  onToggleRestPlanning,
  onToggleLongRestPlanning,
  onCompleteShortRest,
  onCompleteLongRest,
  onLifecycle,
  manageCards,
  lifecycleControls = true,
}: {
  /** Control that opens the Loadout and Vault manager. */
  manageCards?: React.ReactNode;
  /** Off where the host offers rests and session events itself. */
  lifecycleControls?: boolean;
  language: Language;
  restPlanning: boolean;
  longRestPlanning: boolean;
  onToggleRestPlanning: () => void;
  onToggleLongRestPlanning: () => void;
  onCompleteShortRest: () => void;
  onCompleteLongRest: () => void;
  onLifecycle: (event: "sessionStart" | "sessionEnd" | "sceneEnd") => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="font-display text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
          Daggerheart
        </p>
        <h2
          id="character-cards-title"
          className="mt-1 text-2xl font-semibold text-bone"
        >
          {t(copy.title, language)}
        </h2>
      </div>
      <div className="flex flex-wrap gap-2">
        {manageCards ?? null}
        {lifecycleControls ? (
        <SlotPortal slotId="sheet-rest-slot">
        <LifecycleButton
          pressed={restPlanning}
          onClick={onToggleRestPlanning}
        >
          {t(
            restPlanning ? copy.finishArrangement : copy.startRest,
            language,
          )}
        </LifecycleButton>
        <LifecycleButton
          pressed={longRestPlanning}
          onClick={onToggleLongRestPlanning}
        >
          {t(
            longRestPlanning
              ? copy.finishLongRestPreparation
              : copy.prepareLongRest,
            language,
          )}
        </LifecycleButton>
        <LifecycleButton onClick={onCompleteShortRest}>
          {t(copy.shortRest, language)}
        </LifecycleButton>
        <LifecycleButton onClick={onCompleteLongRest}>
          {t(copy.longRest, language)}
        </LifecycleButton>
        <LifecycleButton onClick={() => onLifecycle("sessionStart")}>
          {t(copy.sessionStart, language)}
        </LifecycleButton>
        <LifecycleButton onClick={() => onLifecycle("sessionEnd")}>
          {t(copy.sessionEnd, language)}
        </LifecycleButton>
        <LifecycleButton onClick={() => onLifecycle("sceneEnd")}>
          {t(copy.sceneEnd, language)}
        </LifecycleButton>
        </SlotPortal>
        ) : null}
      </div>
    </div>
  );
}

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
              {externalInstructions.map((instruction) => (
                <li key={instruction.id}>
                  {humanize(instruction.effect)}
                  {instruction.amount !== undefined
                    ? `: ${instruction.amount}`
                    : ""}{" "}
                  · {humanize(instruction.target)}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Toast>
    </SlotPortal>
  );
}

export function CardCollection({
  title,
  count,
  emptyLabel,
  children,
}: {
  title: string;
  count: number;
  emptyLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="font-display text-xs font-bold uppercase tracking-widest text-gold">
        {title} · {count}
      </h3>
      <div className="mt-3 grid gap-3">
        {count > 0 ? children : <p className="text-sm text-mist">{emptyLabel}</p>}
      </div>
    </div>
  );
}

function LifecycleButton({
  children,
  pressed,
  onClick,
}: {
  children: React.ReactNode;
  pressed?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      {...(pressed === undefined ? {} : { "aria-pressed": pressed })}
      onClick={onClick}
      className="min-h-11 rounded-lg border border-edge px-3 py-2 text-xs text-bone hover:border-gold-dim"
    >
      {children}
    </button>
  );
}

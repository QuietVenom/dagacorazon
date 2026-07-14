"use client";

import { t, ui, useLanguage } from "@/lib/i18n";
import type { CanvasElement } from "@/lib/types";
import { TrashIcon } from "@/components/icons";
import {
  ADVERSARY_TOKEN_COLOR,
  PC_TOKEN_COLOR,
  canvasTexts,
} from "@/components/table-canvas/canvas-copy";

export type SelectedElementInspectorProps = {
  selected: CanvasElement | undefined;
  patchElement: (id: string, patch: Partial<CanvasElement>) => void;
  removeElement: (id: string) => void;
  setTokenType: (id: string, type: "pc" | "adversary") => void;
};

export function SelectedElementInspector({
  selected,
  patchElement,
  removeElement,
  setTokenType,
}: SelectedElementInspectorProps) {
  const { language } = useLanguage();

  if (!selected) return null;

  const tokenOptions = [
    {
      type: "pc",
      label: canvasTexts.pc,
      color: PC_TOKEN_COLOR,
      active: selected.kind === "pc-token",
    },
    {
      type: "adversary",
      label: canvasTexts.adversary,
      color: ADVERSARY_TOKEN_COLOR,
      active: selected.kind === "adversary-token",
    },
  ] as const;

  return (
    <div className="mt-auto rounded-lg border border-gold-dim/40 bg-card p-3">
      <label
        htmlFor="canvas-element-name"
        className="mb-1 block font-display text-[10px] font-semibold tracking-wider text-mist uppercase"
      >
        {t(canvasTexts.name, language)}
      </label>
      <input
        id="canvas-element-name"
        className="w-full rounded-md border border-edge bg-field px-2 py-1.5 text-sm text-bone focus:border-gold-dim focus:outline-none"
        value={selected.name}
        onChange={(event) =>
          patchElement(selected.id, { name: event.target.value })
        }
      />

      {(selected.kind === "pc-token" ||
        selected.kind === "adversary-token") &&
        !selected.imageId &&
        !selected.image && (
          <div className="mt-3">
            <span className="mb-1 block font-display text-[10px] font-semibold tracking-wider text-mist uppercase">
              {t(canvasTexts.tokenType, language)}
            </span>
            <div className="flex flex-col gap-1.5">
              {tokenOptions.map((option) => (
                <button
                  key={option.type}
                  type="button"
                  aria-pressed={option.active}
                  onClick={() => setTokenType(selected.id, option.type)}
                  className={`flex min-h-10 items-center gap-2 rounded-md border px-2.5 py-1.5 font-display text-[11px] font-semibold transition-colors ${
                    option.active
                      ? "border-gold-dim bg-gold/10 text-bone"
                      : "border-edge text-mist hover:border-gold-dim hover:text-bone"
                  }`}
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border border-abyss/40"
                    style={{ background: option.color }}
                  />
                  {t(option.label, language)}
                </button>
              ))}
            </div>
          </div>
        )}

      <button
        type="button"
        onClick={() => removeElement(selected.id)}
        className="mt-2 flex min-h-10 items-center gap-1.5 rounded-md px-2 py-1 text-xs text-blood-bright transition-colors hover:bg-blood/15"
      >
        <TrashIcon /> {t(ui.remove, language)}
      </button>
    </div>
  );
}

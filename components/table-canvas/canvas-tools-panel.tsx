"use client";

import { ImageIcon, PlusIcon, SessionsIcon } from "@/components/icons";
import { CanvasCatalogSections } from "@/components/table-canvas/canvas-catalog-sections";
import {
  PC_TOKEN_COLOR,
  canvasTexts,
} from "@/components/table-canvas/canvas-copy";
import { toolButtonClasses } from "@/components/table-canvas/catalog-picker-primitives";
import {
  SelectedElementInspector,
  type SelectedElementInspectorProps,
} from "@/components/table-canvas/selected-element-inspector";
import { t, useLanguage } from "@/lib/i18n";
import type {
  CanvasElement,
  StatblockSnapshot,
} from "@/lib/types";

export type CanvasToolsPanelProps = SelectedElementInspectorProps & {
  imageStorageError: boolean;
  onOpenSessions: () => void;
  addElement: (partial: Omit<CanvasElement, "id" | "x" | "y">) => void;
  addStatblocks: (
    snapshot: StatblockSnapshot,
    name: string,
    count: number,
  ) => void;
  uploadImage: (kind: "pc-token" | "image") => void;
};

export function CanvasToolsPanel({
  selected,
  imageStorageError,
  onOpenSessions,
  addElement,
  addStatblocks,
  uploadImage,
  patchElement,
  removeElement,
  setTokenType,
}: CanvasToolsPanelProps) {
  const { language } = useLanguage();

  return (
    <>
      <button
        type="button"
        className={`${toolButtonClasses} mb-2 border-gold-dim/60 bg-gold/10 text-gold`}
        onClick={onOpenSessions}
      >
        <SessionsIcon /> {t(canvasTexts.sessions, language)}
      </button>
      {/* Two across where the panel is wide enough (the phone sheet), one
          per row in the narrow side panel. */}
      <div className="grid grid-cols-1 gap-2 @xs:grid-cols-2">
        <button
          type="button"
          className={toolButtonClasses}
          onClick={() =>
            addElement({
              kind: "pc-token",
              name: t(canvasTexts.token, language),
              color: PC_TOKEN_COLOR,
            })
          }
        >
          <PlusIcon /> {t(canvasTexts.token, language)}
        </button>
        <button
          type="button"
          className={toolButtonClasses}
          onClick={() => addElement({ kind: "counter", name: "", count: 0 })}
        >
          <PlusIcon /> {t(canvasTexts.counter, language)}
        </button>
        <button
          type="button"
          className={toolButtonClasses}
          onClick={() => addElement({ kind: "note", name: "", threads: [] })}
        >
          <PlusIcon /> {t(canvasTexts.note, language)}
        </button>
        <button
          type="button"
          className={toolButtonClasses}
          onClick={() => uploadImage("pc-token")}
        >
          <ImageIcon /> {t(canvasTexts.imageToken, language)}
        </button>
        <button
          type="button"
          className={toolButtonClasses}
          onClick={() => uploadImage("image")}
        >
          <ImageIcon /> {t(canvasTexts.image, language)}
        </button>
      </div>
      {imageStorageError && (
        <p role="alert" className="text-xs leading-snug text-blood-bright">
          {t(canvasTexts.imageStorageError, language)}
        </p>
      )}

      <CanvasCatalogSections addStatblocks={addStatblocks} />
      <SelectedElementInspector
        selected={selected}
        patchElement={patchElement}
        removeElement={removeElement}
        setTokenType={setTokenType}
      />
    </>
  );
}

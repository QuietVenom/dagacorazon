"use client";

import type {
  Dispatch,
  PointerEvent,
  RefObject,
  SetStateAction,
} from "react";
import { EditIcon } from "@/components/icons";
import { CanvasRangeRuler } from "@/components/canvas-range-ruler";
import {
  CanvasElementLayer,
  type CanvasElementCommands,
} from "@/components/table-canvas/canvas-element-layer";
import { canvasTexts } from "@/components/table-canvas/canvas-copy";
import { CanvasToolsTrigger } from "@/components/table-canvas/canvas-tools-shell";
import { t, ui, useLanguage } from "@/lib/i18n";
import {
  CANVAS_GRID_SIZE,
  type CanvasRangeMeasurement,
} from "@/lib/canvas-range";
import type { View } from "@/lib/use-canvas-interactions";
import type { CanvasElement } from "@/lib/types";
import { FaRulerHorizontal } from "react-icons/fa";
import { MdGridOff, MdGridOn } from "react-icons/md";

export type CanvasStageProps = {
  stageRef: RefObject<HTMLDivElement | null>;
  elements: CanvasElement[];
  selectedId: string | null;
  selected: CanvasElement | undefined;
  isDesktop: boolean;
  panelOpen: boolean;
  mobileToolsOpen: boolean;
  onPanelOpenChange: (open: boolean) => void;
  onMobileToolsOpenChange: (open: boolean) => void;
  snapToGrid: boolean;
  setSnapToGrid: Dispatch<SetStateAction<boolean>>;
  view: View;
  setView: Dispatch<SetStateAction<View>>;
  rulerActive: boolean;
  setRulerActive: Dispatch<SetStateAction<boolean>>;
  rangeMeasurement: CanvasRangeMeasurement | null;
  setRangeMeasurement: Dispatch<
    SetStateAction<CanvasRangeMeasurement | null>
  >;
  positionOf: (element: CanvasElement) => { x: number; y: number };
  imageWidthOf: (element: CanvasElement) => number;
  imageLeftOf: (element: CanvasElement) => number;
  formatThreadDate: (value: string) => string;
  elementCommands: CanvasElementCommands;
  onPointerDownStage: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (event: PointerEvent<HTMLDivElement>) => void;
};

export function CanvasStage({
  stageRef,
  elements,
  selectedId,
  selected,
  isDesktop,
  panelOpen,
  mobileToolsOpen,
  onPanelOpenChange,
  onMobileToolsOpenChange,
  snapToGrid,
  setSnapToGrid,
  view,
  setView,
  rulerActive,
  setRulerActive,
  rangeMeasurement,
  setRangeMeasurement,
  positionOf,
  imageWidthOf,
  imageLeftOf,
  formatThreadDate,
  elementCommands,
  onPointerDownStage,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}: CanvasStageProps) {
  const { language } = useLanguage();

  return (
    <div
      ref={stageRef}
      className={`relative flex-1 touch-none overflow-hidden ${
        rulerActive ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing"
      }`}
      style={{
        backgroundImage:
          "radial-gradient(circle, rgba(212,168,67,0.12) 1px, transparent 1px)",
        backgroundSize: `${CANVAS_GRID_SIZE * view.scale}px ${CANVAS_GRID_SIZE * view.scale}px`,
        backgroundPosition: `${view.x}px ${view.y}px`,
      }}
      onPointerDown={onPointerDownStage}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      <CanvasToolsTrigger
        isDesktop={isDesktop}
        panelOpen={panelOpen}
        mobileToolsOpen={mobileToolsOpen}
        onPanelOpenChange={onPanelOpenChange}
        onMobileToolsOpenChange={onMobileToolsOpenChange}
      />

      <button
        type="button"
        aria-pressed={snapToGrid}
        aria-label={t(
          snapToGrid ? canvasTexts.snapOn : canvasTexts.snapOff,
          language,
        )}
        title={t(
          snapToGrid ? canvasTexts.snapOn : canvasTexts.snapOff,
          language,
        )}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={() => setSnapToGrid((value) => !value)}
        className={`absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-lg border backdrop-blur transition-colors ${
          snapToGrid
            ? "border-gold-dim bg-gold/15 text-gold"
            : "border-edge bg-ink/85 text-mist hover:border-gold-dim hover:text-bone"
        }`}
      >
        {snapToGrid ? <MdGridOn size={20} /> : <MdGridOff size={20} />}
      </button>

      <button
        type="button"
        aria-label={t(canvasTexts.center, language)}
        title={t(canvasTexts.center, language)}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={() => setView({ x: 0, y: 0, scale: 1 })}
        className={`absolute left-5 z-50 flex h-13 w-13 items-center justify-center rounded-full bg-linear-to-br from-gold to-gold-bright text-2xl leading-none text-abyss shadow-lg shadow-gold/25 transition-all hover:scale-108 ${
          rulerActive
            ? "bottom-[calc(7rem+env(safe-area-inset-bottom))]"
            : "bottom-[calc(1.25rem+env(safe-area-inset-bottom))]"
        }`}
      >
        ⌖
      </button>
      <button
        type="button"
        aria-pressed={rulerActive}
        aria-label={t(canvasTexts.rangeRuler, language)}
        title={t(canvasTexts.rangeRuler, language)}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={() => {
          setRulerActive((active) => {
            if (active) setRangeMeasurement(null);
            return !active;
          });
        }}
        className={`absolute left-1/2 z-50 flex h-13 w-13 -translate-x-1/2 items-center justify-center rounded-full border shadow-lg transition-all hover:scale-108 ${
          rulerActive
            ? "bottom-[calc(7rem+env(safe-area-inset-bottom))] border-sky-300 bg-sky-400/90 text-abyss shadow-sky-400/30"
            : "bottom-[calc(1.25rem+env(safe-area-inset-bottom))] border-gold-dim/60 bg-ink/85 text-gold backdrop-blur hover:border-gold-dim"
        }`}
      >
        <FaRulerHorizontal size={18} />
      </button>

      <div
        className="absolute top-0 left-0"
        style={{
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          transformOrigin: "0 0",
        }}
      >
        <CanvasElementLayer
          elements={elements}
          selectedId={selectedId}
          positionOf={positionOf}
          imageWidthOf={imageWidthOf}
          imageLeftOf={imageLeftOf}
          formatThreadDate={formatThreadDate}
          copy={{
            remove: t(ui.remove, language),
            resizeImage: t(canvasTexts.resizeImage, language),
            counter: t(canvasTexts.counter, language),
            counterName: t(canvasTexts.counterName, language),
            note: t(canvasTexts.note, language),
            noteName: t(canvasTexts.noteName, language),
            addThread: t(canvasTexts.addThread, language),
            emptyThreads: t(canvasTexts.emptyThreads, language),
            threadPlaceholder: t(canvasTexts.threadPlaceholder, language),
          }}
          commands={elementCommands}
        />
      </div>

      {rulerActive && (
        <CanvasRangeRuler
          measurement={rangeMeasurement}
          view={view}
          onClear={() => setRangeMeasurement(null)}
          onClose={() => {
            setRulerActive(false);
            setRangeMeasurement(null);
          }}
        />
      )}

      {selected &&
        (isDesktop ? (
          <div className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 rounded-full border border-edge bg-card/90 px-4 py-1.5 font-display text-xs tracking-wide text-gold">
            {selected.name}
          </div>
        ) : (
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => onMobileToolsOpenChange(true)}
            className="absolute bottom-[calc(5rem+env(safe-area-inset-bottom))] left-1/2 z-30 flex min-h-10 max-w-[80vw] -translate-x-1/2 items-center gap-1.5 rounded-full border border-gold-dim/60 bg-card/95 px-4 py-2 font-display text-xs tracking-wide text-gold shadow-lg backdrop-blur active:bg-gold/10"
          >
            <EditIcon size={13} />
            <span className="truncate">
              {selected.name || t(canvasTexts.name, language)}
            </span>
          </button>
        ))}

      <p className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-abyss/70 px-4 py-1 text-center text-xs text-mist max-desk:hidden">
        {t(canvasTexts.help, language)}
      </p>
      {!selected && !rulerActive && (
        <p className="pointer-events-none absolute bottom-[calc(6rem+env(safe-area-inset-bottom))] left-1/2 max-w-[88vw] -translate-x-1/2 rounded-full bg-abyss/70 px-3 py-1 text-center text-[11px] text-mist desk:hidden">
          {t(canvasTexts.helpMobile, language)}
        </p>
      )}
    </div>
  );
}

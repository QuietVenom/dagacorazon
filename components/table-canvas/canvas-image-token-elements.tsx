"use client";

import { CanvasImage } from "@/components/table-canvas/canvas-image";
import type { CanvasElementRendererProps } from "@/components/table-canvas/canvas-element-types";
import { CANVAS_GRID_SIZE } from "@/lib/canvas-range";

export function CanvasFreeImageElement({
  element,
  selected,
  position,
  copy,
  commands,
  imageWidth,
  imageLeft,
}: CanvasElementRendererProps & {
  imageWidth: number;
  imageLeft: number;
}) {
  return (
    <div
      onPointerDown={(event) => commands.selectAndDrag(event, element)}
      className={`absolute rounded-lg ${selected ? "ring-2 ring-gold" : ""}`}
      style={{
        left: imageLeft,
        top: position.y - 200,
        width: imageWidth,
        zIndex: 0,
      }}
    >
      <CanvasImage
        imageId={element.imageId}
        legacyImage={element.image}
        alt={element.name}
        draggable={false}
        className="block h-auto w-full max-w-none rounded-lg select-none"
      />
      {selected && (
        <button
          type="button"
          aria-label={copy.resizeImage}
          title={copy.resizeImage}
          onPointerDown={(event) =>
            commands.beginImageResize(event, element)
          }
          onKeyDown={(event) =>
            commands.resizeImageByKeyboard(event, element)
          }
          className="absolute right-0 bottom-0 flex h-10 w-10 translate-x-1/2 translate-y-1/2 cursor-nwse-resize touch-none items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-gold"
        >
          <span
            aria-hidden
            className="relative h-6 w-6 rounded-sm border-2 border-abyss bg-gold shadow-lg shadow-black/50 after:absolute after:right-1 after:bottom-1 after:h-2 after:w-2 after:border-r-2 after:border-b-2 after:border-abyss"
          />
        </button>
      )}
    </div>
  );
}

export function CanvasTokenElement({
  element,
  selected,
  position,
  commands,
}: CanvasElementRendererProps) {
  return (
    <button
      onPointerDown={(event) => commands.selectAndDrag(event, element)}
      aria-label={element.name}
      className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-move overflow-visible select-none focus-visible:outline-none"
      style={{
        left: position.x,
        top: position.y,
        width: CANVAS_GRID_SIZE,
        height: CANVAS_GRID_SIZE,
        zIndex: 1,
      }}
    >
      <span
        className={`flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 shadow-lg transition-shadow group-focus-visible:ring-2 group-focus-visible:ring-gold ${
          selected
            ? "border-gold-bright ring-2 ring-gold/50"
            : "border-edge"
        }`}
        style={{
          background:
            element.imageId || element.image ? undefined : element.color,
        }}
      >
        {(element.imageId || element.image) && (
          <CanvasImage
            imageId={element.imageId}
            legacyImage={element.image}
            alt=""
            className="h-full w-full object-cover"
            draggable={false}
          />
        )}
      </span>
      <span className="pointer-events-none absolute top-full left-1/2 mt-1 max-w-24 -translate-x-1/2 truncate rounded border border-edge/80 bg-abyss/90 px-1.5 py-0.5 font-display text-[8px] leading-none font-semibold tracking-wide whitespace-nowrap text-bone shadow-md shadow-black/50">
        {element.name || "?"}
      </span>
    </button>
  );
}

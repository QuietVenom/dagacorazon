"use client";

import {
  CanvasCounterElement,
  CanvasNoteElement,
} from "@/components/table-canvas/canvas-counter-note-elements";
import {
  CanvasFreeImageElement,
  CanvasTokenElement,
} from "@/components/table-canvas/canvas-image-token-elements";
import {
  CanvasColossusElement,
  CanvasStandardStatblockElement,
} from "@/components/table-canvas/canvas-statblock-elements";
import type {
  CanvasElementCommands,
  CanvasElementCopy,
} from "@/components/table-canvas/canvas-element-types";
import type { CanvasElement } from "@/lib/types";

export type {
  CanvasElementCommands,
  CanvasElementCopy,
} from "@/components/table-canvas/canvas-element-types";

export function CanvasElementLayer({
  elements,
  selectedId,
  positionOf,
  imageWidthOf,
  imageLeftOf,
  formatThreadDate,
  copy,
  commands,
}: {
  elements: CanvasElement[];
  selectedId: string | null;
  positionOf: (element: CanvasElement) => { x: number; y: number };
  imageWidthOf: (element: CanvasElement) => number;
  imageLeftOf: (element: CanvasElement) => number;
  formatThreadDate: (value: string) => string;
  copy: CanvasElementCopy;
  commands: CanvasElementCommands;
}) {
  return (
    <>
      {elements.map((element) => {
        const shared = {
          element,
          selected: selectedId === element.id,
          position: positionOf(element),
          copy,
          commands,
        };

        if (element.kind === "image") {
          return (
            <CanvasFreeImageElement
              key={element.id}
              {...shared}
              imageWidth={imageWidthOf(element)}
              imageLeft={imageLeftOf(element)}
            />
          );
        }
        if (element.kind === "counter") {
          return <CanvasCounterElement key={element.id} {...shared} />;
        }
        if (element.kind === "note") {
          return (
            <CanvasNoteElement
              key={element.id}
              {...shared}
              formatThreadDate={formatThreadDate}
            />
          );
        }
        if (
          element.kind === "statblock" &&
          element.statblock?.brewType === "colossus"
        ) {
          return <CanvasColossusElement key={element.id} {...shared} />;
        }
        if (element.kind === "statblock" && element.statblock) {
          return (
            <CanvasStandardStatblockElement key={element.id} {...shared} />
          );
        }
        return <CanvasTokenElement key={element.id} {...shared} />;
      })}
    </>
  );
}

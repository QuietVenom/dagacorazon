import type { KeyboardEvent, PointerEvent } from "react";
import type {
  CanvasElement,
  TrackerState,
} from "@/lib/types";

export interface CanvasElementCopy {
  remove: string;
  resizeImage: string;
  counter: string;
  counterName: string;
  note: string;
  noteName: string;
  addThread: string;
  emptyThreads: string;
  threadPlaceholder: string;
}

export interface CanvasElementCommands {
  selectAndDrag: (
    event: PointerEvent<Element>,
    element: CanvasElement,
  ) => void;
  beginImageResize: (
    event: PointerEvent<HTMLButtonElement>,
    element: CanvasElement,
  ) => void;
  resizeImageByKeyboard: (
    event: KeyboardEvent<HTMLButtonElement>,
    element: CanvasElement,
  ) => void;
  remove: (id: string) => void;
  patch: (id: string, patch: Partial<CanvasElement>) => void;
  adjustCount: (id: string, delta: number) => void;
  addThread: (id: string) => void;
  updateThread: (id: string, threadId: string, text: string) => void;
  removeThread: (id: string, threadId: string) => void;
  updateTracker: (id: string, next: TrackerState) => void;
  toggleCollapse: (id: string) => void;
}

export type CanvasElementRendererProps = {
  element: CanvasElement;
  selected: boolean;
  position: { x: number; y: number };
  copy: CanvasElementCopy;
  commands: CanvasElementCommands;
};

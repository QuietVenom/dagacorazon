"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  type SetStateAction,
} from "react";
import {
  DEFAULT_IMAGE_WIDTH,
  canvasStageCenter,
  pinchZoom,
  resizeImageAroundCenter,
  resizeImageByKeyboard,
  resolvedImageWidth,
  screenToSnappedWorld,
  snapCoordinate,
  wheelZoom,
  type CanvasView,
} from "@/lib/canvas-geometry";
import type {
  CanvasPoint,
  CanvasRangeMeasurement,
} from "@/lib/canvas-range";
import type { CanvasElement } from "@/lib/types";

export type View = CanvasView;
export type ResizePreview = { id: string; width: number };
export type DragOffset = {
  id: string;
  dx: number;
  dy: number;
};
export type DragState =
  | { mode: "pan"; startX: number; startY: number; view: View }
  | { mode: "token"; id: string; startX: number; startY: number }
  | { mode: "ruler"; start: CanvasPoint }
  | {
      mode: "resize-image";
      id: string;
      startX: number;
      startWidth: number;
    }
  | null;

interface PinchState {
  startDistance: number;
  startScale: number;
  startView: View;
  startMidpoint: CanvasPoint;
}

type ElementSetter = Dispatch<SetStateAction<CanvasElement[]>>;

export function useCanvasInteractions({
  stageRef,
  view,
  setView,
  rulerActive,
  snapToGrid,
  setSelection,
  setRangeMeasurement,
  setElements,
}: {
  stageRef: RefObject<HTMLDivElement | null>;
  view: View;
  setView: Dispatch<SetStateAction<View>>;
  rulerActive: boolean;
  snapToGrid: boolean;
  setSelection: Dispatch<SetStateAction<string | null>>;
  setRangeMeasurement: Dispatch<
    SetStateAction<CanvasRangeMeasurement | null>
  >;
  setElements: ElementSetter;
}) {
  const [dragOffset, setDragOffset] = useState<DragOffset | null>(null);
  const [resizePreview, setResizePreview] =
    useState<ResizePreview | null>(null);
  const dragRef = useRef<DragState>(null);
  const pointersRef = useRef<Map<number, CanvasPoint>>(new Map());
  const pinchRef = useRef<PinchState | null>(null);

  const resetCanvasInteraction = useCallback(() => {
    setDragOffset(null);
    setResizePreview(null);
    setRangeMeasurement(null);
    pointersRef.current.clear();
    pinchRef.current = null;
    dragRef.current = null;
  }, [setRangeMeasurement]);

  const stageCenter = useCallback(() => {
    const rect = stageRef.current?.getBoundingClientRect();
    return canvasStageCenter(
      {
        width: rect?.width ?? 800,
        height: rect?.height ?? 600,
      },
      view,
    );
  }, [stageRef, view]);

  const pointerToCanvasPoint = useCallback(
    (clientX: number, clientY: number): CanvasPoint => {
      const rect = stageRef.current?.getBoundingClientRect();
      return screenToSnappedWorld(
        clientX,
        clientY,
        { left: rect?.left ?? 0, top: rect?.top ?? 0 },
        view,
      );
    },
    [stageRef, view],
  );

  const startRangeMeasurement = (
    event: ReactPointerEvent<Element>,
  ) => {
    const start = pointerToCanvasPoint(
      event.clientX,
      event.clientY,
    );
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = { mode: "ruler", start };
    setRangeMeasurement({ start, end: start });
    setSelection(null);
  };

  const beginPinchIfNeeded = () => {
    if (
      rulerActive ||
      pinchRef.current ||
      pointersRef.current.size !== 2
    ) {
      return;
    }
    const [first, second] = [...pointersRef.current.values()];
    pinchRef.current = {
      startDistance:
        Math.hypot(second.x - first.x, second.y - first.y) || 1,
      startScale: view.scale,
      startView: view,
      startMidpoint: {
        x: (first.x + second.x) / 2,
        y: (first.y + second.y) / 2,
      },
    };
    dragRef.current = null;
    setDragOffset(null);
    setResizePreview(null);
  };

  const onPointerDownStage = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (pointersRef.current.size >= 2) {
      beginPinchIfNeeded();
      return;
    }
    if (rulerActive) {
      startRangeMeasurement(event);
      return;
    }
    (event.target as Element).setPointerCapture?.(event.pointerId);
    dragRef.current = {
      mode: "pan",
      startX: event.clientX,
      startY: event.clientY,
      view,
    };
    setSelection(null);
  };

  const onPointerDownElement = (
    event: ReactPointerEvent<Element>,
    element: CanvasElement,
  ) => {
    event.stopPropagation();
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (pointersRef.current.size >= 2) {
      beginPinchIfNeeded();
      return;
    }
    if (rulerActive) {
      startRangeMeasurement(event);
      return;
    }
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = {
      mode: "token",
      id: element.id,
      startX: event.clientX,
      startY: event.clientY,
    };
    setSelection(element.id);
  };

  const onPointerDownImageResize = (
    event: ReactPointerEvent<HTMLButtonElement>,
    element: CanvasElement,
  ) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const startWidth = element.imageWidth ?? DEFAULT_IMAGE_WIDTH;
    dragRef.current = {
      mode: "resize-image",
      id: element.id,
      startX: event.clientX,
      startWidth,
    };
    setResizePreview({ id: element.id, width: startWidth });
    setSelection(element.id);
  };

  const onKeyDownImageResize = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    element: CanvasElement,
  ) => {
    if (
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowRight"
    ) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    const resized = resizeImageByKeyboard(
      element.x,
      element.imageWidth,
      event.key === "ArrowRight" ? 1 : -1,
      event.shiftKey,
    );
    setElements((elements) =>
      elements.map((item) =>
        item.id === element.id
          ? { ...item, imageWidth: resized.width, x: resized.x }
          : item,
      ),
    );
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointersRef.current.has(event.pointerId)) {
      pointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
    }
    const pinch = pinchRef.current;
    if (pinch && pointersRef.current.size >= 2) {
      const [first, second] = [...pointersRef.current.values()];
      const rect = stageRef.current?.getBoundingClientRect();
      setView(
        pinchZoom(
          pinch,
          Math.hypot(second.x - first.x, second.y - first.y),
          {
            x: (first.x + second.x) / 2,
            y: (first.y + second.y) / 2,
          },
          { left: rect?.left ?? 0, top: rect?.top ?? 0 },
        ),
      );
      return;
    }

    const active = dragRef.current;
    if (!active) return;
    if (active.mode === "pan") {
      setView({
        ...active.view,
        x: active.view.x + event.clientX - active.startX,
        y: active.view.y + event.clientY - active.startY,
      });
    } else if (active.mode === "token") {
      setDragOffset({
        id: active.id,
        dx: (event.clientX - active.startX) / view.scale,
        dy: (event.clientY - active.startY) / view.scale,
      });
    } else if (active.mode === "ruler") {
      setRangeMeasurement({
        start: active.start,
        end: pointerToCanvasPoint(event.clientX, event.clientY),
      });
    } else {
      setResizePreview({
        id: active.id,
        width: resolvedImageWidth(
          active.startWidth,
          active.startWidth +
            (event.clientX - active.startX) / view.scale,
        ),
      });
    }
  };

  const onPointerUp = (event?: ReactPointerEvent<HTMLDivElement>) => {
    if (event) pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;
    const active = dragRef.current;
    if (
      active?.mode === "token" &&
      dragOffset?.id === active.id
    ) {
      const { id, dx, dy } = dragOffset;
      setElements((elements) =>
        elements.map((element) =>
          element.id === id
            ? {
                ...element,
                x: snapCoordinate(element.x + dx, snapToGrid),
                y: snapCoordinate(element.y + dy, snapToGrid),
              }
            : element,
        ),
      );
    } else if (
      active?.mode === "resize-image" &&
      resizePreview?.id === active.id
    ) {
      setElements((elements) =>
        elements.map((element) => {
          if (element.id !== active.id) return element;
          const resized = resizeImageAroundCenter(
            element.x,
            active.startWidth,
            resizePreview.width,
          );
          return {
            ...element,
            x: resized.x,
            imageWidth: resized.width,
          };
        }),
      );
    }
    setDragOffset(null);
    setResizePreview(null);
    dragRef.current = null;
  };

  const onPointerCancel = (
    event?: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (event) pointersRef.current.delete(event.pointerId);
    setDragOffset(null);
    setResizePreview(null);
    setRangeMeasurement(null);
    pinchRef.current = null;
    dragRef.current = null;
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const handler = (event: WheelEvent) => {
      event.preventDefault();
      const rect = stage.getBoundingClientRect();
      setView((previous) =>
        wheelZoom(
          previous,
          event.clientX - rect.left,
          event.clientY - rect.top,
          event.deltaY,
          event.deltaMode,
          rect.height,
        ),
      );
    };
    stage.addEventListener("wheel", handler, { passive: false });
    return () => stage.removeEventListener("wheel", handler);
  }, [setView, stageRef]);

  return {
    dragOffset,
    resizePreview,
    pointerToCanvasPoint,
    resetCanvasInteraction,
    stageCenter,
    onKeyDownImageResize,
    onPointerCancel,
    onPointerDownElement,
    onPointerDownImageResize,
    onPointerDownStage,
    onPointerMove,
    onPointerUp,
  };
}

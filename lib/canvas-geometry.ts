import { CANVAS_GRID_SIZE, type CanvasPoint } from "@/lib/canvas-range";

export const DEFAULT_IMAGE_WIDTH = 560;
export const MIN_IMAGE_WIDTH = 120;
export const MAX_IMAGE_WIDTH = 4000;
export const MIN_CANVAS_SCALE = 0.3;
export const MAX_CANVAS_SCALE = 3;
export const WHEEL_ZOOM_SENSITIVITY = 0.0006;

export interface CanvasView {
  x: number;
  y: number;
  scale: number;
}

export interface CanvasRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function clampCanvasScale(scale: number): number {
  return Math.min(MAX_CANVAS_SCALE, Math.max(MIN_CANVAS_SCALE, scale));
}

export function clampImageWidth(width: number): number {
  return Math.min(MAX_IMAGE_WIDTH, Math.max(MIN_IMAGE_WIDTH, width));
}

export function snapCoordinate(
  coordinate: number,
  enabled = true,
): number {
  return enabled
    ? Math.round(coordinate / CANVAS_GRID_SIZE) * CANVAS_GRID_SIZE
    : coordinate;
}

export function snapPoint(
  point: CanvasPoint,
  enabled = true,
): CanvasPoint {
  return {
    x: snapCoordinate(point.x, enabled),
    y: snapCoordinate(point.y, enabled),
  };
}

export function screenToWorld(
  clientX: number,
  clientY: number,
  rect: Pick<CanvasRect, "left" | "top">,
  view: CanvasView,
): CanvasPoint {
  return {
    x: (clientX - rect.left - view.x) / view.scale,
    y: (clientY - rect.top - view.y) / view.scale,
  };
}

export function screenToSnappedWorld(
  clientX: number,
  clientY: number,
  rect: Pick<CanvasRect, "left" | "top">,
  view: CanvasView,
): CanvasPoint {
  return snapPoint(screenToWorld(clientX, clientY, rect, view));
}

export function canvasStageCenter(
  rect: Pick<CanvasRect, "width" | "height">,
  view: CanvasView,
): CanvasPoint {
  return {
    x: (rect.width / 2 - view.x) / view.scale,
    y: (rect.height / 2 - view.y) / view.scale,
  };
}

export function transientPosition(
  point: CanvasPoint,
  offset?: { dx: number; dy: number } | null,
): CanvasPoint {
  return {
    x: point.x + (offset?.dx ?? 0),
    y: point.y + (offset?.dy ?? 0),
  };
}

export function resolvedImageWidth(
  storedWidth: number | undefined,
  previewWidth?: number,
): number {
  return clampImageWidth(
    previewWidth ?? storedWidth ?? DEFAULT_IMAGE_WIDTH,
  );
}

export function imageLeftFromCenter(
  centerX: number,
  storedWidth: number | undefined,
  previewWidth?: number,
): number {
  const canonicalWidth = storedWidth ?? DEFAULT_IMAGE_WIDTH;
  const width = resolvedImageWidth(storedWidth, previewWidth);
  const previewCenterOffset =
    previewWidth === undefined ? 0 : (width - canonicalWidth) / 2;
  return centerX + previewCenterOffset - width / 2;
}

export function resizeImageAroundCenter(
  centerX: number,
  currentWidth: number | undefined,
  requestedWidth: number,
): { x: number; width: number } {
  const previous = currentWidth ?? DEFAULT_IMAGE_WIDTH;
  const width = clampImageWidth(requestedWidth);
  return {
    width,
    x: centerX + (width - previous) / 2,
  };
}

export function resizeImageByKeyboard(
  centerX: number,
  currentWidth: number | undefined,
  direction: -1 | 1,
  accelerated = false,
): { x: number; width: number } {
  const previous = currentWidth ?? DEFAULT_IMAGE_WIDTH;
  return resizeImageAroundCenter(
    centerX,
    previous,
    previous + direction * (accelerated ? 100 : 20),
  );
}

export function anchoredZoom(
  view: CanvasView,
  anchorX: number,
  anchorY: number,
  requestedScale: number,
): CanvasView {
  const scale = clampCanvasScale(requestedScale);
  const worldX = (anchorX - view.x) / view.scale;
  const worldY = (anchorY - view.y) / view.scale;
  return {
    scale,
    x: anchorX - worldX * scale,
    y: anchorY - worldY * scale,
  };
}

export function wheelZoom(
  view: CanvasView,
  anchorX: number,
  anchorY: number,
  deltaY: number,
  deltaMode: number,
  pageHeight: number,
): CanvasView {
  const multiplier = deltaMode === 1 ? 16 : deltaMode === 2 ? pageHeight : 1;
  const normalizedDelta = Math.max(
    -100,
    Math.min(100, deltaY * multiplier),
  );
  return anchoredZoom(
    view,
    anchorX,
    anchorY,
    view.scale * Math.exp(-normalizedDelta * WHEEL_ZOOM_SENSITIVITY),
  );
}

export interface PinchStart {
  startDistance: number;
  startScale: number;
  startView: CanvasView;
  startMidpoint: CanvasPoint;
}

export function pinchZoom(
  pinch: PinchStart,
  currentDistance: number,
  currentMidpoint: CanvasPoint,
  rect: Pick<CanvasRect, "left" | "top">,
): CanvasView {
  const safeStartDistance = pinch.startDistance || 1;
  const scale = clampCanvasScale(
    pinch.startScale * (currentDistance / safeStartDistance),
  );
  const worldX =
    (pinch.startMidpoint.x - rect.left - pinch.startView.x) /
    pinch.startScale;
  const worldY =
    (pinch.startMidpoint.y - rect.top - pinch.startView.y) /
    pinch.startScale;
  return {
    scale,
    x: currentMidpoint.x - rect.left - worldX * scale,
    y: currentMidpoint.y - rect.top - worldY * scale,
  };
}

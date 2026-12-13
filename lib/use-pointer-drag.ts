"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { scrollsVertically } from "@/lib/use-contained-scroll";

const DROP_ZONE = "data-drop-zone";
/** A finger must rest this long before it lifts an item; sooner, it scrolls. */
const HOLD_MS = 250;
/** A mouse lifts an item once it has moved this far with the button down. */
const MOUSE_START_PX = 6;
/** A finger that moves this far before the hold ends is scrolling. */
const TOUCH_SLOP_PX = 10;
const EDGE_PX = 56;
const MAX_SCROLL_SPEED = 16;

/** Marks an element as a place a dragged item can be dropped. */
export const dropZoneProps = (zone: string) => ({ [DROP_ZONE]: zone });

/**
 * How fast a list scrolls (px a frame, negative is up) while an item is held
 * at `y` near the list's `top` or `bottom` edge; 0 away from both.
 */
export function edgeScrollSpeed(y: number, top: number, bottom: number): number {
  if (bottom - top < EDGE_PX * 2) return 0;
  if (y < top + EDGE_PX) {
    return -Math.ceil(MAX_SCROLL_SPEED * Math.min(1, (top + EDGE_PX - y) / EDGE_PX));
  }
  if (y > bottom - EDGE_PX) {
    return Math.ceil(MAX_SCROLL_SPEED * Math.min(1, (y - (bottom - EDGE_PX)) / EDGE_PX));
  }
  return 0;
}

function dropZoneAt(x: number, y: number): string | null {
  return (
    document.elementFromPoint(x, y)?.closest(`[${DROP_ZONE}]`)?.getAttribute(DROP_ZONE) ?? null
  );
}

function scrollParent(element: HTMLElement): HTMLElement | null {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (scrollsVertically(node)) return node;
  }
  return null;
}

/**
 * Drag and drop drawn by the app, the one way to drag an item between places:
 * pointer events move a copy of the item under the finger or the mouse, and a
 * drop reports the zone under it (an element carrying `dropZoneProps`).
 *
 * The browser's own drag is not used: on a phone it lifts a snapshot of the
 * element onto a white backing, which shows as white corners and edges.
 *
 * A mouse lifts the item by moving; a finger by resting on it, so a swipe
 * still scrolls the list. A list scrolls by itself while an item is held near
 * its edge. Escape cancels. A tap or a click is left alone.
 */
export function usePointerDrag(onDrop: (zone: string, itemId: string) => void) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const dropRef = useRef(onDrop);
  useEffect(() => {
    dropRef.current = onDrop;
  });
  const endRef = useRef<(() => void) | null>(null);
  useEffect(() => () => endRef.current?.(), []);

  /** Call from the item's `onPointerDown`. */
  const start = useCallback((itemId: string, event: ReactPointerEvent<HTMLElement>) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    endRef.current?.();
    const source = event.currentTarget;
    const pointerId = event.pointerId;
    const byMouse = event.pointerType === "mouse";
    const origin = { x: event.clientX, y: event.clientY };
    let point = origin;
    let ghost: HTMLElement | null = null;
    let grab = { x: 0, y: 0 };
    let zone: string | null = null;
    let frame = 0;
    let scroller: HTMLElement | null = null;

    const place = () => {
      if (!ghost) return;
      ghost.style.transform = `translate3d(${point.x - grab.x}px, ${point.y - grab.y}px, 0)`;
      const next = dropZoneAt(point.x, point.y);
      if (next !== zone) {
        zone = next;
        setOver(next);
      }
    };
    const tick = () => {
      if (scroller) {
        const box = scroller.getBoundingClientRect();
        const speed = edgeScrollSpeed(point.y, box.top, box.bottom);
        if (speed !== 0) {
          scroller.scrollTop += speed;
          place();
        }
      }
      frame = requestAnimationFrame(tick);
    };
    const lift = () => {
      if (ghost || !source.isConnected) return;
      const box = source.getBoundingClientRect();
      grab = { x: origin.x - box.left, y: origin.y - box.top };
      ghost = source.cloneNode(true) as HTMLElement;
      ghost.setAttribute("aria-hidden", "true");
      ghost.removeAttribute("tabindex");
      Object.assign(ghost.style, {
        position: "fixed",
        left: "0",
        top: "0",
        width: `${box.width}px`,
        height: `${box.height}px`,
        margin: "0",
        zIndex: "1000",
        pointerEvents: "none",
        opacity: "0.96",
        boxShadow: "0 14px 32px rgb(0 0 0 / 0.6)",
        cursor: "grabbing",
      });
      document.body.append(ghost);
      scroller = scrollParent(source);
      setDragging(itemId);
      place();
      frame = requestAnimationFrame(tick);
    };
    const hold = byMouse ? 0 : window.setTimeout(lift, HOLD_MS);

    const onMove = (moved: PointerEvent) => {
      if (moved.pointerId !== pointerId) return;
      point = { x: moved.clientX, y: moved.clientY };
      if (ghost) {
        place();
        return;
      }
      const distance = Math.hypot(point.x - origin.x, point.y - origin.y);
      if (byMouse) {
        if (distance > MOUSE_START_PX) lift();
      } else if (distance > TOUCH_SLOP_PX) {
        // A finger that moves before the hold ends is scrolling the list.
        end();
      }
    };
    const onUp = (released: PointerEvent) => {
      if (released.pointerId !== pointerId) return;
      const lifted = ghost !== null;
      if (lifted) {
        point = { x: released.clientX, y: released.clientY };
        place();
      }
      const target = zone;
      end();
      if (!lifted) return;
      // The release of a drag is not a click on whatever is under it.
      const swallow = (click: MouseEvent) => {
        click.stopPropagation();
        click.preventDefault();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 80);
      if (target !== null) dropRef.current(target, itemId);
    };
    const onCancel = (cancelled: PointerEvent) => {
      if (cancelled.pointerId === pointerId) end();
    };
    const onKey = (key: KeyboardEvent) => {
      if (key.key !== "Escape" || !ghost) return;
      // The drag ends; the window it sits in stays open.
      key.stopImmediatePropagation();
      key.preventDefault();
      end();
    };
    // While an item is held the finger moves the item, not the page.
    const onTouchMove = (touch: TouchEvent) => {
      if (ghost && touch.cancelable) touch.preventDefault();
    };
    const onContextMenu = (menu: Event) => menu.preventDefault();

    function end() {
      window.clearTimeout(hold);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey, true);
      source.removeEventListener("touchmove", onTouchMove);
      source.removeEventListener("contextmenu", onContextMenu);
      ghost?.remove();
      ghost = null;
      endRef.current = null;
      setDragging(null);
      setOver(null);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey, true);
    source.addEventListener("touchmove", onTouchMove, { passive: false });
    if (!byMouse) source.addEventListener("contextmenu", onContextMenu);
    endRef.current = end;
  }, []);

  return { dragging, over, start };
}

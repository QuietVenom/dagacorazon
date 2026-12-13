"use client";

import { useEffect, type RefObject } from "react";

const SCROLLS = /^(auto|scroll)$/;

/** Whether an element is a list that scrolls up and down and has more to show. */
export function scrollsVertically(node: Element): boolean {
  return (
    SCROLLS.test(getComputedStyle(node).overflowY) &&
    node.scrollHeight > node.clientHeight
  );
}

/**
 * Whether a drag or a wheel that starts on `target` has something to scroll
 * inside `root`, in its direction: `dx` and `dy` are how far the content would
 * move (positive is right and down). Looks at every scrolling ancestor of the
 * target up to the root, so a list inside a module hands over to the module.
 */
export function canScrollWithin(
  root: Element,
  target: EventTarget | null,
  dx: number,
  dy: number,
): boolean {
  const vertical = Math.abs(dy) >= Math.abs(dx);
  for (
    let node = target instanceof Element ? target : null;
    node;
    node = node === root ? null : node.parentElement
  ) {
    if (vertical) {
      if (!scrollsVertically(node)) continue;
      if (dy < 0 && node.scrollTop > 0) return true;
      if (dy > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true;
    } else {
      if (
        !SCROLLS.test(getComputedStyle(node).overflowX) ||
        node.scrollWidth <= node.clientWidth
      ) {
        continue;
      }
      if (dx < 0 && node.scrollLeft > 0) return true;
      if (dx > 0 && node.scrollLeft + node.clientWidth < node.scrollWidth - 1) return true;
    }
  }
  return false;
}

/** A control the finger drags by itself; its gesture is never the page's. */
const dragsItself = (target: EventTarget | null) =>
  target instanceof HTMLInputElement && target.type === "range";

/**
 * Keeps a floating window's gestures to itself: a drag or a wheel inside
 * `ref` scrolls what can scroll there and otherwise does nothing, so the page
 * behind never moves. It covers what CSS alone leaves out: content too short
 * to scroll, the title bar, the dimmed area, and the end of a list.
 *
 * The page is not locked with `overflow: hidden`, which left a screen blank
 * on a phone; a pinch is left alone, so the page can still be zoomed.
 */
export function useContainedScroll(
  ref: RefObject<HTMLElement | null>,
  active = true,
): void {
  useEffect(() => {
    const root = ref.current;
    if (!active || !root) return;
    let start: { x: number; y: number } | null = null;

    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      start = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!start || event.touches.length !== 1 || !event.cancelable) return;
      if (dragsItself(event.target)) return;
      const touch = event.touches[0];
      // The content moves against the finger.
      const dx = start.x - touch.clientX;
      const dy = start.y - touch.clientY;
      if (dx === 0 && dy === 0) return;
      if (!canScrollWithin(root, event.target, dx, dy)) event.preventDefault();
    };
    const onWheel = (event: WheelEvent) => {
      // Ctrl and a wheel is the browser's zoom.
      if (event.ctrlKey || !event.cancelable) return;
      const dx = event.shiftKey && event.deltaX === 0 ? event.deltaY : event.deltaX;
      const dy = event.shiftKey && event.deltaX === 0 ? 0 : event.deltaY;
      if (!canScrollWithin(root, event.target, dx, dy)) event.preventDefault();
    };

    root.addEventListener("touchstart", onTouchStart, { passive: true });
    root.addEventListener("touchmove", onTouchMove, { passive: false });
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      root.removeEventListener("touchstart", onTouchStart);
      root.removeEventListener("touchmove", onTouchMove);
      root.removeEventListener("wheel", onWheel);
    };
  }, [ref, active]);
}

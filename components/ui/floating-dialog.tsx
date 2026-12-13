"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  FrameCorners,
  goldFrameClass,
} from "@/components/ui/primitives";
import { useContainedScroll } from "@/lib/use-contained-scroll";

/**
 * Open dialogs, oldest first. A dialog opened from inside another one (a card
 * action inside the card inspector) is the only one that answers the keyboard.
 */
const openDialogs: object[] = [];

/**
 * Floating dialog shell shared by the Builder and the Character Sheet: dimmed
 * overlay, a gold-framed panel (bottom sheet on phones, centered on wider
 * screens), focus moved inside on open, Tab kept within
 * the panel, and Escape or an overlay click reported through `onClose`. The
 * caller owns the content and returns focus to its trigger when closing.
 *
 * Rendered in `document.body`: an ancestor with a transform, animation, or its
 * own stacking order would otherwise trap the overlay under sticky page chrome.
 */
export function FloatingDialog({
  role = "dialog",
  labelledBy,
  describedBy,
  onClose,
  initialFocusRef,
  size = "md",
  fixedHeight = false,
  children,
}: {
  /** Panel width on wider screens. */
  size?: "md" | "xl";
  /**
   * Always the full height the dialog may take, whatever it holds, so a list
   * that grows, shrinks, or changes page does not resize the window.
   */
  fixedHeight?: boolean;
  role?: "dialog" | "alertdialog";
  labelledBy: string;
  describedBy?: string;
  onClose: () => void;
  /** Element focused on open; the panel itself when omitted. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  // A drag or a wheel anywhere on the dialog stays in it: the page behind
  // never scrolls under an open dialog.
  useContainedScroll(overlayRef);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    (initialFocusRef?.current ?? panelRef.current)?.focus();
    const token = {};
    openDialogs.push(token);
    const onKey = (event: KeyboardEvent) => {
      if (openDialogs[openDialogs.length - 1] !== token) return;
      // Keys typed in the dice panel, which can sit above a dialog, are its own.
      if (
        event.target instanceof Element &&
        event.target.closest("[data-dice-roller]")
      ) {
        return;
      }
      if (event.key === "Escape") {
        closeRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const index = openDialogs.indexOf(token);
      if (index >= 0) openDialogs.splice(index, 1);
    };
  }, [initialFocusRef]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[70] grid place-items-end p-0 sm:place-items-center sm:p-4"
      role={role}
      aria-modal="true"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onClick={onClose}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-black/60" />
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`pb-safe ${goldFrameClass} flex ${fixedHeight ? "h-[85dvh]" : "max-h-[85dvh]"} w-full ${size === "xl" ? "max-w-6xl" : "max-w-2xl"} flex-col rounded-b-none p-1.5 outline-none sm:rounded-[4px]`}
        style={{
          // The frame's inner gold line plus the drop shadow under the panel.
          boxShadow:
            "inset 0 0 0 4px var(--color-ink), inset 0 0 0 5px rgb(212 168 67 / 0.3), 0 25px 50px -12px rgb(0 0 0 / 0.7)",
        }}
        onClick={(event) => event.stopPropagation()}
      >
        {/* A bottom sheet has no lower corners to mark. */}
        <FrameCorners className="hidden sm:block" />
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}

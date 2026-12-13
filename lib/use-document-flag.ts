"use client";

import { useEffect } from "react";

/**
 * Marks the document while a screen is mounted (`data-<flag>` on `<html>`), so
 * the page chrome around it can step aside in CSS: the site footer hides for
 * a screen that fills the viewport, and the page stops scrolling under one
 * that handles its own gestures.
 */
export function useDocumentFlag(flag: string, on = true): void {
  useEffect(() => {
    if (!on) return;
    document.documentElement.dataset[flag] = "true";
    return () => {
      delete document.documentElement.dataset[flag];
    };
  }, [flag, on]);
}

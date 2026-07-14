"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Element the Character Sheet provides for the Vault tab's carousel. */
export const SHEET_VAULT_SLOT_ID = "sheet-vault-slot";

/**
 * The slot is created by the Sheet in the same commit as the panel, and is
 * replaced when the Sheet changes between its desktop and phone layouts, so
 * the lookup is repeated whenever the document's tree changes.
 */
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.body, { childList: true, subtree: true });
  return () => observer.disconnect();
};

/**
 * Renders its children into the element with `slotId` when the Character
 * Sheet provides one (a tab or the vitals bar), and inline otherwise, so the
 * panel still works on its own.
 */
export function SlotPortal({
  slotId,
  children,
}: {
  slotId: string;
  children: ReactNode;
}) {
  const slot = useSyncExternalStore(
    subscribe,
    () => document.getElementById(slotId),
    () => null,
  );
  return slot ? createPortal(children, slot) : <>{children}</>;
}

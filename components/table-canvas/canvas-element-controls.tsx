import type { ReactNode } from "react";
import { TrashIcon } from "@/components/icons";

export function RemoveElementButton({
  label,
  onRemove,
  size,
}: {
  label: string;
  onRemove: () => void;
  size?: number;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={onRemove}
      className="flex min-h-8 min-w-8 items-center justify-center rounded text-haze hover:text-blood-bright focus-visible:outline-2 focus-visible:outline-blood-bright"
    >
      <TrashIcon size={size} />
    </button>
  );
}

export function CounterButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={onClick}
      className="flex min-h-10 min-w-10 items-center justify-center rounded-md border border-edge text-lg text-mist transition-colors hover:border-gold-dim hover:text-bone focus-visible:outline-2 focus-visible:outline-gold"
    >
      {children}
    </button>
  );
}

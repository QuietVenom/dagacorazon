import type { ReactNode } from "react";

/** Player prose is inert text: preserved line breaks, wrapped, never parsed. */
export const proseClass = "whitespace-pre-wrap wrap-break-word";

/** A label and its value on one line, with a hairline under it. */
export function FactRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-baseline gap-2.5 border-b border-edge-soft py-1.5">
      <dt className="w-24 flex-none font-display text-[10px] font-bold uppercase tracking-[0.12em] text-mist">
        {label}
      </dt>
      <dd className={`min-w-0 text-[15px] leading-[1.3] text-bone ${proseClass}`}>
        {children}
      </dd>
    </div>
  );
}

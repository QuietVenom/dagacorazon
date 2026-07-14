import type { ReactNode } from "react";

export function CollapsibleSection({
  sectionKey,
  title,
  children,
  className = "",
  contentClassName = "mt-4",
}: {
  sectionKey: string;
  title: string;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  return (
    <details
      open
      className={`group/section min-w-0 ${className}`}
      data-sheet-section={sectionKey}
    >
      <summary
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          const details = event.currentTarget.parentElement;
          if (details instanceof HTMLDetailsElement) {
            details.open = !details.open;
          }
        }}
        className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-md px-1 transition-colors hover:bg-gold/5 focus-visible:outline focus-visible:outline-gold [&::-webkit-details-marker]:hidden"
      >
        <span
          className="h-px flex-1 bg-linear-to-r from-transparent via-gold-dim to-gold"
          aria-hidden="true"
        />
        <h2 className="font-display text-[11px] font-bold uppercase tracking-[0.2em] text-gold-bright sm:text-xs">
          {title}
        </h2>
        <span
          className="h-px flex-1 bg-linear-to-l from-transparent via-gold-dim to-gold"
          aria-hidden="true"
        />
        <svg
          className="h-4 w-4 shrink-0 text-gold transition-transform group-open/section:rotate-180"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 6L8 10L12 6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </summary>
      <div className={contentClassName}>{children}</div>
    </details>
  );
}

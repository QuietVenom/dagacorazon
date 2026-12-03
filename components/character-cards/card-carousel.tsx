"use client";

import { Children, useEffect, useRef, type ReactNode } from "react";
import { copy } from "@/components/character-cards/copy";
import { t, type Language } from "@/lib/i18n-core";

const arrowClass =
  "grid size-11 flex-none place-items-center rounded-full border border-gold-dim bg-transparent text-gold transition-colors hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright";

function Chevron({ direction }: { direction: "previous" | "next" }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={direction === "previous" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
    </svg>
  );
}

/**
 * A carousel of `SheetCard`s (prototype SPEC section 9.2): a control row with
 * the caller's selectors on the left and the previous and next buttons on the
 * right, then a horizontal track with snap positions. Native scrolling; the
 * buttons move one card, and the focused track scrolls with the arrow keys.
 */
export function CardCarousel({
  language,
  label,
  resetKey,
  leading,
  trailing,
  aside,
  emptyMessage,
  children,
}: {
  language: Language;
  /** Accessible name of the track, by view. */
  label: string;
  /** The track returns to its start when this changes (tab, sub-category, filter). */
  resetKey: string;
  /** Sub-category or filter selectors, at the left of the control row. */
  leading?: ReactNode;
  /** A control placed before the previous and next buttons. */
  trailing?: ReactNode;
  /** A module beside the track (gold on the Inventory tab). */
  aside?: ReactNode;
  /** Shown in the track when it holds no card. */
  emptyMessage?: string;
  /** The cards. */
  children?: ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (trackRef.current) trackRef.current.scrollLeft = 0;
  }, [resetKey]);

  const move = (direction: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>("article");
    if (!track || !card) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    // Smoothness comes from CSS, so reduced motion is respected.
    track.scrollBy?.({ left: direction * (card.offsetWidth + gap) });
  };

  const empty = Children.toArray(children).length === 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5 max-[900px]:flex-none">
      <div className="flex flex-none flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex flex-wrap items-center gap-x-[18px] gap-y-2">
          {leading}
        </div>
        <div className="flex items-center gap-2">
          {trailing}
          <button
            type="button"
            aria-label={t(copy.carouselPrevious, language)}
            className={arrowClass}
            onClick={() => move(-1)}
          >
            <Chevron direction="previous" />
          </button>
          <button
            type="button"
            aria-label={t(copy.carouselNext, language)}
            className={arrowClass}
            onClick={() => move(1)}
          >
            <Chevron direction="next" />
          </button>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 gap-3 max-[900px]:flex-none">
        <div
          ref={trackRef}
          role="group"
          aria-label={label}
          tabIndex={0}
          data-carousel-track
          className="flex h-[460px] min-h-0 min-w-0 flex-1 snap-x snap-mandatory gap-3.5 max-[900px]:items-start sheet-fixed:h-auto overflow-x-auto overflow-y-hidden scroll-smooth px-0.5 pb-2 pt-0.5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright motion-reduce:scroll-auto"
        >
          {empty && emptyMessage ? (
            <p className="m-auto text-base text-mist">{emptyMessage}</p>
          ) : (
            children
          )}
        </div>
        {aside}
      </div>
    </div>
  );
}

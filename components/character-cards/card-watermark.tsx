import type { ReactNode } from "react";

/**
 * Card watermarks: simple original outline drawings on a 24 by 24 canvas.
 * They are not the official Daggerheart domain symbols.
 */
export type CardWatermarkKind =
  | "arcana"
  | "blade"
  | "bone"
  | "codex"
  | "grace"
  | "midnight"
  | "sage"
  | "splendor"
  | "valor"
  /** Features and inventory items: two nested diamonds. */
  | "feature";

const DRAWINGS: Record<CardWatermarkKind, ReactNode> = {
  // A four-pointed star with a spark.
  arcana: (
    <>
      <path d="M12 2c.8 5.2 4.8 9.2 10 10-5.2.8-9.2 4.8-10 10-.8-5.2-4.8-9.2-10-10 5.2-.8 9.2-4.8 10-10Z" />
      <circle cx="12" cy="12" r="1.6" />
    </>
  ),
  // A sword, point up.
  blade: (
    <>
      <path d="M12 2l2.4 4v9.5H9.6V6L12 2Z" />
      <path d="M6.5 15.5h11" />
      <path d="M12 15.5V21" />
      <path d="M10.5 21.5h3" />
    </>
  ),
  // Two crossed bones.
  bone: (
    <>
      <path d="M6.6 6.6 17.4 17.4" />
      <path d="M17.4 6.6 6.6 17.4" />
      <circle cx="5.2" cy="5.2" r="1.9" />
      <circle cx="18.8" cy="5.2" r="1.9" />
      <circle cx="5.2" cy="18.8" r="1.9" />
      <circle cx="18.8" cy="18.8" r="1.9" />
    </>
  ),
  // An open book.
  codex: (
    <>
      <path d="M12 6c-2-1.3-5-2-9-2v14c4 0 7 .7 9 2 2-1.3 5-2 9-2V4c-4 0-7 .7-9 2Z" />
      <path d="M12 6v14" />
      <path d="M6 9h3M6 12.5h3M15 9h3M15 12.5h3" />
    </>
  ),
  // A flame within a flame.
  grace: (
    <>
      <path d="M12 2.5c3 4 6.5 6.6 6.5 11a6.5 6.5 0 0 1-13 0c0-4.4 3.5-7 6.5-11Z" />
      <path d="M12 11.5c1.3 1.5 2.4 2.6 2.4 4.1a2.4 2.4 0 0 1-4.8 0c0-1.5 1.1-2.6 2.4-4.1Z" />
    </>
  ),
  // A crescent moon and a star.
  midnight: (
    <>
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z" />
      <path d="M17 3v4M15 5h4" />
    </>
  ),
  // A leaf.
  sage: (
    <>
      <path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16Z" />
      <path d="M4 20 15 9" />
      <path d="M9 15V9.5M9 15h5.5" />
    </>
  ),
  // A sun with eight rays.
  splendor: (
    <>
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4M4.6 4.6l2.8 2.8M16.6 16.6l2.8 2.8M4.6 19.4l2.8-2.8M16.6 7.4l2.8-2.8" />
    </>
  ),
  // A shield with a cross.
  valor: (
    <>
      <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z" />
      <path d="M12 6v12" />
      <path d="M7.5 10.5h9" />
    </>
  ),
  feature: (
    <>
      <path d="M12 2 22 12 12 22 2 12Z" />
      <path d="M12 7l5 5-5 5-5-5Z" />
    </>
  ),
};

const DOMAIN_KINDS: readonly string[] = [
  "arcana",
  "blade",
  "bone",
  "codex",
  "grace",
  "midnight",
  "sage",
  "splendor",
  "valor",
];

/** The watermark of a Domain Card's domain; nested diamonds for anything else. */
export function watermarkForDomain(domain: string | undefined): CardWatermarkKind {
  const key = domain?.toLowerCase() ?? "";
  return DOMAIN_KINDS.includes(key) ? (key as CardWatermarkKind) : "feature";
}

/** Decorative drawing behind a card's content. */
export function CardWatermark({ kind }: { kind: CardWatermarkKind }) {
  return (
    <svg
      aria-hidden="true"
      data-watermark={kind}
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="0.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute left-1/2 top-1/2 w-[68%] -translate-x-1/2 -translate-y-1/2 stroke-bone opacity-[0.07]"
    >
      {DRAWINGS[kind]}
    </svg>
  );
}

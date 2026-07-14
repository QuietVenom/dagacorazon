"use client";

import { useEffect, useId, useRef, useState } from "react";
import { t, type Language } from "@/lib/i18n-core";
import type { PlayerCharacterSheet } from "@/lib/player-character";
import { copy, domainCopy } from "@/components/player-character-sheet/copy";
import { FactRow } from "@/components/ui/fact-row";

const pair = (className: string, subclass: string) =>
  [className, subclass].filter(Boolean).join(" · ");

const heritageParts = (character: PlayerCharacterSheet) =>
  [
    character.assumedAncestry
      ? `${character.ancestry} → ${character.assumedAncestry}`
      : character.ancestry,
    character.community,
  ].filter(Boolean);

/** Who the character is: heritage, Classes, pronouns, and Domains. */
export function IdentityFacts({
  language,
  character,
}: {
  language: Language;
  character: PlayerCharacterSheet;
}) {
  return (
    <dl className="flex flex-col">
      <FactRow label={t(copy.heritage, language)}>
        {heritageParts(character).join(" · ") || "—"}
      </FactRow>
      <FactRow label={t(copy.classAndSubclass, language)}>
        {pair(character.className, character.subclass) || "—"}
      </FactRow>
      {(character.multiclass ?? []).map((entry, index) => (
        <FactRow key={index} label={t(copy.multiclass, language)}>
          {pair(entry.className, entry.subclass) || "—"}
        </FactRow>
      ))}
      <FactRow label={t(copy.pronouns, language)}>
        {character.pronouns || "—"}
      </FactRow>
      <FactRow label={t(copy.domains, language)}>
        {character.domains.length
          ? character.domains
              .map((domain) => t(domainCopy[domain], language))
              .join(" · ")
          : "—"}
      </FactRow>
    </dl>
  );
}

/**
 * An "i" control that opens the character's identity in a bubble under the
 * header, in place of a summary line under the name. The nearest positioned ancestor
 * sets the bubble's width.
 */
export function IdentityInfo({
  language,
  character,
}: {
  language: Language;
  character: PlayerCharacterSheet;
}) {
  const [open, setOpen] = useState(false);
  const bubbleId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !bubbleRef.current?.contains(target) &&
        !buttonRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={t(copy.identityInfo, language)}
        aria-expanded={open}
        aria-controls={bubbleId}
        onClick={() => setOpen((value) => !value)}
        className="group/info grid size-8 flex-none place-items-center rounded-full pointer-coarse:size-11 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
      >
        <span
          aria-hidden="true"
          className={`grid size-[22px] place-items-center rounded-full border font-serif text-[13px] font-bold italic leading-none ${
            open
              ? "border-gold bg-gold/15 text-gold-bright"
              : "border-gold-dim text-gold group-hover/info:border-gold group-hover/info:text-gold-bright"
          }`}
        >
          i
        </span>
      </button>
      {open ? (
        <div
          ref={bubbleRef}
          id={bubbleId}
          role="group"
          aria-label={t(copy.identityInfo, language)}
          data-identity-bubble
          className="absolute inset-x-0 top-full z-30 mt-1.5 animate-fade-in rounded-xl border border-gold-dim bg-ink/95 px-3 pb-1.5 pt-1 shadow-[0_10px_30px_rgba(0,0,0,0.55)] backdrop-blur"
        >
          <IdentityFacts language={language} character={character} />
        </div>
      ) : null}
    </>
  );
}

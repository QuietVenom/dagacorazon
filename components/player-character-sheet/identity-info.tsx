"use client";

import { InfoButton } from "@/components/ui/info-button";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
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
 * sets the bubble's width. The identity rows are read-only; `action` is the
 * one control the bubble offers, at its foot.
 */
export function IdentityInfo({
  language,
  character,
  action,
}: {
  language: Language;
  character: PlayerCharacterSheet;
  action?: ReactNode;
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
      <InfoButton
        ref={buttonRef}
        label={t(copy.identityInfo, language)}
        active={open}
        aria-expanded={open}
        aria-controls={bubbleId}
        onClick={() => setOpen((value) => !value)}
      />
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
          {action}
        </div>
      ) : null}
    </>
  );
}

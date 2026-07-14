"use client";

import { useId, useState } from "react";
import { t, type Language } from "@/lib/i18n-core";
import { builderCopy } from "@/components/player-character-builder/copy";
import { fieldClass } from "@/components/player-character-builder/shell";

/**
 * Labelled player-writing control with visible save feedback. The draft lives
 * locally while typing and is committed verbatim when focus leaves the field;
 * nothing is parsed or validated beyond the declared length bound.
 */
export function WritingField({
  language,
  label,
  help,
  value,
  onCommit,
  multiline = true,
  maxLength,
  sizeClass = "min-h-32",
  required = false,
}: {
  language: Language;
  label: string;
  help?: string;
  /** Last saved text. */
  value: string;
  onCommit: (text: string) => void;
  multiline?: boolean;
  maxLength?: number;
  /** Tailwind min-height for multiline controls. */
  sizeClass?: string;
  /** Marks an empty field as a pending creation requirement, not optional. */
  required?: boolean;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? value;
  const dirty = draft !== null && draft !== value;

  const shared = {
    id,
    value: text,
    maxLength,
    "aria-describedby": `${id}-status${help ? ` ${id}-help` : ""}`,
    onChange: (
      event: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>,
    ) => setDraft(event.target.value),
    onBlur: () => {
      if (dirty) onCommit(draft);
      setDraft(null);
    },
  };

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block font-semibold text-bone">
        {label}
      </label>
      {multiline ? (
        <textarea
          {...shared}
          className={`${fieldClass} ${sizeClass} resize-y leading-relaxed`}
        />
      ) : (
        <input {...shared} className={fieldClass} />
      )}
      <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
        {help ? (
          <span id={`${id}-help`} className="text-mist">
            {help}
          </span>
        ) : (
          <span />
        )}
        <span
          id={`${id}-status`}
          aria-live="polite"
          className={dirty ? "text-gold" : "text-haze"}
        >
          {t(
            dirty
              ? builderCopy.fieldUnsaved
              : value
                ? builderCopy.fieldSaved
                : required
                  ? builderCopy.fieldPending
                  : builderCopy.fieldOptional,
            language,
          )}
        </span>
      </div>
    </div>
  );
}

import type { Route } from "next";
import Link from "next/link";
import { t, type Language } from "@/lib/i18n-core";
import type { PlayerCharacterSheet } from "@/lib/player-character";
import {
  copy,
  descriptionLabelCopy,
} from "@/components/player-character-sheet/copy";
import { IdentityFacts } from "@/components/player-character-sheet/identity-info";
import { FactRow, proseClass } from "@/components/ui/fact-row";
import { SectionTitle } from "@/components/ui/primitives";

type NarrativeResponse = NonNullable<
  PlayerCharacterSheet["narrative"]
>["responses"][number];

const columnClass =
  "flex min-w-0 flex-col rounded-[14px] border border-edge bg-card p-3.5 sheet-wide:min-h-0 sheet-wide:overflow-y-auto";

const capitalized = (text: string) =>
  text ? text.charAt(0).toLocaleUpperCase() + text.slice(1) : text;

/** A question in italics over its answer, marked with a gold diamond. */
function QuestionItem({
  question,
  note,
  answer,
}: {
  question: string;
  /** Where the question comes from, when it is not the current Class's. */
  note?: string;
  answer: string;
}) {
  return (
    <li className="flex gap-2.5 border-b border-edge-soft pb-2.5">
      <span
        aria-hidden="true"
        className="mt-[7px] size-[7px] flex-none rotate-45 bg-gold"
      />
      <div className="flex min-w-0 flex-col gap-[3px]">
        <span className="text-sm italic leading-[1.3] text-mist">
          {question}
        </span>
        {note ? <span className="text-xs text-mist">{note}</span> : null}
        <span className={`text-base leading-[1.35] text-bone ${proseClass}`}>
          {answer.trim() ? answer : "-"}
        </span>
      </div>
    </li>
  );
}

function NarrativeColumn({
  language,
  title,
  responses,
  freeform,
}: {
  language: Language;
  title: string;
  responses: readonly NarrativeResponse[];
  freeform: string;
}) {
  return (
    <section aria-label={title} className={`${columnClass} gap-2.5`}>
      <SectionTitle>{title}</SectionTitle>
      <ul className="flex flex-col gap-2.5">
        {responses.map((response, index) => (
          <QuestionItem
            key={index}
            question={response.question}
            note={
              [
                response.customQuestion
                  ? t(copy.narrativeOwnQuestion, language)
                  : null,
                response.currentClass
                  ? null
                  : t(copy.narrativeEarlierClass, language).replace(
                      "{class}",
                      response.sourceClassName,
                    ),
              ]
                .filter(Boolean)
                .join(" · ") || undefined
            }
            answer={response.answer}
          />
        ))}
        <QuestionItem
          question={t(copy.narrativeFreeform, language)}
          answer={freeform}
        />
      </ul>
    </section>
  );
}

/**
 * The Details tab (prototype SPEC section 9.8): the Builder link above three
 * columns. On a desktop each column scrolls on its own; on a phone they stack
 * at their full height and the tab scrolls as one. Identity and description as label and
 * value rows; background and connections as questions with their answers.
 * Everything is read-only.
 */
export function CharacterDetails({
  language,
  character,
}: {
  language: Language;
  character: PlayerCharacterSheet;
}) {
  const narrative = character.narrative;
  const details = narrative?.descriptionDetails ?? [];
  const responsesOf = (kind: "background" | "connection") =>
    narrative?.responses.filter((response) => response.kind === kind) ?? [];

  return (
    <div
      data-sheet-section="details"
      className="flex min-h-0 flex-1 flex-col gap-2.5 max-[900px]:sheet-fixed:overflow-y-auto"
    >
      <div className="flex flex-none justify-end">
        <Link
          href={`/personaje/${character.id}/crear?section=background` as Route}
          className="flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-gold-dim px-4 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-gold no-underline hover:border-gold hover:text-gold-bright focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
        >
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
          {t(copy.editDetails, language)}
        </Link>
      </div>

      <div className="grid flex-none grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-3 sheet-wide:min-h-0 sheet-wide:flex-1 sheet-wide:grid-rows-[minmax(0,1fr)]">
        <section
          aria-label={t(copy.identity, language)}
          className={`${columnClass} gap-3`}
        >
          <SectionTitle>{t(copy.identity, language)}</SectionTitle>
          <IdentityFacts language={language} character={character} />
          <SectionTitle>{t(copy.notes, language)}</SectionTitle>
          {details.length > 0 ? (
            <dl className="flex flex-col">
              {details.map((detail) => (
                <FactRow
                  key={detail.key}
                  label={t(descriptionLabelCopy[detail.key], language)}
                >
                  {capitalized(detail.text)}
                </FactRow>
              ))}
            </dl>
          ) : null}
          {character.notes.trim() ? (
            <p className={`text-[15px] leading-[1.3] text-bone ${proseClass}`}>
              {character.notes}
            </p>
          ) : details.length === 0 ? (
            <p className="text-sm text-mist">
              {t(copy.narrativeEmpty, language)}
            </p>
          ) : null}
        </section>
        <NarrativeColumn
          language={language}
          title={t(copy.narrativeBackground, language)}
          responses={responsesOf("background")}
          freeform={narrative?.background ?? ""}
        />
        <NarrativeColumn
          language={language}
          title={t(copy.narrativeConnections, language)}
          responses={responsesOf("connection")}
          freeform={narrative?.connections.join("\n") ?? ""}
        />
      </div>
    </div>
  );
}

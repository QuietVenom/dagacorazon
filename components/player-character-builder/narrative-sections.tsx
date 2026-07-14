"use client";

import { useState } from "react";
import { getCard } from "@/lib/card-catalog";
import { getClassNarrativeQuestions } from "@/lib/character-creation-catalog";
import { resourceLanguage, t } from "@/lib/i18n-core";
import {
  clearNarrativePromptResponse,
  findNarrativePromptResponse,
  setNarrativePromptResponse,
  updateCharacterNarrative,
  type NarrativePromptKey,
} from "@/lib/player-character-builder";
import {
  NARRATIVE_ANSWER_MAX_LENGTH,
  NARRATIVE_CUSTOM_QUESTION_MAX_LENGTH,
  type PlayerCharacterNarrativeKind,
} from "@/lib/player-character-record";
import { builderCopy } from "@/components/player-character-builder/copy";
import {
  backgroundGuide,
  connectionsGuide,
} from "@/components/player-character-builder/narrative-guides";
import { RulesGuide } from "@/components/player-character-builder/rules-guide";
import { BuilderSectionHeading } from "@/components/player-character-builder/shell";
import type { BuilderSectionProps } from "@/components/player-character-builder/types";
import { WritingField } from "@/components/player-character-builder/writing-field";

type NarrativeProps = Pick<
  BuilderSectionProps,
  "language" | "record" | "commit"
>;

const quietButtonClass =
  "min-h-11 rounded-lg border border-edge px-3 text-sm font-semibold text-mist transition-colors hover:border-gold-dim hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

function selectedClassDefinitionId(record: BuilderSectionProps["record"]) {
  return (
    record.cards.find((card) => card.id === record.creation.classCardInstanceId)
      ?.definitionId ?? ""
  );
}

function officialQuestion(
  key: NarrativePromptKey,
  language: BuilderSectionProps["language"],
) {
  const questions = getClassNarrativeQuestions(
    key.sourceClassDefinitionId,
    resourceLanguage(language),
  );
  return (
    (key.kind === "background" ? questions.background : questions.connections)[
      key.promptIndex
    ] ?? ""
  );
}

/** One suggested Class question with its own optional, independent answer. */
function PromptCard({
  language,
  record,
  commit,
  promptKey,
}: NarrativeProps & { promptKey: NarrativePromptKey }) {
  const response = findNarrativePromptResponse(record, promptKey);
  const [rewriting, setRewriting] = useState(false);
  const question = officialQuestion(promptKey, language);
  const number = String(promptKey.promptIndex + 1);
  const ownQuestion = response?.customQuestion ?? null;
  const showOwnQuestion = rewriting || ownQuestion !== null;

  return (
    <li className="grid min-w-0 gap-4 rounded-lg border border-edge bg-ink p-4">
      <div className="grid min-w-0 grid-cols-[2rem_minmax(0,1fr)] gap-3">
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-full border border-gold-dim font-display text-sm font-bold text-gold"
        >
          {number}
        </span>
        {showOwnQuestion ? (
          <div className="grid gap-2">
            <WritingField
              language={language}
              label={t(builderCopy.promptOwnQuestion, language).replace(
                "{n}",
                number,
              )}
              multiline={false}
              maxLength={NARRATIVE_CUSTOM_QUESTION_MAX_LENGTH}
              value={ownQuestion ?? ""}
              onCommit={(text) =>
                commit(
                  setNarrativePromptResponse(record, promptKey, {
                    customQuestion: text,
                  }),
                )
              }
            />
            <p className="text-sm leading-relaxed text-haze">
              {t(builderCopy.promptSuggested, language)} {question}
            </p>
          </div>
        ) : (
          <p className="self-center leading-relaxed text-bone">{question}</p>
        )}
      </div>
      <WritingField
        language={language}
        label={t(builderCopy.promptAnswer, language).replace("{n}", number)}
        maxLength={NARRATIVE_ANSWER_MAX_LENGTH}
        sizeClass="min-h-24"
        value={response?.answer ?? ""}
        onCommit={(text) =>
          commit(
            setNarrativePromptResponse(record, promptKey, { answer: text }),
          )
        }
      />
      <div>
        <button
          type="button"
          className={quietButtonClass}
          onClick={() => {
            if (showOwnQuestion) {
              setRewriting(false);
              if (ownQuestion !== null) {
                commit(
                  setNarrativePromptResponse(record, promptKey, {
                    customQuestion: null,
                  }),
                );
              }
            } else {
              setRewriting(true);
            }
          }}
        >
          {t(
            showOwnQuestion
              ? builderCopy.promptUseSuggested
              : builderCopy.promptWriteOwn,
            language,
          )}
        </button>
      </div>
    </li>
  );
}

/** Answers kept from a previously selected Class, with their provenance. */
function EarlierPrompts({
  language,
  record,
  commit,
  kind,
  currentClassDefinitionId,
}: NarrativeProps & {
  kind: PlayerCharacterNarrativeKind;
  currentClassDefinitionId: string;
}) {
  const earlier = record.creation.promptResponses.filter(
    (response) =>
      response.kind === kind &&
      response.sourceClassDefinitionId !== currentClassDefinitionId,
  );
  if (earlier.length === 0) return null;
  return (
    <section className="grid gap-3">
      <div>
        <h3 className="font-display text-lg font-bold text-bone">
          {t(builderCopy.earlierPrompts, language)}
        </h3>
        <p className="mt-1 text-sm text-mist">
          {t(builderCopy.earlierPromptsHelp, language)}
        </p>
      </div>
      <ul className="grid gap-3">
        {earlier.map((response) => {
          const promptKey: NarrativePromptKey = {
            kind,
            sourceClassDefinitionId: response.sourceClassDefinitionId,
            promptIndex: response.promptIndex,
          };
          const className =
            getCard(
              response.sourceClassDefinitionId,
              resourceLanguage(language),
            )?.content.name ?? response.sourceClassDefinitionId;
          return (
            <li
              key={`${response.sourceClassDefinitionId}:${response.promptIndex}`}
              className="grid min-w-0 gap-3 rounded-lg border border-dashed border-edge bg-ink p-4"
            >
              <p className="leading-relaxed text-mist">
                <span className="mr-2 inline-block rounded-full border border-gold-dim px-2 py-0.5 font-display text-xs font-bold text-gold">
                  {className}
                </span>
                {response.customQuestion ??
                  officialQuestion(promptKey, language)}
              </p>
              <WritingField
                language={language}
                label={t(builderCopy.earlierPromptAnswer, language).replace(
                  "{class}",
                  className,
                )}
                maxLength={NARRATIVE_ANSWER_MAX_LENGTH}
                sizeClass="min-h-24"
                value={response.answer}
                onCommit={(text) =>
                  commit(
                    setNarrativePromptResponse(record, promptKey, {
                      answer: text,
                    }),
                  )
                }
              />
              <div>
                <button
                  type="button"
                  className={quietButtonClass}
                  onClick={() =>
                    commit(clearNarrativePromptResponse(record, promptKey))
                  }
                >
                  {t(builderCopy.removeAnswer, language)}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function NarrativeSection({
  language,
  record,
  commit,
  kind,
  children,
}: NarrativeProps & {
  kind: PlayerCharacterNarrativeKind;
  /** The section's freeform writing control. */
  children: React.ReactNode;
}) {
  const classDefinitionId = selectedClassDefinitionId(record);
  const className = classDefinitionId
    ? getCard(classDefinitionId, resourceLanguage(language))?.content.name
    : undefined;
  const copy =
    kind === "background"
      ? {
          title: builderCopy.background,
          help: builderCopy.backgroundHelp,
          helpNoClass: builderCopy.backgroundHelpNoClass,
          guide: backgroundGuide,
        }
      : {
          title: builderCopy.connections,
          help: builderCopy.connectionsHelp,
          helpNoClass: builderCopy.connectionsHelpNoClass,
          guide: connectionsGuide,
        };
  const title = t(copy.title, language);

  return (
    <>
      <BuilderSectionHeading
        title={title}
        description={
          className
            ? t(copy.help, language).replace("{class}", className)
            : t(copy.helpNoClass, language)
        }
        action={
          <RulesGuide
            language={language}
            title={title}
            content={t(copy.guide, language)}
          />
        }
      />
      <div className="grid gap-6">
        {classDefinitionId ? (
          <ol className="grid gap-3">
            {[0, 1, 2].map((promptIndex) => (
              <PromptCard
                key={`${classDefinitionId}:${promptIndex}`}
                language={language}
                record={record}
                commit={commit}
                promptKey={{
                  kind,
                  sourceClassDefinitionId: classDefinitionId,
                  promptIndex,
                }}
              />
            ))}
          </ol>
        ) : (
          <p className="rounded-lg border border-gold-dim bg-gold/5 p-4 leading-relaxed text-mist">
            {t(builderCopy.narrativeClassNeeded, language)}
          </p>
        )}
        {children}
        <EarlierPrompts
          language={language}
          record={record}
          commit={commit}
          kind={kind}
          currentClassDefinitionId={classDefinitionId}
        />
      </div>
    </>
  );
}

export function BackgroundSection({
  language,
  record,
  commit,
}: BuilderSectionProps) {
  return (
    <NarrativeSection
      language={language}
      record={record}
      commit={commit}
      kind="background"
    >
      <WritingField
        language={language}
        label={t(builderCopy.backgroundAnswer, language)}
        help={t(builderCopy.narrativeFreedom, language)}
        sizeClass="min-h-40"
        value={record.creation.background}
        onCommit={(text) =>
          commit(updateCharacterNarrative(record, { background: text }))
        }
      />
    </NarrativeSection>
  );
}

export function ConnectionsSection({
  language,
  record,
  commit,
}: BuilderSectionProps) {
  return (
    <NarrativeSection
      language={language}
      record={record}
      commit={commit}
      kind="connection"
    >
      <WritingField
        language={language}
        label={t(builderCopy.connectionsAnswer, language)}
        help={t(builderCopy.connectionsAnswerHelp, language)}
        sizeClass="min-h-40"
        value={record.creation.connections.join("\n")}
        onCommit={(text) =>
          commit(
            updateCharacterNarrative(record, {
              connections: text
                .split("\n")
                .map((entry) => entry.trim())
                .filter(Boolean),
            }),
          )
        }
      />
    </NarrativeSection>
  );
}

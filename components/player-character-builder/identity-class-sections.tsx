"use client";

import { useId, useRef, useState } from "react";
import type { Route } from "next";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getCard, getCards } from "@/lib/card-catalog";
import type { ResolvedCard, SubclassCardDefinition } from "@/lib/card-types";
import { resourceLanguage, t } from "@/lib/i18n-core";
import {
  confirmPrimaryClassChange,
  previewPrimaryClassChange,
  selectFoundation,
  selectPrimaryClass,
  setDescriptionDetail,
  updateCharacterIdentity,
  type PrimaryClassChangePreview,
} from "@/lib/player-character-builder";
import {
  DESCRIPTION_DETAIL_KEYS,
  DESCRIPTION_DETAIL_MAX_LENGTH,
} from "@/lib/player-character-record";
import {
  builderCopy,
  descriptionSuggestionCopy,
} from "@/components/player-character-builder/copy";
import { descriptionPromptCopy } from "@/components/player-character-sheet/copy";
import {
  BuilderSelect,
  BuilderSectionHeading,
  Field,
  fieldClass,
} from "@/components/player-character-builder/shell";
import { FloatingDialog } from "@/components/ui/floating-dialog";
import { LevelControl } from "@/components/player-character-builder/level-control";
import { SubclassChoice } from "@/components/player-character-builder/subclass-choice";
import type { BuilderSectionProps } from "@/components/player-character-builder/types";
import { WritingField } from "@/components/player-character-builder/writing-field";
import { CardEnglishName, cardOptionName } from "@/components/ui/card-english-name";

export function GettingStartedSection({
  language,
  record,
  commit,
  report,
}: BuilderSectionProps) {
  return (
    <>
      <BuilderSectionHeading title={t(builderCopy.start, language)} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t(builderCopy.name, language)}>
          <input
            className={fieldClass}
            defaultValue={record.identity.name}
            onBlur={(event) =>
              commit(
                updateCharacterIdentity(record, { name: event.target.value }),
              )
            }
          />
        </Field>
        <Field label={t(builderCopy.pronouns, language)}>
          <input
            className={fieldClass}
            defaultValue={record.identity.pronouns}
            onBlur={(event) =>
              commit(
                updateCharacterIdentity(record, {
                  pronouns: event.target.value,
                }),
              )
            }
          />
        </Field>
        <LevelControl
          language={language}
          record={record}
          commit={commit}
          report={report}
        />
        <fieldset className="min-w-0 rounded-lg border border-edge bg-ink p-4 sm:col-span-2 sm:p-5">
          <legend className="px-2 font-display text-lg font-bold text-bone">
            {t(builderCopy.descriptionTitle, language)}
          </legend>
          <p className="mb-5 max-w-3xl leading-relaxed text-mist">
            {t(builderCopy.descriptionIntro, language)}
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            {DESCRIPTION_DETAIL_KEYS.map((key) => (
              <WritingField
                key={key}
                language={language}
                label={t(descriptionPromptCopy[key], language)}
                help={`${t(builderCopy.descriptionIdeas, language)} ${t(descriptionSuggestionCopy[key], language)}`}
                multiline={false}
                maxLength={DESCRIPTION_DETAIL_MAX_LENGTH}
                value={record.identity.descriptionDetails[key]}
                onCommit={(text) =>
                  commit(setDescriptionDetail(record, key, text))
                }
              />
            ))}
          </div>
        </fieldset>
        <div className="sm:col-span-2">
          <WritingField
            language={language}
            label={t(builderCopy.descriptionMore, language)}
            help={t(builderCopy.descriptionHelp, language)}
            sizeClass="min-h-40"
            value={record.identity.description}
            onCommit={(text) =>
              commit(updateCharacterIdentity(record, { description: text }))
            }
          />
        </div>
      </div>
    </>
  );
}

function selectedDefinitionId(
  record: BuilderSectionProps["record"],
  instanceId: string | null,
) {
  return record.cards.find((card) => card.id === instanceId)?.definitionId ?? "";
}

export function ClassSection({
  language,
  record,
  commit,
  report,
}: BuilderSectionProps) {
  const resourceLocale = resourceLanguage(language);
  const [pendingClass, setPendingClass] =
    useState<PrimaryClassChangePreview | null>(null);
  const classSelectRef = useRef<HTMLSelectElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const dialogTitleId = useId();
  const dialogBodyId = useId();
  const closeClassDialog = () => {
    setPendingClass(null);
    classSelectRef.current?.focus();
  };
  const classes = getCards(resourceLocale, { family: "class" }).filter(
    (card) => card.family === "class",
  );
  const classDefinitionId = selectedDefinitionId(
    record,
    record.creation.classCardInstanceId,
  );
  const foundations = classDefinitionId
    ? getCards(resourceLocale, {
        family: "subclass",
        classId: classDefinitionId,
        tier: "foundation",
      }).filter(
        (card): card is ResolvedCard & SubclassCardDefinition =>
          card.family === "subclass",
      )
    : [];
  const foundationDefinitionId = selectedDefinitionId(
    record,
    record.creation.foundationCardInstanceId,
  );
  const selectedClass = classDefinitionId
    ? getCard(classDefinitionId, resourceLocale)
    : undefined;
  const selectedClassDefinition =
    selectedClass?.family === "class" ? selectedClass : undefined;
  return (
    <>
      <BuilderSectionHeading title={t(builderCopy.class, language)} />
      <div className="grid gap-6 desk:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] desk:gap-8">
        <div className="grid content-start gap-5">
          <Field label={t(builderCopy.chooseClass, language)}>
            <BuilderSelect
              ref={classSelectRef}
              value={classDefinitionId}
              onChange={(event) => {
                try {
                  const preview = previewPrimaryClassChange(
                    record,
                    event.target.value,
                  );
                  if (preview.requiresReset) setPendingClass(preview);
                  else commit(selectPrimaryClass(record, event.target.value));
                } catch (error) {
                  report(error instanceof Error ? error.message : String(error));
                }
              }}
            >
              <option value="" disabled>
                {t(builderCopy.none, language)}
              </option>
              {classes.map((card) => (
                <option key={card.id} value={card.id}>
                  {cardOptionName(card)} — {card.domains.join(" / ")}
                </option>
              ))}
            </BuilderSelect>
          </Field>
          {classDefinitionId ? (
            <SubclassChoice
              language={language}
              foundations={foundations}
              selectedDefinitionId={foundationDefinitionId}
              onSelect={(definitionId) => {
                try {
                  commit(selectFoundation(record, definitionId));
                } catch (error) {
                  report(error instanceof Error ? error.message : String(error));
                }
              }}
            />
          ) : null}
        </div>

        <div className="min-w-0 space-y-5">
          {selectedClassDefinition ? (
            <article className="rounded-lg border border-edge bg-ink p-5">
              <h3 className="font-display text-xl font-bold text-gold">
                {selectedClassDefinition.content.name}
                <CardEnglishName card={selectedClassDefinition} />
              </h3>
              <p className="mt-1 text-sm text-bone">
                {selectedClassDefinition.domains.join(" · ")} —{" "}
                {t(builderCopy.evasion, language)}{" "}
                {selectedClassDefinition.startingEvasion},{" "}
                {t(builderCopy.hitPoints, language)}{" "}
                {selectedClassDefinition.startingHitPoints}
              </p>
              <p className="mt-4 leading-relaxed text-mist">
                {selectedClassDefinition.content.description}
              </p>
              {selectedClassDefinition.content.details?.classItems ? (
                <p className="mt-4 rounded-lg border border-edge bg-card px-4 py-3 text-sm text-mist">
                  <strong className="text-bone">
                    {t(builderCopy.classItem, language)}:
                  </strong>{" "}
                  {selectedClassDefinition.content.details.classItems}
                </p>
              ) : null}
              {classDefinitionId === "class.druid" ? (
                <div className="mt-4 rounded-lg border border-emerald/40 bg-emerald/5 p-4 text-sm text-bone">
                  <p>{t(builderCopy.beastformSheetPointer, language)}</p>
                  <Link
                    href={`/personaje/${record.id}#beastform-title` as Route}
                    className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-emerald px-3 text-emerald focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    {t(builderCopy.openBeastform, language)}
                  </Link>
                </div>
              ) : null}
              {selectedClassDefinition.content.guide ? (
                <div className="info-prose mt-6 border-t border-edge pt-5">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {selectedClassDefinition.content.guide}
                  </ReactMarkdown>
                </div>
              ) : null}
            </article>
          ) : null}
        </div>
      </div>
      {pendingClass ? (
        <FloatingDialog
          role="alertdialog"
          labelledBy={dialogTitleId}
          describedBy={dialogBodyId}
          onClose={closeClassDialog}
          initialFocusRef={cancelRef}
        >
          <div className="overflow-y-auto px-5 py-5">
            <h3
              id={dialogTitleId}
              className="font-display text-xl font-bold text-bone"
            >
              {t(builderCopy.classChangeTitle, language).replace(
                "{class}",
                classes.find(
                  (card) => card.id === pendingClass.classDefinitionId,
                )?.content.name ?? "",
              )}
            </h3>
            <p id={dialogBodyId} className="mt-2 leading-relaxed text-mist">
              {t(builderCopy.classChangeBody, language).replace(
                "{current}",
                selectedClass?.content.name ?? "",
              )}
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {(
                [
                  [
                    builderCopy.classChangeCleared,
                    builderCopy.classChangeClearedList,
                    "border-blood/60 bg-blood/10",
                  ],
                  [
                    builderCopy.classChangeKept,
                    builderCopy.classChangeKeptList,
                    "border-edge bg-ink",
                  ],
                ] as const
              ).map(([heading, list, tone]) => (
                <section
                  key={heading.en}
                  className={`rounded-lg border p-4 ${tone}`}
                >
                  <h4 className="font-display text-sm font-bold tracking-wider text-gold uppercase">
                    {t(heading, language)}
                  </h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-bone">
                    {t(list, language)
                      .split("|")
                      .map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
          <div className="flex flex-col-reverse gap-3 border-t border-edge px-5 py-4 sm:flex-row sm:justify-end">
            <button
              ref={cancelRef}
              type="button"
              onClick={closeClassDialog}
              className="min-h-11 rounded-lg border border-edge px-4 font-semibold text-bone transition-colors hover:border-gold-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {t(builderCopy.cancel, language)}
            </button>
            <button
              type="button"
              onClick={() => {
                try {
                  commit(
                    confirmPrimaryClassChange(
                      record,
                      pendingClass.classDefinitionId,
                    ),
                  );
                } catch (error) {
                  report(error instanceof Error ? error.message : String(error));
                }
                closeClassDialog();
              }}
              className="min-h-11 rounded-lg border border-blood bg-blood/20 px-4 font-semibold text-bone transition-colors hover:bg-blood/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {t(builderCopy.classChangeConfirm, language)}
            </button>
          </div>
        </FloatingDialog>
      ) : null}
    </>
  );
}

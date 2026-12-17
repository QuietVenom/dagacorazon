"use client";

import { stateControlClass } from "@/components/player-character-sheet/state-module";
import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { copy as cardsCopy } from "@/components/character-cards/copy";
import { CardStateControl } from "@/components/character-cards/state-control";
import { trainingCopy } from "@/components/player-character-builder/level-up-copy";
import { FloatingDialog } from "@/components/ui/floating-dialog";
import { copy as sheetCopy } from "@/components/player-character-sheet/copy";
import {
  downtimeMoveCopy,
  restCopy,
  restErrorCopy,
  restResourceCopy,
} from "@/components/player-character-sheet/rest-copy";
import { getCard } from "@/lib/card-catalog";
import { cardLabeler } from "@/lib/card-labeler";
import {
  cardStateKey,
  isCardInstanceActive,
  resolveEffectiveCardFeatures,
  type CardStateOperation,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import { resourceLanguage, t, type Language } from "@/lib/i18n-core";
import {
  characterTier,
  type PlayerCharacterSheet,
  type ResolvedPlayerStats,
} from "@/lib/player-character";
import type { RangerCompanionRecord } from "@/lib/ranger-companion";
import { RulesText } from "@/components/character-cards/rules-text";
import {
  DOWNTIME_MOVES,
  MAXIMUM_DOWNTIME_MOVES,
  RestDowntimeError,
  downtimeAmountRange,
  downtimeMoveRows,
  downtimeMovesFor,
  downtimeReminders,
  planRest,
  planSessionEvent,
  type DowntimeMoveId,
  type DowntimeMoveSelection,
  type DowntimeReminder,
  type RestChange,
  type RestKind,
  type SessionEvent,
} from "@/lib/rest-downtime";

export type RestView = RestKind | "session";

export interface ConfirmedRest {
  kind: RestKind;
  moves: (DowntimeMoveSelection | null)[];
  refresh: boolean;
}

type StateChange = (
  instanceId: string,
  featureId: string,
  stateId: string,
  operation: CardStateOperation,
  value?: number | string | boolean | string[],
) => void;

interface RestModuleProps {
  language: Language;
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  companion: RangerCompanionRecord | null;
  resolvedStats?: ResolvedPlayerStats;
  /** Open view, owned by the caller: a rest view opens rest-time permissions. */
  view: RestView | null;
  onViewChange: (view: RestView | null) => void;
  /** Control that rearranges Loadout and Vault free of Recall Cost. */
  arrangeCards?: ReactNode;
  onConfirmRest: (rest: ConfirmedRest) => void;
  onSessionEvent: (event: SessionEvent) => void;
  onStateChange: StateChange;
  /** Sends 1d4 + Tier to the dice interface; the result is typed by hand. */
  onRollDowntime?: () => void;
}

const VIEWS = [
  ["short", restCopy.short],
  ["long", restCopy.long],
  ["session", restCopy.session],
] as const;

const SESSION_EVENTS = [
  ["sessionStart", cardsCopy.sessionStart],
  ["sessionEnd", cardsCopy.sessionEnd],
  ["sceneEnd", cardsCopy.sceneEnd],
] as const;

const stepClass = "rounded-lg border border-edge bg-field/60 p-3";
const stepTitleClass =
  "font-display text-[11px] font-bold uppercase tracking-[0.14em] text-gold";
const fieldClass =
  "min-h-11 w-full rounded-[10px] border border-edge bg-field px-3 text-sm text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright";
const primaryClass =
  "min-h-11 rounded-[10px] border border-gold bg-gold/14 px-4 text-sm text-gold-bright hover:bg-gold/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:border-edge disabled:bg-transparent disabled:text-mist";

/**
 * The Rest control beside the vitals and the module it opens: Short Rest,
 * Long Rest, and Session. Nothing changes on the character until a rest or an
 * event is confirmed.
 */
export function RestModule({
  language,
  view,
  onViewChange,
  ...rest
}: RestModuleProps) {
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = () => {
    onViewChange(null);
    triggerRef.current?.focus();
  };
  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => onViewChange("short")}
        className={stateControlClass.accent}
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
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </svg>
        {/* Inside the phone layout's State block only the icon shows. */}
        <span className="[[data-compact-rest]_&]:sr-only">
          {t(sheetCopy.rest, language)}
        </span>
      </button>
      {view ? (
        <FloatingDialog labelledBy={titleId} onClose={close}>
          <header className="flex items-center justify-between gap-3 border-b border-edge-soft px-4 py-3">
            <h2
              id={titleId}
              className="font-display text-[13px] font-bold uppercase tracking-[0.18em] text-gold"
            >
              {t(restCopy.title, language)}
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label={t(restCopy.close, language)}
              className="grid size-11 shrink-0 place-items-center rounded-full border border-gold-dim text-gold hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
            >
              <span aria-hidden="true">×</span>
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
            <div
              role="group"
              aria-label={t(restCopy.views, language)}
              className="grid grid-cols-3 gap-1.5"
            >
              {VIEWS.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={view === key}
                  onClick={() => onViewChange(key)}
                  className={`min-h-11 rounded-[10px] border px-2 font-display text-[11px] font-bold uppercase tracking-[0.12em] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright ${
                    view === key
                      ? "border-gold bg-gold/10 text-gold-bright"
                      : "border-edge text-mist hover:border-gold-dim hover:text-bone"
                  }`}
                >
                  {t(label, language)}
                </button>
              ))}
            </div>
            {view === "session" ? (
              <SessionView language={language} {...rest} />
            ) : (
              // Keyed: each rest keeps its own moves, and closing clears them.
              <RestForm key={view} kind={view} language={language} {...rest} />
            )}
          </div>
        </FloatingDialog>
      ) : null}
    </>
  );
}

type ViewProps = Omit<RestModuleProps, "view" | "onViewChange">;

/** Whether a reminder about one official move concerns the selected move. */
const concerns = (reminder: DowntimeReminder, move: DowntimeMoveId) =>
  reminder.declaration.move !== undefined &&
  (move === reminder.declaration.move ||
    move ===
      {
        "tend-to-wounds": "tend-to-all-wounds",
        "clear-stress": "clear-all-stress",
        "repair-armor": "repair-all-armor",
        prepare: "prepare",
      }[reminder.declaration.move]);

function RestForm({
  kind,
  language,
  character,
  cards,
  companion,
  resolvedStats,
  arrangeCards,
  onConfirmRest,
  onStateChange,
  onRollDowntime,
}: ViewProps & { kind: RestKind }) {
  const [selections, setSelections] = useState<
    (DowntimeMoveSelection | null)[]
  >(() => Array.from({ length: MAXIMUM_DOWNTIME_MOVES }, () => null));
  const [addedRows, setAddedRows] = useState(0);
  const [refresh, setRefresh] = useState(true);

  const level = character.baseStats.level;
  const range = downtimeAmountRange(level);
  const offered = downtimeMovesFor(kind);
  const reminders = downtimeReminders(cards, kind);
  // Two rows, one more for each extra move in use, and those added by hand.
  const automaticRows = downtimeMoveRows(cards, kind);
  const rows = Math.min(MAXIMUM_DOWNTIME_MOVES, automaticRows + addedRows);
  const moves = useMemo(() => selections.slice(0, rows), [selections, rows]);

  const planned = useMemo(() => {
    try {
      return {
        plan: planRest({
          character,
          cards,
          companion,
          kind,
          moves,
          refresh,
          resolvedStats,
        }),
      };
    } catch (error) {
      if (error instanceof RestDowntimeError) return { error };
      throw error;
    }
  }, [character, cards, companion, kind, moves, refresh, resolvedStats]);

  const setRow = (row: number, selection: DowntimeMoveSelection | null) =>
    setSelections((current) =>
      current.map((item, index) => (index === row ? selection : item)),
    );

  const longRestStates =
    kind === "long"
      ? cards.filter(isCardInstanceActive).flatMap((instance) =>
          resolveEffectiveCardFeatures(instance).flatMap(({ feature }) =>
            feature.states.flatMap((state) =>
              state.kind === "selectedValue" &&
              state.changeWindow === "longRest"
                ? [{ instance, feature, state }]
                : [],
            ),
          ),
        )
      : [];
  const generalReminders = reminders.filter(
    (reminder) => reminder.declaration.move === undefined,
  );

  return (
    <div className="mt-3 grid gap-3">
      {arrangeCards ? (
        <section className={stepClass}>
          <h3 className={stepTitleClass}>{t(restCopy.cardsStep, language)}</h3>
          <p className="mt-1 text-sm leading-relaxed text-mist">
            {t(restCopy.cardsHint, language)
              .replace("{loadout}", t(cardsCopy.loadout, language))
              .replace("{vault}", t(cardsCopy.vault, language))}
          </p>
          <div className="mt-2">{arrangeCards}</div>
        </section>
      ) : null}

      {longRestStates.length > 0 ? (
        <section className={stepClass}>
          <h3 className={stepTitleClass}>
            {t(restCopy.longChanges, language)}
          </h3>
          {longRestStates.map(({ instance, feature, state }) => (
            <CardStateControl
              key={`${instance.id}.${feature.id}.${state.id}`}
              language={language}
              character={character}
              cards={cards}
              state={state}
              source={instance}
              feature={feature}
              value={instance.states[cardStateKey(feature.id, state.id)]}
              readOnly={false}
              longRestWindowOpen
              onChange={(operation, value) =>
                onStateChange(
                  instance.id,
                  feature.id,
                  state.id,
                  operation,
                  value,
                )
              }
            />
          ))}
        </section>
      ) : null}

      <section className={stepClass}>
        <h3 className={stepTitleClass}>{t(restCopy.movesStep, language)}</h3>
        <ol className="mt-2 grid gap-3">
          {moves.map((selection, row) => (
            <li key={row}>
              <MoveRow
                language={language}
                row={row}
                selection={selection}
                offered={offered}
                range={range}
                tier={characterTier(level)}
                effect={planned.plan?.moves[row]}
                invalidAmount={
                  planned.error?.code === "invalid-amount" &&
                  planned.error.row === row
                }
                reminders={
                  selection
                    ? reminders.filter((reminder) =>
                        concerns(reminder, selection.move),
                      )
                    : []
                }
                onChange={(next) => setRow(row, next)}
                onRoll={onRollDowntime}
              />
            </li>
          ))}
        </ol>
        <div className="mt-3 flex flex-wrap gap-2">
          {rows < MAXIMUM_DOWNTIME_MOVES ? (
            <button
              type="button"
              onClick={() => setAddedRows(addedRows + 1)}
              className="min-h-11 rounded-lg border border-edge px-3 text-sm text-bone hover:border-gold-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              + {t(restCopy.addMove, language)}
            </button>
          ) : null}
          {addedRows > 0 ? (
            <button
              type="button"
              onClick={() => {
                setRow(rows - 1, null);
                setAddedRows(addedRows - 1);
              }}
              className="min-h-11 rounded-lg border border-edge px-3 text-sm text-mist hover:border-gold-dim hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {t(restCopy.removeMove, language)}
            </button>
          ) : null}
        </div>
        {generalReminders.length > 0 ? (
          <div className="mt-3 border-t border-edge pt-3">
            <p className="text-xs font-semibold text-mist">
              {t(restCopy.reminders, language)}
            </p>
            <ul className="mt-2 grid gap-2">
              {generalReminders.map((reminder) => (
                <li key={`${reminder.instanceId}.${reminder.featureId}`}>
                  <ReminderLine
                    language={language}
                    reminder={reminder}
                    onStateChange={onStateChange}
                  />
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <section className={stepClass}>
        <h3 className={stepTitleClass}>{t(restCopy.endStep, language)}</h3>
        <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-bone">
          <input
            type="checkbox"
            checked={refresh}
            onChange={(event) => setRefresh(event.target.checked)}
            className="size-5 accent-gold"
          />
          {t(restCopy.refresh, language)}
        </label>
      </section>

      <section
        aria-live="polite"
        className="rounded-lg border border-gold-dim bg-gold/5 p-3"
      >
        {planned.error ? (
          <p className="text-sm text-bone">
            {t(restErrorCopy[planned.error.code], language).replace(
              "{max}",
              String(range.maximum),
            )}
          </p>
        ) : planned.plan.changes.length === 0 ? (
          <p className="text-sm text-mist">{t(restCopy.nothing, language)}</p>
        ) : (
          <>
            <h3 className="text-sm font-semibold text-gold">
              {t(restCopy.summary, language)}
            </h3>
            <ChangeList language={language} changes={planned.plan.changes} />
          </>
        )}
        <button
          type="button"
          disabled={Boolean(planned.error)}
          onClick={() => onConfirmRest({ kind, moves, refresh })}
          className={`mt-3 w-full ${primaryClass}`}
        >
          {t(
            kind === "short" ? restCopy.completeShort : restCopy.completeLong,
            language,
          )}
        </button>
      </section>
    </div>
  );
}

function MoveRow({
  language,
  row,
  selection,
  offered,
  range,
  tier,
  effect,
  invalidAmount,
  reminders,
  onChange,
  onRoll,
}: {
  onRoll?: () => void;
  language: Language;
  row: number;
  selection: DowntimeMoveSelection | null;
  offered: ReturnType<typeof downtimeMovesFor>;
  range: ReturnType<typeof downtimeAmountRange>;
  tier: number;
  effect: "empty" | "applies" | "no-effect" | undefined;
  invalidAmount: boolean;
  reminders: readonly DowntimeReminder[];
  onChange: (selection: DowntimeMoveSelection | null) => void;
}) {
  const id = useId();
  const label = t(restCopy.moveRow, language).replace("{n}", String(row + 1));
  const move = selection ? DOWNTIME_MOVES[selection.move] : undefined;
  const armor = move?.resource === "armorSlots";
  const hintId = `${id}-hint`;
  return (
    <div className="grid gap-2">
      <label htmlFor={`${id}-move`} className="text-xs text-mist">
        {label}
      </label>
      <select
        id={`${id}-move`}
        value={selection?.move ?? ""}
        onChange={(event) =>
          onChange(
            event.target.value
              ? { move: event.target.value as DowntimeMoveId }
              : null,
          )
        }
        className={fieldClass}
      >
        <option value="">{t(restCopy.noMove, language)}</option>
        {offered.primary.map((option) => (
          <option key={option} value={option}>
            {t(downtimeMoveCopy[option], language)}
          </option>
        ))}
        {offered.longOnShort.length > 0 ? (
          <optgroup label={t(restCopy.longMoves, language)}>
            {offered.longOnShort.map((option) => (
              <option key={option} value={option}>
                {t(downtimeMoveCopy[option], language)}
              </option>
            ))}
          </optgroup>
        ) : null}
      </select>

      {selection && move?.amount === "entered" ? (
        <div className="grid gap-1">
          <label htmlFor={`${id}-amount`} className="text-xs text-mist">
            {label} · {t(restCopy.amount, language)}
          </label>
          <div className="flex flex-wrap items-center gap-2">
          <input
            id={`${id}-amount`}
            type="number"
            inputMode="numeric"
            min={range.minimum}
            max={range.maximum}
            step={1}
            value={selection.amount ?? ""}
            aria-describedby={hintId}
            aria-invalid={invalidAmount}
            onChange={(event) =>
              onChange({
                ...selection,
                amount:
                  event.target.value === ""
                    ? undefined
                    : Number(event.target.value),
              })
            }
            className={`${fieldClass} max-w-28 font-mono ${
              invalidAmount ? "border-blood-bright" : ""
            }`}
          />
            {onRoll ? (
              <button
                type="button"
                onClick={onRoll}
                className="min-h-11 rounded-lg border border-edge px-3 text-sm text-bone hover:border-gold-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                {t(restCopy.roll, language).replace("{tier}", String(tier))}
              </button>
            ) : null}
          </div>
          <p id={hintId} className="text-xs text-mist">
            {t(restCopy.amountHint, language)
              .replace("{tier}", String(tier))
              .replace("{max}", String(range.maximum))}
          </p>
        </div>
      ) : null}

      {selection && move?.allyTarget ? (
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">
            {label} · {t(restCopy.target, language)}
          </legend>
          {(["self", "ally"] as const).map((target) => (
            <label
              key={target}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-edge px-3 text-sm text-bone has-checked:border-gold has-checked:bg-gold/10"
            >
              <input
                type="radio"
                name={`${id}-target`}
                checked={(selection.target ?? "self") === target}
                onChange={() => onChange({ ...selection, target })}
                className="accent-gold"
              />
              {t(
                target === "self"
                  ? armor
                    ? restCopy.myArmor
                    : restCopy.myself
                  : armor
                    ? restCopy.allyArmor
                    : restCopy.ally,
                language,
              )}
            </label>
          ))}
        </fieldset>
      ) : null}

      {selection && move?.amount === "prepare" ? (
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-bone">
          <input
            type="checkbox"
            checked={Boolean(selection.withParty)}
            onChange={(event) =>
              onChange({ ...selection, withParty: event.target.checked })
            }
            className="size-5 accent-gold"
          />
          {t(restCopy.withParty, language)}
        </label>
      ) : null}

      {effect === "no-effect" ? (
        <p className="text-xs text-mist">{t(restCopy.noEffect, language)}</p>
      ) : null}
      {reminders.map((reminder) => (
        <ReminderLine
          key={`${reminder.instanceId}.${reminder.featureId}`}
          language={language}
          reminder={reminder}
        />
      ))}
    </div>
  );
}

/** A card feature that changes the rest: its name and official text. */
function ReminderLine({
  language,
  reminder,
  onStateChange,
}: {
  language: Language;
  reminder: DowntimeReminder;
  onStateChange?: StateChange;
}) {
  const card = getCard(reminder.definitionId, resourceLanguage(language));
  const feature = card?.content.features.find(
    (item) => item.id === reminder.featureId,
  );
  const toggle = reminder.declaration.toggle;
  return (
    <div className="rounded-lg border border-edge bg-ink/50 px-3 py-2 text-xs leading-relaxed text-mist">
      <p>
        <strong className="text-bone">
          {card?.content.name}
          {feature?.name ? ` · ${feature.name}` : ""}
        </strong>
      </p>
      <RulesText className="mt-0.5">{feature?.rulesText}</RulesText>
      {toggle && onStateChange ? (
        <button
          type="button"
          role="switch"
          aria-checked={Boolean(reminder.toggleOn)}
          onClick={() =>
            onStateChange(
              reminder.instanceId,
              reminder.featureId,
              toggle,
              "set",
              !reminder.toggleOn,
            )
          }
          className={`mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
            reminder.toggleOn
              ? "border-gold bg-gold/10 text-gold"
              : "border-edge text-mist hover:border-gold-dim hover:text-bone"
          }`}
        >
          <span
            aria-hidden="true"
            className={`grid h-5 w-9 items-center rounded-full border px-0.5 ${
              reminder.toggleOn
                ? "justify-end border-gold"
                : "justify-start border-edge"
            }`}
          >
            <span
              className={`size-3.5 rounded-full ${
                reminder.toggleOn ? "bg-gold" : "bg-haze"
              }`}
            />
          </span>
          {t(restCopy.extraMoveOn, language)}
        </button>
      ) : null}
    </div>
  );
}

function describeChange(change: RestChange, language: Language): string {
  if (change.kind === "resource") {
    return `${t(restResourceCopy[change.resource], language)}: ${change.before} → ${change.after}`;
  }
  if (change.kind === "companion") {
    if (change.field === "markedStress") {
      return `${t(restCopy.companionStress, language)}: ${change.before} → ${change.after}`;
    }
    if (change.field === "available") {
      return t(
        change.after ? restCopy.companionReturns : restCopy.companionLeaves,
        language,
      );
    }
    const name =
      change.field === "creatureComfortUsed"
        ? t(trainingCopy["creature-comfort"].name, language)
        : "Loyal Friend";
    return `${name}: ${t(restCopy.useRefreshed, language)}`;
  }
  const card = getCard(change.definitionId, resourceLanguage(language));
  const feature = card?.content.features.find(
    (item) => item.id === change.featureId,
  );
  const subject = [card?.content.name, feature?.name]
    .filter(Boolean)
    .join(" · ");
  const { state, before, after } = change;
  const numeric = (value: typeof before) =>
    value?.kind === "tokens" || value?.kind === "counter"
      ? value.value
      : value?.kind === "dicePool"
        ? value.remaining
        : undefined;
  const what = change.rollsDice
    ? t(restCopy.diceRolled, language)
    : state.kind === "usage"
      ? t(restCopy.useRefreshed, language)
      : state.kind === "toggle"
        ? t(
            after?.kind === "toggle" && after.value
              ? restCopy.begins
              : restCopy.ends,
            language,
          )
        : state.kind === "mode" || state.kind === "stepDie"
          ? t(restCopy.ends, language)
          : state.kind === "textNote"
            ? t(restCopy.noteCleared, language)
            : state.kind === "beastform"
              ? t(restCopy.formActions, language)
              : numeric(before) !== undefined && numeric(after) !== undefined
                ? `${cardLabeler(change.definitionId, language).state(change.featureId, state)} ${numeric(before)} → ${numeric(after)}`
                : t(restCopy.changes, language);
  return `${subject}: ${what}`;
}

function ChangeList({
  language,
  changes,
}: {
  language: Language;
  changes: readonly RestChange[];
}) {
  return (
    <ul className="mt-1.5 grid gap-1 text-sm text-bone">
      {changes.map((change, index) => (
        <li key={index} className="flex gap-2">
          <span aria-hidden="true" className="text-gold">
            ·
          </span>
          <span className="min-w-0 wrap-break-word">
            {describeChange(change, language)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function SessionView({
  language,
  character,
  cards,
  onSessionEvent,
}: ViewProps) {
  return (
    <div className="mt-3 grid gap-3">
      {SESSION_EVENTS.map(([event, label]) => {
        const { changes } = planSessionEvent({ character, cards, event });
        return (
          <section key={event} aria-live="polite" className={stepClass}>
            <h3 className={stepTitleClass}>{t(label, language)}</h3>
            {changes.length === 0 ? (
              <p className="mt-1.5 text-sm text-mist">
                {t(restCopy.sessionNothing, language)}
              </p>
            ) : (
              <ChangeList language={language} changes={changes} />
            )}
            <button
              type="button"
              onClick={() => onSessionEvent(event)}
              className={`mt-3 w-full ${primaryClass}`}
            >
              {t(label, language)}
            </button>
          </section>
        );
      })}
    </div>
  );
}

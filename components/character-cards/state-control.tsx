"use client";

import { useState } from "react";
import type { Language } from "@/lib/i18n-core";
import { t } from "@/lib/i18n-core";
import {
  resolveCardStateBounds,
  resolveCardStateDie,
  type CardStateOperation,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import type {
  CardFeatureDefinition,
  CardStateDefinition,
} from "@/lib/card-types";
import type { PlayerCharacterSheet } from "@/lib/player-character";
import { copy, humanize } from "@/components/character-cards/copy";
import { TraitsNeededNotice } from "@/components/character-cards/controls";

/** A state on a card: a full-width box in the card's readout style. */
const boxClass =
  "flex-[1_1_100%] rounded-[10px] border border-edge bg-field text-sm leading-[1.2] text-ash";
const rowClass = `${boxClass} flex min-h-[34px] items-center justify-between gap-2 py-1.5 pl-3 pr-2`;
const stepClass =
  "relative grid size-[30px] flex-none place-items-center rounded-full border border-gold-dim bg-transparent font-mono text-[15px] leading-none text-gold hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:opacity-35 pointer-coarse:after:absolute pointer-coarse:after:-inset-[7px] pointer-coarse:after:content-['']";
const fieldClass =
  "min-h-9 rounded-lg border border-edge bg-ink px-2 text-bone pointer-coarse:min-h-11 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright";
const smallButtonClass =
  "min-h-9 rounded-lg border border-gold-dim px-2.5 text-sm pointer-coarse:min-h-11 text-gold-bright hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:opacity-35";

type StateChange = (
  operation: CardStateOperation,
  value?: number | string | boolean | string[],
) => void;

function StoredResultsControl({
  language,
  label,
  die,
  values,
  unresolvedCharacterId,
  onChange,
}: {
  language: Language;
  label: string;
  die: number;
  values: readonly number[];
  /** Set when the capacity depends on unassigned Traits: adding waits for them. */
  unresolvedCharacterId?: string;
  onChange: StateChange;
}) {
  const [newValue, setNewValue] = useState(1);
  return (
    <div className={`${boxClass} px-3 py-2`}>
      <span>
        {label} · d{die}
      </span>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {values.length === 0 ? <span>—</span> : null}
        {values.map((stored, index) => (
          <span
            key={`${stored}-${index}`}
            className="flex min-h-9 items-center gap-1 rounded-lg border border-edge pl-2 pr-1 font-mono text-sm text-bone"
          >
            {stored}
            <button
              type="button"
              aria-label={`${t(copy.removeStored, language)} ${label} ${stored}`}
              onClick={() => onChange("spend", stored)}
              className="relative grid size-7 place-items-center rounded-full pointer-coarse:after:absolute pointer-coarse:after:-inset-2 pointer-coarse:after:content-[''] border border-gold-dim text-gold hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
            >
              ×
            </button>
          </span>
        ))}
        <label className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={die}
            value={newValue}
            aria-label={`${t(copy.addStored, language)} ${label}`}
            onChange={(event) =>
              setNewValue(
                Math.min(die, Math.max(1, Number(event.target.value) || 1)),
              )
            }
            className={`${fieldClass} w-16 font-mono`}
          />
          <button
            type="button"
            disabled={unresolvedCharacterId !== undefined}
            onClick={() => onChange("store", newValue)}
            className={smallButtonClass}
          >
            {t(copy.addStored, language)}
          </button>
        </label>
      </div>
      {unresolvedCharacterId !== undefined ? (
        <TraitsNeededNotice
          language={language}
          characterId={unresolvedCharacterId}
        />
      ) : null}
    </div>
  );
}

function MultiSelectControl({
  language,
  state,
  value,
  onChange,
}: {
  language: Language;
  state: Extract<CardStateDefinition, { kind: "multiSelect" }>;
  value: Extract<
    CharacterCardInstance["states"][string],
    { kind: "multiSelect" }
  >;
  onChange: StateChange;
}) {
  const [draft, setDraft] = useState<string[]>(value.values);
  const changed =
    draft.length !== value.values.length ||
    draft.some((option) => !value.values.includes(option));
  const toggle = (option: string) =>
    setDraft((current) =>
      current.includes(option)
        ? current.filter((item) => item !== option)
        : current.length < state.exact
          ? [...current, option]
          : current,
    );
  return (
    <fieldset className={`${boxClass} p-3`}>
      <legend className="px-1 text-xs text-ash">
        {state.label} · {draft.length}/{state.exact}
      </legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {state.options.map((option) => (
          <label
            key={option}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-[10px] border border-edge px-3 py-2 text-sm text-bone has-checked:border-gold has-checked:bg-gold/10"
          >
            <input
              type="checkbox"
              checked={draft.includes(option)}
              disabled={
                !draft.includes(option) && draft.length >= state.exact
              }
              onChange={() => toggle(option)}
            />
            {humanize(option)}
          </label>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!changed || draft.length !== state.exact}
          onClick={() => onChange("set", draft)}
          className="min-h-11 rounded-[10px] border border-gold bg-gold/14 px-3 py-2 text-sm text-gold-bright hover:bg-gold/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:opacity-35"
        >
          {t(copy.confirm, language)}
        </button>
        <button
          type="button"
          disabled={!changed}
          onClick={() => setDraft(value.values)}
          className="min-h-11 rounded-[10px] border border-gold-dim px-3 py-2 text-sm text-gold-bright hover:border-gold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:opacity-35"
        >
          {t(copy.cancel, language)}
        </button>
      </div>
    </fieldset>
  );
}

export function CardStateControl({
  language,
  character,
  cards,
  state,
  source,
  feature,
  value,
  usageLimit,
  readOnly,
  longRestWindowOpen,
  onChange,
}: {
  language: Language;
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  state: CardStateDefinition;
  source: CharacterCardInstance;
  feature: CardFeatureDefinition;
  value: CharacterCardInstance["states"][string] | undefined;
  usageLimit?: number;
  readOnly: boolean;
  longRestWindowOpen: boolean;
  onChange: StateChange;
}) {
  if (!value) return null;
  const bounds = resolveCardStateBounds(
    character,
    cards,
    source,
    feature,
    state,
  );
  if (readOnly) {
    const display =
      value.kind === "storedResults" || value.kind === "multiSelect"
        ? value.values.join(" · ") || "—"
        : value.kind === "dicePool"
          ? value.remaining
          : value.kind === "stepDie"
            ? value.face
            : value.kind === "usage"
              ? value.used
              : value.kind === "toggle"
                ? t(value.value ? copy.active : copy.inactive, language)
                : "value" in value
                ? value.value
                : "—";
    const die =
      state.kind === "dicePool" || state.kind === "stepDie"
        ? ` · d${resolveCardStateDie(state, character, cards)}`
        : "";
    return (
      <p className={`${boxClass} px-3 py-2`}>
        {state.label}
        {die}: {String(display)}
      </p>
    );
  }
  if (state.kind === "multiSelect" && value.kind === "multiSelect") {
    return (
      <MultiSelectControl
        language={language}
        state={state}
        value={value}
        onChange={onChange}
      />
    );
  }
  if (state.kind === "toggle" && value.kind === "toggle") {
    return (
      <button
        type="button"
        aria-pressed={value.value}
        onClick={() => onChange("set", !value.value)}
        className={`${rowClass} min-h-11 text-left hover:border-gold-dim focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright ${value.value ? "border-gold text-gold-bright" : ""}`}
      >
        <span>
        {state.label}:{" "}
        {value.value
          ? t(copy.active, language)
          : t(copy.inactive, language)}
        </span>
        <span
          aria-hidden="true"
          className={`grid h-5 w-9 flex-none items-center rounded-full border px-0.5 ${
            value.value ? "justify-end border-gold" : "justify-start border-edge"
          }`}
        >
          <span
            className={`size-3.5 rounded-full ${value.value ? "bg-gold" : "bg-pip-empty"}`}
          />
        </span>
      </button>
    );
  }
  if (state.kind === "mode" && value.kind === "mode") {
    return (
      <label className={`${boxClass} flex flex-col gap-1 px-3 py-2`}>
        {state.label}
        <select
          value={value.value}
          onChange={(event) => onChange("set", event.target.value)}
          className={`${fieldClass} min-h-11 w-full`}
        >
          {state.options.map((option) => (
            <option key={option} value={option}>
              {humanize(option)}
            </option>
          ))}
        </select>
      </label>
    );
  }
  if (state.kind === "selectedValue" && value.kind === "selectedValue") {
    const disabled =
      state.changeWindow === "longRest" && !longRestWindowOpen;
    const helpId = `${source.id}-${feature.id}-${state.id}-window-help`;
    return (
      <label className={`${boxClass} flex flex-col gap-1 px-3 py-2`}>
        {state.label}
        <input
          type="number"
          min={state.minimum}
          max={state.maximum}
          value={value.value}
          disabled={disabled}
          aria-describedby={disabled ? helpId : undefined}
          onChange={(event) =>
            onChange(
              "set",
              Math.min(
                state.maximum,
                Math.max(
                  state.minimum,
                  Number(event.target.value) || state.minimum,
                ),
              ),
            )
          }
          className={`${fieldClass} min-h-11 w-full font-mono disabled:cursor-not-allowed disabled:opacity-50`}
        />
        {disabled ? (
          <span id={helpId} className="block text-xs text-ash">
            {t(copy.longRestOnly, language)}
          </span>
        ) : null}
      </label>
    );
  }
  if (state.kind === "textNote" && value.kind === "textNote") {
    return (
      <label className={`${boxClass} flex flex-col gap-1 px-3 py-2`}>
        {state.label} · {value.value.length}/{state.maximumLength}
        <textarea
          value={value.value}
          maxLength={state.maximumLength}
          onChange={(event) => onChange("set", event.target.value)}
          className={`${fieldClass} min-h-16 w-full resize-y py-2 text-sm`}
        />
        {value.value ? (
          <button
            type="button"
            onClick={() => onChange("set", "")}
            className={`${smallButtonClass} self-start`}
          >
            {t(copy.clearNote, language)}
          </button>
        ) : null}
      </label>
    );
  }
  if (state.kind === "storedResults" && value.kind === "storedResults") {
    return (
      <StoredResultsControl
        language={language}
        label={state.label}
        die={state.die}
        values={value.values}
        unresolvedCharacterId={bounds.unresolved ? character.id : undefined}
        onChange={onChange}
      />
    );
  }
  if (state.kind === "usage" && value.kind === "usage") {
    const limit =
      usageLimit ??
      (state.limit.kind === "constant" ? state.limit.value : undefined);
    return (
      <div className={rowClass}>
        <span>
          {state.label}: {value.used}/{limit ?? "?"}{" "}
          {t(copy.used, language)}
        </span>
        <span className="flex flex-none gap-1">
          <button
            type="button"
            disabled={value.used === 0}
            aria-label={`${t(copy.decrease, language)} ${state.label}`}
            onClick={() => onChange("decrement")}
            className={stepClass}
          >
            −
          </button>
          <button
            type="button"
            disabled={limit !== undefined && value.used >= limit}
            aria-label={`${t(copy.increase, language)} ${state.label}`}
            onClick={() => onChange("increment")}
            className={stepClass}
          >
            +
          </button>
        </span>
      </div>
    );
  }

  const numeric =
    value.kind === "counter" || value.kind === "tokens"
      ? value.value
      : value.kind === "dicePool"
        ? value.remaining
        : value.kind === "stepDie"
          ? value.face
          : undefined;
  if (numeric === undefined) return null;
  const die =
    state.kind === "dicePool" || state.kind === "stepDie"
      ? ` · d${resolveCardStateDie(state, character, cards)}`
      : "";
  const noticeId = `${source.id}-${feature.id}-${state.id}-traits-needed`;
  return (
    <>
    <div className={rowClass}>
      <span>
        {state.label}
        {die}: {numeric}
        {bounds.maximum !== undefined ? ` / ${bounds.maximum}` : ""}
      </span>
      <span className="flex flex-none gap-1">
        <button
          type="button"
          disabled={
            bounds.minimum !== undefined && numeric <= bounds.minimum
          }
          aria-label={`${t(copy.decrease, language)} ${state.label}`}
          onClick={() => onChange("decrement")}
          className={stepClass}
        >
          −
        </button>
        <button
          type="button"
          disabled={
            bounds.unresolved ||
            (bounds.maximum !== undefined && numeric >= bounds.maximum)
          }
          aria-describedby={bounds.unresolved ? noticeId : undefined}
          aria-label={`${t(copy.increase, language)} ${state.label}`}
          onClick={() =>
            onChange(state.kind === "stepDie" ? "advance" : "increment")
          }
          className={stepClass}
        >
          +
        </button>
      </span>
    </div>
    {bounds.unresolved ? (
      <TraitsNeededNotice
        language={language}
        characterId={character.id}
        id={noticeId}
      />
    ) : null}
    </>
  );
}

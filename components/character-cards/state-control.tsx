"use client";

import { useState } from "react";
import type { Language } from "@/lib/i18n-core";
import { t } from "@/lib/i18n-core";
import { cardLabeler } from "@/lib/card-labeler";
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
import { copy } from "@/components/character-cards/copy";
import { switchPositions, type FeatureOptionChoice } from "@/lib/card-switches";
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

/**
 * A bounded choice the player confirms as a whole: tick options up to the
 * largest allowed count, then confirm or cancel. The stored value does not
 * change until confirmation, and it can always be corrected afterwards.
 */
function BoundedChoiceControl({
  language,
  label,
  options,
  counts,
  selected,
  hint,
  empty,
  onChange,
}: {
  language: Language;
  label: string;
  options: readonly { id: string; label: string }[];
  /** Numbers of options that make a complete choice. */
  counts: readonly number[];
  selected: readonly string[];
  /** What the current draft grants, shown under the options. */
  hint?: (draft: readonly string[]) => string | undefined;
  /** Shown instead of the options when there is nothing to choose from. */
  empty?: string;
  onChange: StateChange;
}) {
  const [draft, setDraft] = useState<string[]>([...selected]);
  const maximum = Math.max(...counts);
  const changed =
    draft.length !== selected.length ||
    draft.some((option) => !selected.includes(option));
  const toggle = (option: string) =>
    setDraft((current) =>
      current.includes(option)
        ? current.filter((item) => item !== option)
        : current.length < maximum
          ? [...current, option]
          : current,
    );
  const note = hint?.(draft);
  return (
    <fieldset className={`${boxClass} p-3`}>
      <legend className="px-1 text-xs text-ash">
        {label} · {draft.length}/{maximum}
      </legend>
      {options.length === 0 && empty ? (
        <p className="text-sm text-mist">{empty}</p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {options.map((option) => (
            <label
              key={option.id}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-[10px] border border-edge px-3 py-2 text-sm text-bone has-checked:border-gold has-checked:bg-gold/10"
            >
              <input
                type="checkbox"
                checked={draft.includes(option.id)}
                disabled={!draft.includes(option.id) && draft.length >= maximum}
                onChange={() => toggle(option.id)}
              />
              <span className="min-w-0 wrap-break-word">{option.label}</span>
            </label>
          ))}
        </div>
      )}
      {note ? (
        <p role="status" className="mt-2 text-sm text-ash">
          {note}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!changed || !counts.includes(draft.length)}
          onClick={() => onChange("set", draft)}
          className="min-h-11 rounded-[10px] border border-gold bg-gold/14 px-3 py-2 text-sm text-gold-bright hover:bg-gold/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:opacity-35"
        >
          {t(copy.confirm, language)}
        </button>
        <button
          type="button"
          disabled={!changed}
          onClick={() => setDraft([...selected])}
          className="min-h-11 rounded-[10px] border border-gold-dim px-3 py-2 text-sm text-gold-bright hover:border-gold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:opacity-35"
        >
          {t(copy.cancel, language)}
        </button>
      </div>
    </fieldset>
  );
}

/** "Stealth +3 · Lore +3": the chosen Experiences with the bonus each gets. */
export function experienceBonusSummary(
  state: Extract<CardStateDefinition, { kind: "experienceBonus" }>,
  experienceIds: readonly string[],
  character: PlayerCharacterSheet,
): string {
  const chosen = character.experiences.filter((experience) =>
    experienceIds.includes(experience.id),
  );
  const bonus = state.tiers.find(
    (tier) => tier.count === experienceIds.length,
  )?.bonus;
  return bonus === undefined
    ? ""
    : chosen.map((experience) => `${experience.name} +${bonus}`).join(" · ");
}

export const usePeriodCopy = {
  rest: copy.usePerRest,
  shortRest: copy.usePerShortRest,
  longRest: copy.usePerLongRest,
  session: copy.usePerSession,
  manual: copy.useManual,
} as const;

/** More boxes than this and the use falls back to its counter row. */
const MAX_USE_BOXES = 6;

/**
 * A limited use as check boxes with the window that refreshes it ("Per long
 * rest"). One box per use: a checked box is a spent use. The player ticks and
 * unticks them freely within the limit; a rest or session event clears them.
 * It sits at the top right of its card, out of the list of controls.
 */
export function CardUseMarks({
  language,
  label,
  showLabel,
  showPeriod = true,
  refresh,
  used,
  limit,
  readOnly,
  onChange,
}: {
  language: Language;
  label: string;
  /** Name the use beside its window: needed when a card has several. */
  showLabel: boolean;
  /** Off when the card states the shared window once, above its uses. */
  showPeriod?: boolean;
  refresh: keyof typeof usePeriodCopy;
  used: number;
  limit: number;
  readOnly: boolean;
  onChange: StateChange;
}) {
  const period = t(usePeriodCopy[refresh], language);
  return (
    <div
      role="group"
      aria-label={`${label} · ${period}`}
      data-card-use
      className="flex min-w-0 items-center justify-end gap-2"
    >
      <span className="min-w-0 text-right font-display text-[10px] font-bold uppercase leading-tight tracking-[0.12em] text-gold">
        {showLabel ? (
          <span className="text-ash">
            {label}
            {showPeriod ? " · " : ""}
          </span>
        ) : null}
        {showPeriod ? period : null}
      </span>
      <span className="flex flex-none gap-1.5">
        {Array.from({ length: limit }, (_, index) => {
          const checked = index < used;
          return (
            <button
              key={index}
              type="button"
              role="checkbox"
              aria-checked={checked}
              disabled={readOnly}
              aria-label={t(copy.useMark, language)
                .replace("{label}", label)
                .replace("{n}", String(index + 1))
                .replace("{total}", String(limit))}
              // Ticking a box spends up to it; unticking frees it and the rest.
              onClick={() => onChange("set", checked ? index : index + 1)}
              className={`relative grid size-5 place-items-center rounded-[5px] border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:after:absolute pointer-coarse:after:-inset-3 pointer-coarse:after:content-[''] ${
                checked
                  ? "border-gold bg-gold"
                  : "border-gold-dim bg-transparent hover:border-gold"
              }`}
            />
          );
        })}
      </span>
    </div>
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
  activation,
  optionChoice,
  optionActivation,
  showUseLabel,
  showUsePeriod,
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
  /**
   * For a two-position state whose "on" runs an action: its fixed cost as
   * text, why it cannot run now, and the call that runs it.
   */
  activation?: { cost?: string; disabledReason?: string; onActivate: () => void };
  /** Set when the state is offered as check boxes in place of its buttons. */
  optionChoice?: FeatureOptionChoice;
  /** For a state shown as check boxes: the same, by option that runs an action. */
  optionActivation?: Record<
    string,
    { cost?: string; disabledReason?: string; onActivate: () => void }
  >;
  /** For a limited use: name it beside its window (a card with several). */
  showUseLabel?: boolean;
  /** For a limited use: off when the card states the shared window once. */
  showUsePeriod?: boolean;
  onChange: StateChange;
}) {
  if (!value) return null;
  // Labels follow the language the card is served in.
  const labels = cardLabeler(source, language);
  const stateLabel = labels.state(feature.id, state);
  const optionLabel = (option: string) => labels.option(feature.id, state.id, option);
  const bounds = resolveCardStateBounds(
    character,
    cards,
    source,
    feature,
    state,
  );
  if (state.kind === "usage" && value.kind === "usage") {
    const limit =
      usageLimit ??
      (state.limit.kind === "constant" ? state.limit.value : undefined);
    if (limit !== undefined && limit >= 1 && limit <= MAX_USE_BOXES) {
      return (
        <CardUseMarks
          language={language}
          label={stateLabel}
          showLabel={showUseLabel ?? true}
          showPeriod={showUsePeriod ?? true}
          refresh={state.refresh}
          used={Math.min(value.used, limit)}
          limit={limit}
          readOnly={readOnly}
          onChange={onChange}
        />
      );
    }
  }
  if (readOnly) {
    const display =
      value.kind === "storedResults" || value.kind === "multiSelect"
        ? value.values.join(" · ") || "—"
        : value.kind === "experienceBonus"
          ? (state.kind === "experienceBonus"
              ? experienceBonusSummary(state, value.experienceIds, character)
              : "") || "—"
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
        {stateLabel}
        {die}: {String(display)}
      </p>
    );
  }
  if (state.kind === "multiSelect" && value.kind === "multiSelect") {
    return (
      <BoundedChoiceControl
        language={language}
        label={stateLabel}
        options={state.options.map((id) => ({ id, label: optionLabel(id) }))}
        counts={[state.exact]}
        selected={value.values}
        onChange={onChange}
      />
    );
  }
  if (state.kind === "experienceBonus" && value.kind === "experienceBonus") {
    const owned = new Set(character.experiences.map((experience) => experience.id));
    return (
      <BoundedChoiceControl
        language={language}
        label={stateLabel}
        options={character.experiences.map((experience) => ({
          id: experience.id,
          label: experience.name,
        }))}
        counts={state.tiers.map((tier) => tier.count)}
        // An Experience removed since the choice no longer counts.
        selected={value.experienceIds.filter((id) => owned.has(id))}
        hint={(draft) =>
          experienceBonusSummary(state, draft, character) ||
          state.tiers
            .map((tier) =>
              t(copy.experienceBonusTier, language)
                .replace("{count}", String(tier.count))
                .replace("{bonus}", String(tier.bonus)),
            )
            .join(" · ")
        }
        empty={t(copy.experienceBonusNone, language)}
        onChange={onChange}
      />
    );
  }
  const positions = switchPositions(state);
  if (
    positions &&
    (value.kind === "toggle" || value.kind === "mode")
  ) {
    const isOn = value.value === positions.on;
    // Turning it on runs its action when it has one; off is a plain change.
    const blocked = !isOn ? activation?.disabledReason : undefined;
    const reasonId = `${source.id}-${feature.id}-${state.id}-switch-reason`;
    return (
      <div className="flex flex-[1_1_100%] flex-col gap-1">
        <button
          type="button"
          role="switch"
          aria-checked={isOn}
          aria-disabled={blocked ? true : undefined}
          aria-describedby={blocked ? reasonId : undefined}
          data-card-switch={state.id}
          onClick={() => {
            if (blocked) return;
            if (!isOn && activation) activation.onActivate();
            else onChange("set", isOn ? positions.off : positions.on);
          }}
          className={`${rowClass} min-h-11 text-left hover:border-gold-dim focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright aria-disabled:opacity-40 aria-disabled:hover:border-edge ${isOn ? "border-gold text-gold-bright" : ""}`}
        >
          <span className="min-w-0 wrap-break-word">
            {stateLabel}
            {!isOn && activation?.cost ? (
              <span className="text-gold"> · {activation.cost}</span>
            ) : null}
          </span>
          <span className="flex flex-none items-center gap-2">
            <span aria-hidden="true" className="text-xs text-mist">
              {t(isOn ? copy.active : copy.inactive, language)}
            </span>
            <span
              aria-hidden="true"
              className={`grid h-5 w-9 flex-none items-center rounded-full border px-0.5 ${
                isOn ? "justify-end border-gold" : "justify-start border-edge"
              }`}
            >
              <span
                className={`size-3.5 rounded-full ${isOn ? "bg-gold" : "bg-pip-empty"}`}
              />
            </span>
          </span>
        </button>
        {blocked ? (
          <p id={reasonId} className="px-1 text-sm text-ash">
            {blocked}
          </p>
        ) : null}
      </div>
    );
  }
  const choice = optionChoice
    ? {
        empty: optionChoice.empty,
        options: optionChoice.options.map((option) => option.value),
      }
    : undefined;
  if (choice && state.kind === "mode" && value.kind === "mode") {
    // One row of check boxes: one stays on, another replaces it, and the one
    // that is on clears the choice when the state has an empty position.
    const costs = choice.options.map(
      (option) => optionActivation?.[option]?.cost,
    );
    const sharedCost =
      costs[0] !== undefined && costs.every((cost) => cost === costs[0])
        ? costs[0]
        : undefined;
    const reasons = [
      ...new Set(
        choice.options.flatMap((option) =>
          option !== value.value && optionActivation?.[option]?.disabledReason
            ? [optionActivation[option].disabledReason as string]
            : [],
        ),
      ),
    ];
    const reasonId = `${source.id}-${feature.id}-${state.id}-option-reason`;
    return (
      <div
        role="group"
        aria-label={stateLabel}
        data-card-options={state.id}
        className={`${boxClass} flex flex-[1_1_100%] flex-col gap-1.5 px-3 py-2`}
      >
        <span>
          {stateLabel}
          {sharedCost ? <span className="text-gold"> · {sharedCost}</span> : null}
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {choice.options.map((option) => {
            const selected = value.value === option;
            const run = optionActivation?.[option];
            const blocked = !selected ? run?.disabledReason : undefined;
            const fixed = selected && choice.empty === undefined;
            return (
              <button
                key={option}
                type="button"
                role="checkbox"
                aria-checked={selected}
                aria-disabled={blocked ? true : undefined}
                aria-describedby={blocked ? reasonId : undefined}
                data-card-option={option}
                onClick={() => {
                  if (blocked || fixed) return;
                  if (selected) onChange("set", choice.empty as string);
                  else if (run) run.onActivate();
                  else onChange("set", option);
                }}
                className={`flex min-h-9 min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-sm pointer-coarse:min-h-11 hover:border-gold-dim focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright aria-disabled:opacity-40 aria-disabled:hover:border-edge ${
                  selected
                    ? "border-gold bg-gold/10 text-gold-bright"
                    : "border-edge text-bone"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`grid size-3.5 flex-none place-items-center rounded-[3px] border text-[10px] leading-none ${
                    selected ? "border-gold bg-gold text-ink" : "border-gold-dim"
                  }`}
                >
                  {selected ? "✓" : ""}
                </span>
                <span className="whitespace-nowrap">
                  {optionLabel(option)}
                  {!selected && run?.cost && !sharedCost ? (
                    <span className="text-gold"> · {run.cost}</span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
        {reasons.length > 0 ? (
          <p id={reasonId} className="text-sm text-ash">
            {reasons.join(" ")}
          </p>
        ) : null}
      </div>
    );
  }
  if (state.kind === "mode" && value.kind === "mode") {
    return (
      <label className={`${boxClass} flex flex-col gap-1 px-3 py-2`}>
        {stateLabel}
        <select
          value={value.value}
          onChange={(event) => onChange("set", event.target.value)}
          className={`${fieldClass} min-h-11 w-full`}
        >
          {state.options.map((option) => (
            <option key={option} value={option}>
              {optionLabel(option)}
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
        {stateLabel}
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
        {stateLabel} · {value.value.length}/{state.maximumLength}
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
        label={stateLabel}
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
          {stateLabel}: {value.used}/{limit ?? "?"}{" "}
          {t(copy.used, language)}
        </span>
        <span className="flex flex-none gap-1">
          <button
            type="button"
            disabled={value.used === 0}
            aria-label={`${t(copy.decrease, language)} ${stateLabel}`}
            onClick={() => onChange("decrement")}
            className={stepClass}
          >
            −
          </button>
          <button
            type="button"
            disabled={limit !== undefined && value.used >= limit}
            aria-label={`${t(copy.increase, language)} ${stateLabel}`}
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
        {stateLabel}
        {die}: {numeric}
        {bounds.maximum !== undefined ? ` / ${bounds.maximum}` : ""}
      </span>
      <span className="flex flex-none gap-1">
        <button
          type="button"
          disabled={
            bounds.minimum !== undefined && numeric <= bounds.minimum
          }
          aria-label={`${t(copy.decrease, language)} ${stateLabel}`}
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
          aria-label={`${t(copy.increase, language)} ${stateLabel}`}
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

"use client";

import { useState } from "react";
import { t, type Language } from "@/lib/i18n-core";
import { playerConditionLabel } from "@/lib/card-ui";
import {
  PLAYER_CONDITION_KEYS,
  setPlayerCondition,
  type PlayerConditionKey,
} from "@/lib/player-conditions";
import { FloatingModule } from "@/components/ui/floating-module";
import { copy } from "@/components/player-character-sheet/copy";

const actionClass =
  "min-h-11 rounded-[10px] border px-4 text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright";

/**
 * The character's own conditions: a block that lists them, dim while off and
 * lit while on, and opens a module where the player switches each one. A
 * change applies when it is saved.
 */
export function ConditionsBlock({
  language,
  conditions,
  onChange,
  fluid = false,
}: {
  language: Language;
  conditions: readonly PlayerConditionKey[];
  onChange: (next: PlayerConditionKey[]) => void;
  /** Fills its grid cell instead of the fixed width. */
  fluid?: boolean;
}) {
  const [draft, setDraft] = useState<PlayerConditionKey[] | null>(null);
  const active = PLAYER_CONDITION_KEYS.filter((key) => conditions.includes(key));
  const summary =
    active.length > 0
      ? active.map((key) => t(playerConditionLabel[key], language)).join(", ")
      : t(copy.noConditions, language);
  return (
    <>
      <button
        type="button"
        data-conditions-block
        aria-haspopup="dialog"
        aria-label={`${t(copy.conditions, language)}: ${summary}`}
        onClick={() => setDraft([...conditions])}
        // On a phone it is its own row over the tiles, so no name is cut.
        className={`flex rounded-[10px] border bg-field px-2 py-1.5 text-left hover:border-gold-dim focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright ${
          active.length > 0 ? "border-gold" : "border-edge"
        } ${
          fluid
            ? "col-span-full min-h-11 min-w-0 flex-row flex-wrap items-center justify-around gap-x-3 gap-y-1"
            : "min-h-[84px] w-[112px] flex-none flex-col justify-center gap-1"
        }`}
      >
        {PLAYER_CONDITION_KEYS.map((key) => {
          const on = conditions.includes(key);
          return (
            <span
              key={key}
              data-condition={key}
              data-on={on ? "true" : "false"}
              className={`flex min-w-0 items-center gap-1.5 font-display font-bold uppercase leading-[1.15] tracking-[0.08em] ${
                fluid ? "text-[11px]" : "text-[9.5px]"
              } ${
                on ? "text-gold-bright" : "text-mist/70"
              }`}
            >
              <span
                aria-hidden="true"
                className={`size-1.5 flex-none rotate-45 border ${
                  on ? "border-gold-bright bg-gold-bright" : "border-mist/60"
                }`}
              />
              <span className="min-w-0 truncate">
                {t(playerConditionLabel[key], language)}
              </span>
            </span>
          );
        })}
      </button>
      {draft ? (
        <FloatingModule
          title={t(copy.conditions, language)}
          closeLabel={t(copy.closeConditions, language)}
          onClose={() => setDraft(null)}
        >
          <div className="flex flex-col gap-2">
            {PLAYER_CONDITION_KEYS.map((key) => {
              const on = draft.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  role="switch"
                  aria-checked={on}
                  data-condition-switch={key}
                  onClick={() => setDraft(setPlayerCondition(draft, key, !on))}
                  className={`flex min-h-11 items-center justify-between gap-3 rounded-[10px] border bg-field px-3 text-left text-[15px] hover:border-gold-dim focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright ${
                    on ? "border-gold text-gold-bright" : "border-edge text-bone"
                  }`}
                >
                  <span className="min-w-0 wrap-break-word">
                    {t(playerConditionLabel[key], language)}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`relative h-5 w-9 flex-none rounded-full border transition-colors ${
                      on ? "border-gold bg-gold/30" : "border-edge bg-card"
                    }`}
                  >
                    <span
                      className={`absolute top-1/2 size-3.5 -translate-y-1/2 rounded-full transition-[left] ${
                        on ? "left-[18px] bg-gold-bright" : "left-0.5 bg-mist"
                      }`}
                    />
                  </span>
                </button>
              );
            })}
            <div className="mt-2 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setDraft(null)}
                className={`${actionClass} border-edge text-bone hover:border-gold-dim`}
              >
                {t(copy.cancel, language)}
              </button>
              <button
                type="button"
                data-conditions-save
                onClick={() => {
                  onChange(draft);
                  setDraft(null);
                }}
                className={`${actionClass} border-gold bg-gold/14 text-gold-bright hover:bg-gold/25`}
              >
                {t(copy.saveConditions, language)}
              </button>
            </div>
          </div>
        </FloatingModule>
      ) : null}
    </>
  );
}

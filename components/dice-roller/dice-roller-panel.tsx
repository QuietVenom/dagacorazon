"use client";

import { Fragment } from "react";
import { DiceIcon } from "@/components/icons";
import {
  rollNeedsChoice,
  type DiceRollerController,
} from "@/components/dice-roller/use-dice-roller-controller";
import { traitCopy } from "@/components/player-character-sheet/copy";
import { spellcastAttackLabel } from "@/lib/game-terms";
import { t, ui, useLanguage, type LocalizedText } from "@/lib/i18n";
import { DIE_SIDES } from "@/lib/dice";
import { rollEdgesFor, type RollEdgePosition } from "@/lib/roll-bonuses";
import { isDualityRequest } from "@/lib/sheet-rolls";
import {
  isDualityPool,
  activeDiceSides,
  poolDiceCount,
} from "@/lib/dice-roller/planning";

const texts = {
  damage: { en: "Damage", es: "Daño", pt: "Dano" },
  roll: { en: "Roll", es: "Tirar", pt: "Rolar" },
  clear: { en: "Clear", es: "Limpiar", pt: "Limpar" },
  modifier: { en: "Mod", es: "Mod", pt: "Mod" },
  emptyPool: {
    en: "Tap the dice to make your roll",
    es: "Toca los dados para armar tu tirada",
    pt: "Toque os dados para montar sua rolagem",
  },
  removeOne: { en: "Remove one", es: "Quitar uno", pt: "Remover um" },
  preparing: {
    en: "Preparing visual dice…",
    es: "Preparando dados visuales…",
    pt: "Preparando dados visuais…",
  },
  rolling: {
    en: "Rolling dice…",
    es: "Tirando dados…",
    pt: "Rolando dados…",
  },
  visualFallback: {
    en: "Visual dice were unavailable. The roll completed without animation.",
    es: "Los dados visuales no estuvieron disponibles. La tirada se completó sin animación.",
    pt: "Os dados visuais não estavam disponíveis. A rolagem foi concluída sem animação.",
  },
  sourceDetached: {
    en: "The edited roll is now manual.",
    es: "La tirada editada ahora es manual.",
    pt: "A rolagem editada agora é manual.",
  },
  spellcastSource: {
    en: "Spellcast source",
    es: "Fuente de conjuro",
    pt: "Fonte de conjuração",
  },
  chooseSpellcastSource: {
    en: "Choose a Foundation for this roll",
    es: "Elige una Foundation para esta tirada",
    pt: "Escolha uma Foundation para esta rolagem",
  },
  traitChoice: { en: "Trait", es: "Atributo", pt: "Atributo" },
  chooseTrait: {
    en: "Choose the trait for this roll",
    es: "Elige el atributo para esta tirada",
    pt: "Escolha o atributo para esta rolagem",
  },
  recommended: {
    en: "Recommended",
    es: "Recomendada",
    pt: "Recomendada",
  },
  edge: {
    en: "Advantage or disadvantage",
    es: "Ventaja o desventaja",
    pt: "Vantagem ou desvantagem",
  },
  edgeNone: { en: "None", es: "Ninguna", pt: "Nenhuma" },
  edgeAdvantage: { en: "Advantage", es: "Ventaja", pt: "Vantagem" },
  edgeDisadvantage: { en: "Disadvantage", es: "Desventaja", pt: "Desvantagem" },
  edgeIgnored: {
    en: "ignores disadvantage",
    es: "ignora la desventaja",
    pt: "ignora a desvantagem",
  },
  edgeWaiting: {
    en: "Waiting for a roll: tap a trait or an attack.",
    es: "Esperando una tirada: toca un atributo o un ataque.",
    pt: "Aguardando uma rolagem: toque um atributo ou um ataque.",
  },
  cancelRoll: {
    en: "Cancel roll",
    es: "Cancelar tirada",
    pt: "Cancelar rolagem",
  },
} satisfies Record<string, LocalizedText>;

const EDGE_POSITIONS: ReadonlyArray<{
  value: RollEdgePosition;
  text: keyof typeof texts;
}> = [
  { value: "none", text: "edgeNone" },
  { value: "advantage", text: "edgeAdvantage" },
  { value: "disadvantage", text: "edgeDisadvantage" },
];

/** The d6 of a Duality Roll as it reads in a sum: `+ d6` or `− d6`. */
function edgeSign(edge: "advantage" | "disadvantage"): string {
  return edge === "advantage" ? "+" : "−";
}

export function DiceRollerPanel({
  controller,
}: {
  controller: DiceRollerController;
}) {
  const { language } = useLanguage();
  const {
    isOpen,
    rulerLifted,
    draft,
    result,
    sourceDetached,
    fallbackNotice,
    isBusy,
    activeVisualThrow,
  } = controller;
  const totalDice = poolDiceCount(draft.pool);
  const cardRequest =
    draft.purpose.kind === "card" ? draft.purpose.request : null;
  const requiresSpellcastSource = cardRequest ? rollNeedsChoice(cardRequest) : false;
  // Advantage and disadvantage belong to a Duality Roll: the prepared one, or
  // the one the Duality button makes. A damage or feature roll offers none.
  const preparedDuality = cardRequest ? isDualityRequest(cardRequest) : false;
  // By hand that is the two d12, or no dice yet (the Duality button's roll).
  const manualDuality =
    draft.purpose.kind === "manual" && isDualityPool(draft.pool);
  const offersEdge =
    preparedDuality ||
    manualDuality ||
    (draft.purpose.kind === "manual" && totalDice === 0);
  const edgeSources = preparedDuality
    ? rollEdgesFor(cardRequest?.edges, cardRequest?.trait)
    : [];
  // A Spellcast Roll that is also an Attack Roll says so.
  const rollKind =
    cardRequest?.rollType === "spellcast" && cardRequest.attack
      ? t(spellcastAttackLabel, language)
      : null;

  return (
    <div
      data-dice-roller
      // While open it sits above floating dialogs, so a roll asked for from
      // one (the rest module) can be made without closing it.
      className={`fixed right-5 transition-[bottom] ${isOpen ? "z-[75]" : "z-50"} ${
        rulerLifted
          ? "bottom-[calc(7rem+env(safe-area-inset-bottom))]"
          : "bottom-[calc(1.25rem+env(safe-area-inset-bottom))]"
      }`}
    >
      {isOpen && (
        <div className="absolute right-0 bottom-16 w-[min(17rem,calc(100vw-2.5rem))] rounded-card border border-edge bg-card p-4 shadow-2xl shadow-black/60">
          <h4 className="mb-3 text-center font-display text-xs font-semibold tracking-wider text-gold uppercase">
            {t(ui.rollDice, language)}
          </h4>

          {cardRequest && (
            <p className="mb-3 rounded-md border border-gold-dim bg-gold/5 px-2 py-1.5 text-center text-[10px] text-gold">
              {cardRequest.label ??
                `${cardRequest.source.definitionId} · ${cardRequest.source.featureId}`}
              {rollKind ? (
                <span data-roll-kind className="block text-gold-bright">
                  {rollKind}
                </span>
              ) : null}
              {cardRequest.bonuses?.map((bonus, index) => (
                <span
                  key={`${bonus.id}-${index}`}
                  data-roll-bonus
                  className="block text-gold-bright"
                >
                  {bonus.label} {bonus.value >= 0 ? "+" : "−"}
                  {Math.abs(bonus.value)}
                </span>
              ))}
            </p>
          )}
          {cardRequest?.spellcastSources &&
            cardRequest.spellcastSources.length > 1 && (
              <fieldset className="mb-3 rounded-md border border-edge p-2">
                <legend className="px-1 font-display text-[10px] font-semibold tracking-wider text-gold uppercase">
                  {t(texts.spellcastSource, language)}
                </legend>
                <p className="mb-2 text-[10px] text-mist">
                  {t(texts.chooseSpellcastSource, language)}
                </p>
                <div className="grid gap-1.5">
                  {cardRequest.spellcastSources.map((source) => (
                    <label
                      key={source.instanceId}
                      className="flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded border border-edge px-2 py-1.5 text-xs text-bone has-checked:border-gold"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`spellcast-source-${cardRequest.id}`}
                          value={source.instanceId}
                          checked={
                            cardRequest.selectedSpellcastSource?.instanceId ===
                            source.instanceId
                          }
                          onChange={() =>
                            controller.selectSpellcastSource(source.instanceId)
                          }
                        />
                        <span>
                          {source.label ?? source.definitionId} · {source.trait} {source.value >= 0 ? "+" : ""}
                          {source.value}
                        </span>
                      </span>
                      {source.recommended ? (
                        <span className="text-[9px] font-bold text-gold uppercase">
                          {t(texts.recommended, language)}
                        </span>
                      ) : null}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          {cardRequest?.traitChoices && cardRequest.traitChoices.length > 0 && (
            <fieldset
              data-trait-choice
              className="mb-3 rounded-md border border-edge p-2"
            >
              <legend className="px-1 font-display text-[10px] font-semibold tracking-wider text-gold uppercase">
                {t(texts.traitChoice, language)}
              </legend>
              <p className="mb-2 text-[10px] text-mist">
                {t(texts.chooseTrait, language)}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {cardRequest.traitChoices.map((choice) => (
                  <label
                    key={choice.trait}
                    className="flex min-h-11 cursor-pointer items-center gap-2 rounded border border-edge px-2 py-1.5 text-xs text-bone has-checked:border-gold"
                  >
                    <input
                      type="radio"
                      name={`trait-choice-${cardRequest.id}`}
                      value={choice.trait}
                      checked={cardRequest.selectedTraitChoice?.trait === choice.trait}
                      onChange={() => controller.selectTraitChoice(choice.trait)}
                    />
                    <span>
                      {t(traitCopy[choice.trait].label, language)}{" "}
                      {choice.value >= 0 ? "+" : "−"}
                      {Math.abs(choice.value)}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {offersEdge && (
            <fieldset
              data-roll-edge={draft.edge}
              className="mb-3 rounded-md border border-edge p-2"
            >
              <legend className="px-1 font-display text-[10px] font-semibold tracking-wider text-gold uppercase">
                {t(texts.edge, language)}
              </legend>
              <div className="grid grid-cols-3 gap-1">
                {EDGE_POSITIONS.map((position) => (
                  <label
                    key={position.value}
                    className="flex min-h-11 cursor-pointer items-center justify-center rounded border border-edge px-1 text-center text-[10px] leading-tight font-semibold text-mist has-checked:border-gold has-checked:bg-gold/10 has-checked:text-bone has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold"
                  >
                    <input
                      type="radio"
                      name="dice-roll-edge"
                      value={position.value}
                      checked={draft.edge === position.value}
                      onChange={() => controller.setEdge(position.value)}
                      className="sr-only"
                    />
                    {t(texts[position.text], language)}
                  </label>
                ))}
              </div>
              {edgeSources.map((source, index) => (
                <p
                  key={`${source.id}-${index}`}
                  data-roll-edge-source={source.edge}
                  className="mt-1.5 text-[10px] text-mist"
                >
                  <span className="text-bone">{source.label}</span>:{" "}
                  {t(
                    source.edge === "advantage"
                      ? texts.edgeAdvantage
                      : source.edge === "disadvantage"
                        ? texts.edgeDisadvantage
                        : texts.edgeIgnored,
                    language,
                  ).toLowerCase()}
                </p>
              ))}
              {cardRequest?.bonusOnly && (cardRequest.edges?.length ?? 0) > 0 ? (
                <p data-roll-edge-waiting className="mt-1.5 text-[10px] text-gold">
                  {t(texts.edgeWaiting, language)}
                </p>
              ) : null}
            </fieldset>
          )}
          {sourceDetached && !cardRequest && (
            <p
              className="mb-3 text-center text-[10px] text-mist"
              aria-live="polite"
            >
              {t(texts.sourceDetached, language)}
            </p>
          )}

          <button
            type="button"
            onClick={() =>
              controller.rollDuality(
                t(ui.hope, language),
                t(ui.fear, language),
              )
            }
            disabled={isBusy}
            className="w-full rounded-md border border-fear/40 bg-linear-to-r from-gold/15 to-fear/20 px-3 py-2 font-display text-xs font-bold tracking-wider text-bone uppercase transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
          >
            ✦ {t(ui.duality, language)} 2d12
          </button>

          <div className="my-3 border-t border-edge" />

          <div className="grid grid-cols-3 gap-1.5">
            {DIE_SIDES.map((sides) => {
              const count = draft.pool[sides] ?? 0;
              return (
                <button
                  key={sides}
                  type="button"
                  onClick={() => controller.addDie(sides)}
                  className="relative rounded-md border border-edge bg-ink px-2 py-1.5 font-mono text-xs text-bone transition-colors hover:border-gold-dim hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  d{sides}
                  {count > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 font-sans text-[10px] font-bold text-abyss">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex min-h-7.5 flex-wrap items-center justify-center gap-1 rounded-md border border-edge bg-ink/50 px-2 py-1.5 font-mono text-[11px] text-bone">
            {totalDice === 0 ? (
              <span className="text-center text-[10px] text-mist">
                {t(texts.emptyPool, language)}
              </span>
            ) : (
              <>
                {activeDiceSides(draft.pool).map((sides, index) => (
                  <Fragment key={sides}>
                    {index > 0 && <span className="text-mist">+</span>}
                    <button
                      type="button"
                      onClick={() => controller.removeDie(sides)}
                      title={t(texts.removeOne, language)}
                      className="rounded border border-edge bg-ink px-1.5 py-0.5 transition-colors hover:border-fear/50 hover:text-fear focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                    >
                      {draft.pool[sides]}d{sides}
                    </button>
                  </Fragment>
                ))}
                {draft.modifier > 0 && (
                  <span className="text-mist">
                    + <span className="text-bone">{draft.modifier}</span>
                  </span>
                )}
                {draft.modifier < 0 && (
                  <span className="text-mist">
                    −{" "}
                    <span className="text-bone">
                      {Math.abs(draft.modifier)}
                    </span>
                  </span>
                )}
                {(preparedDuality || manualDuality) && draft.edge !== "none" && (
                  <span data-roll-edge-die className="text-mist">
                    {edgeSign(draft.edge)} <span className="text-bone">1d6</span>
                  </span>
                )}
              </>
            )}
          </div>

          <div className="mt-2 flex items-center justify-center gap-2">
            <label
              htmlFor="dice-modifier"
              className="font-display text-[10px] font-semibold tracking-wider text-mist uppercase"
            >
              {t(texts.modifier, language)}
            </label>
            <div className="flex items-center overflow-hidden rounded-md border border-edge">
              <button
                type="button"
                aria-label="−"
                onClick={() =>
                  controller.setModifier(draft.modifier - 1)
                }
                className="px-2 py-0.5 text-mist transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                −
              </button>
              <input
                id="dice-modifier"
                type="number"
                min={-99}
                max={99}
                value={draft.modifier}
                onChange={(event) => {
                  const value = Number.parseInt(event.target.value, 10);
                  controller.setModifier(Number.isNaN(value) ? 0 : value);
                }}
                className="w-10 bg-transparent text-center font-mono text-sm font-bold text-bone outline-none focus-visible:ring-2 focus-visible:ring-gold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <button
                type="button"
                aria-label="+"
                onClick={() =>
                  controller.setModifier(draft.modifier + 1)
                }
                className="px-2 py-0.5 text-mist transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                +
              </button>
            </div>
          </div>

          <div className="mt-3 flex gap-1.5">
            <button
              type="button"
              onClick={controller.clearPool}
              disabled={totalDice === 0 && draft.modifier === 0}
              className="flex-1 rounded-md border border-edge px-2 py-2 font-display text-[11px] font-semibold tracking-wider text-mist uppercase transition-colors hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-40"
            >
              {t(texts.clear, language)}
            </button>
            <button
              type="button"
              onClick={() =>
                controller.rollDraft(t(ui.hope, language), t(ui.fear, language))
              }
              disabled={totalDice === 0 || isBusy || requiresSpellcastSource}
              aria-describedby={isBusy ? "dice-roll-status" : undefined}
              className="flex-2 rounded-md border border-gold/40 bg-linear-to-r from-gold/20 to-gold-bright/25 px-2 py-2 font-display text-xs font-bold tracking-wider text-bone uppercase transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
            >
              {t(texts.roll, language)}
            </button>
          </div>
          {cardRequest ? (
            <button
              type="button"
              onClick={controller.cancelCardRequest}
              disabled={isBusy}
              className="mt-2 min-h-11 w-full text-[10px] font-semibold tracking-wider text-mist uppercase hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-40"
            >
              {t(texts.cancelRoll, language)}
            </button>
          ) : null}

          {(isBusy || fallbackNotice) && (
            <p
              id="dice-roll-status"
              className={`mt-2 text-center text-[10px] ${
                fallbackNotice ? "text-gold" : "text-mist"
              }`}
              role="status"
              aria-live="polite"
            >
              {fallbackNotice
                ? t(texts.visualFallback, language)
                : activeVisualThrow?.phase === "loading"
                  ? t(texts.preparing, language)
                  : t(texts.rolling, language)}
            </p>
          )}

          {result && (
            <div
              className="mt-3 border-t border-edge pt-3 text-center"
              aria-live="polite"
            >
              {result.kind === "damage" ? (
                <>
                  <div className="font-display text-3xl font-bold text-gold-bright">
                    {result.total}
                  </div>
                  <div className="text-xs text-mist">
                    {t(texts.damage, language)} {result.expr} · [
                    {result.rolls.join(", ")}]
                    {result.modifier > 0 && ` + ${result.modifier}`}
                    {result.modifier < 0 &&
                      ` − ${Math.abs(result.modifier)}`}
                  </div>
                </>
              ) : result.kind === "pool" ? (
                <>
                  <div className="font-display text-3xl font-bold text-gold-bright">
                    {result.total}
                  </div>
                  <div className="text-xs text-mist">
                    {result.expr}
                    {result.rolls.length > 1 &&
                      ` · [${result.rolls.join(", ")}]`}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-center gap-3">
                    <div>
                      <div className="font-display text-2xl font-bold text-hope">
                        {result.hope}
                      </div>
                      <div className="text-[10px] tracking-wide text-mist uppercase">
                        {t(ui.hope, language)}
                      </div>
                    </div>
                    <span className="text-mist">·</span>
                    <div>
                      <div className="font-display text-2xl font-bold text-fear">
                        {result.fear}
                      </div>
                      <div className="text-[10px] tracking-wide text-mist uppercase">
                        {t(ui.fear, language)}
                      </div>
                    </div>
                  </div>
                  {/* The total includes the modifier; the line under it shows
                      how it adds up. */}
                  <div
                    className="mt-2 font-display text-xl leading-tight font-bold text-gold"
                    data-duality-total={result.total}
                  >
                    {result.hope === result.fear
                      ? `${result.total} · ${t(ui.critical, language)}`
                      : `${result.total} ${t(
                          result.hope > result.fear
                            ? ui.withHope
                            : ui.withFear,
                          language,
                        )}`}
                  </div>
                  {result.modifier !== 0 || result.edge ? (
                    <div className="text-xs text-mist">
                      {result.hope} + {result.fear}
                      {result.modifier > 0
                        ? ` + ${result.modifier}`
                        : result.modifier < 0
                          ? ` − ${Math.abs(result.modifier)}`
                          : ""}
                      {result.edge ? (
                        <span data-duality-edge={result.edge.kind}>
                          {` ${edgeSign(result.edge.kind)} ${result.edge.value} (d6 · ${t(
                            result.edge.kind === "advantage"
                              ? texts.edgeAdvantage
                              : texts.edgeDisadvantage,
                            language,
                          ).toLowerCase()})`}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </>
              )}
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => controller.setOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={t(ui.rollDice, language)}
        className="flex h-13 w-13 items-center justify-center rounded-full bg-linear-to-br from-gold to-gold-bright text-abyss shadow-lg shadow-gold/25 transition-transform hover:scale-108 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        <DiceIcon size={22} />
      </button>
    </div>
  );
}

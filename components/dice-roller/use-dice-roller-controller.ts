"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";
import type { CardRollRequest } from "@/lib/card-runtime";
import { DIE_SIDES, parseDamageExpression } from "@/lib/dice";
import type {
  DicePool,
  DiceRollResult,
  RollAttempt,
  VisualThrowPhase,
  VisualThrowProps,
} from "@/lib/dice-roller/contracts";
import {
  MAX_DICE_PER_SIDE,
  clampRollModifier,
  completeRollAttempt,
  planCardRequest,
  planDamage,
  planDuality,
  planManualPool,
  poolDiceCount,
  randomVisualValues,
} from "@/lib/dice-roller/planning";
import {
  publishSourcedRollResult,
  subscribeToCardRollBonuses,
  subscribeToCardRolls,
  subscribeToDamageRolls,
  subscribeToRulerActivity,
} from "@/lib/dice-roller/events";
import { applyRollBonus, mergePreparedRoll } from "@/lib/sheet-rolls";
import { loadVisualThrow } from "@/components/dice-roller/load-visual-throw";

type DraftPurpose =
  | { kind: "manual" }
  | { kind: "damage"; expression: string }
  | { kind: "card"; request: CardRollRequest };

interface DiceDraft {
  pool: DicePool;
  modifier: number;
  purpose: DraftPurpose;
}

interface ActiveVisualThrow {
  attempt: RollAttempt;
  phase: VisualThrowPhase;
}

export interface DiceRollerController {
  isOpen: boolean;
  rulerLifted: boolean;
  draft: DiceDraft;
  result: DiceRollResult | null;
  sourceDetached: boolean;
  fallbackNotice: boolean;
  isBusy: boolean;
  activeVisualThrow: ActiveVisualThrow | null;
  VisualThrow: ComponentType<VisualThrowProps> | null;
  setOpen: (open: boolean) => void;
  addDie: (sides: number) => void;
  removeDie: (sides: number) => void;
  clearPool: () => void;
  setModifier: (modifier: number) => void;
  selectSpellcastSource: (instanceId: string) => void;
  /** Picks the trait of a roll whose rule leaves it to the player. */
  selectTraitChoice: (trait: string) => void;
  cancelCardRequest: () => void;
  rollDraft: () => void;
  rollDuality: (hopeLabel: string, fearLabel: string) => void;
  handleVisualResult: (
    attemptId: string,
    values: readonly number[],
  ) => void;
  handleVisualFinished: (attemptId: string) => void;
  handleVisualError: (attemptId: string) => void;
}

function newAttemptId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}:${crypto.randomUUID()}`;
  }
  return `${prefix}:${Date.now()}:${Math.random().toString(36).slice(2)}`;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function poolFromRequest(request: CardRollRequest): DicePool {
  const pool: DicePool = {};
  for (const die of request.dice) {
    if (!DIE_SIDES.includes(die.sides as (typeof DIE_SIDES)[number])) continue;
    pool[die.sides] = (pool[die.sides] ?? 0) + 1;
  }
  return pool;
}

/** The request cast from one of its Spellcast sources: its trait and value. */
function withSpellcastSource(
  request: CardRollRequest,
  selected: NonNullable<CardRollRequest["selectedSpellcastSource"]>,
): CardRollRequest {
  const baseModifier = request.modifier - (request.selectedSpellcastSource?.value ?? 0);
  return {
    ...request,
    trait: selected.trait,
    modifier: clampRollModifier(baseModifier + selected.value),
    selectedSpellcastSource: { ...selected },
  };
}

/** The request rolled with one of its offered traits: its trait and value. */
function withTraitChoice(
  request: CardRollRequest,
  selected: NonNullable<CardRollRequest["selectedTraitChoice"]>,
): CardRollRequest {
  const baseModifier = request.modifier - (request.selectedTraitChoice?.value ?? 0);
  return {
    ...request,
    trait: selected.trait,
    modifier: clampRollModifier(baseModifier + selected.value),
    selectedTraitChoice: { ...selected },
  };
}

/** True while the roll still waits for a source or a trait to be picked. */
export function rollNeedsChoice(request: CardRollRequest): boolean {
  return (
    ((request.spellcastSources?.length ?? 0) > 1 && !request.selectedSpellcastSource) ||
    ((request.traitChoices?.length ?? 0) > 0 && !request.selectedTraitChoice)
  );
}

function draftFromRequest(incoming: CardRollRequest): DiceDraft {
  // Several sources and none chosen: the selector opens on the one with the
  // unique highest trait. A tie has no recommendation and stays unchosen.
  const recommended = incoming.selectedSpellcastSource
    ? undefined
    : incoming.spellcastSources?.find((source) => source.recommended);
  const sourced = recommended ? withSpellcastSource(incoming, recommended) : incoming;
  // A trait the rule leaves open arrives on the recommended one, if any.
  const recommendedTrait = sourced.selectedTraitChoice
    ? undefined
    : sourced.traitChoices?.find((choice) => choice.recommended);
  const request = recommendedTrait ? withTraitChoice(sourced, recommendedTrait) : sourced;
  const modifier = clampRollModifier(request.modifier);
  return {
    pool: poolFromRequest(request),
    modifier,
    purpose: { kind: "card", request: { ...request, modifier } },
  };
}

function poolFromDamage(expression: string): DicePool {
  const parsed = parseDamageExpression(expression);
  return parsed ? { [parsed.sides]: parsed.count } : {};
}

export function useDiceRollerController(): DiceRollerController {
  const [isOpen, setOpen] = useState(false);
  const [rulerLifted, setRulerLifted] = useState(false);
  const [draft, setDraft] = useState<DiceDraft>({
    pool: {},
    modifier: 0,
    purpose: { kind: "manual" },
  });
  const [result, setResult] = useState<DiceRollResult | null>(null);
  const [sourceDetached, setSourceDetached] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState(false);
  const [isBusy, setBusy] = useState(false);
  const [activeVisualThrow, setActiveVisualThrow] =
    useState<ActiveVisualThrow | null>(null);
  const [VisualThrow, setVisualThrow] =
    useState<ComponentType<VisualThrowProps> | null>(null);

  const mountedRef = useRef(true);
  const activeAttemptRef = useRef<RollAttempt | null>(null);
  const completedAttemptIdRef = useRef<string | null>(null);
  const visualThrowRef = useRef<ComponentType<VisualThrowProps> | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const clearActiveAttempt = useCallback((attemptId: string) => {
    if (activeAttemptRef.current?.id !== attemptId) return;
    activeAttemptRef.current = null;
    completedAttemptIdRef.current = null;
    if (!mountedRef.current) return;
    setActiveVisualThrow(null);
    setBusy(false);
  }, []);

  const completeAttempt = useCallback(
    (
      attempt: RollAttempt,
      values: readonly number[],
      keepVisual: boolean,
    ): boolean => {
      if (
        activeAttemptRef.current?.id !== attempt.id ||
        completedAttemptIdRef.current === attempt.id
      ) {
        return false;
      }

      const completion = completeRollAttempt(
        attempt,
        values,
        `${attempt.id}:result`,
      );
      completedAttemptIdRef.current = attempt.id;
      setResult(completion.result);
      if (completion.cardResult) {
        publishSourcedRollResult(completion.cardResult);
        setDraft((current) =>
          current.purpose.kind === "card" &&
          current.purpose.request.id === attempt.request?.id
            ? { ...current, purpose: { kind: "manual" } }
            : current,
        );
      }
      if (keepVisual) {
        setActiveVisualThrow({ attempt, phase: "settled" });
      } else {
        clearActiveAttempt(attempt.id);
      }
      return true;
    },
    [clearActiveAttempt],
  );

  const completeWithFallback = useCallback(
    (attempt: RollAttempt, showNotice: boolean) => {
      if (showNotice) setFallbackNotice(true);
      completeAttempt(attempt, randomVisualValues(attempt), false);
    },
    [completeAttempt],
  );

  const startAttempt = useCallback(
    (attempt: RollAttempt) => {
      if (activeAttemptRef.current) return;
      activeAttemptRef.current = attempt;
      completedAttemptIdRef.current = null;
      setResult(null);
      setFallbackNotice(false);
      setBusy(true);

      if (prefersReducedMotion()) {
        completeWithFallback(attempt, false);
        return;
      }

      if (visualThrowRef.current) {
        setActiveVisualThrow({ attempt, phase: "rolling" });
        return;
      }

      setActiveVisualThrow({ attempt, phase: "loading" });
      void loadVisualThrow()
        .then((Driver) => {
          if (
            !mountedRef.current ||
            activeAttemptRef.current?.id !== attempt.id ||
            completedAttemptIdRef.current === attempt.id
          ) {
            return;
          }
          visualThrowRef.current = Driver;
          setVisualThrow(() => Driver);
          setActiveVisualThrow({ attempt, phase: "rolling" });
        })
        .catch(() => {
          if (
            mountedRef.current &&
            activeAttemptRef.current?.id === attempt.id
          ) {
            completeWithFallback(attempt, true);
          }
        });
    },
    [completeWithFallback],
  );

  const detachSource = useCallback(
    (update: (current: DiceDraft) => DiceDraft) => {
      setDraft((current) => {
        const updated = update(current);
        if (current.purpose.kind === "card") setSourceDetached(true);
        return { ...updated, purpose: { kind: "manual" } };
      });
    },
    [],
  );

  const addDie = useCallback(
    (sides: number) => {
      detachSource((current) => ({
        ...current,
        pool: {
          ...current.pool,
          [sides]: Math.min(
            MAX_DICE_PER_SIDE,
            (current.pool[sides] ?? 0) + 1,
          ),
        },
      }));
    },
    [detachSource],
  );

  const removeDie = useCallback(
    (sides: number) => {
      detachSource((current) => {
        const pool = { ...current.pool };
        const value = (pool[sides] ?? 0) - 1;
        if (value <= 0) delete pool[sides];
        else pool[sides] = value;
        return { ...current, pool };
      });
    },
    [detachSource],
  );

  const clearPool = useCallback(() => {
    detachSource((current) => ({
      ...current,
      pool: {},
      modifier: 0,
    }));
  }, [detachSource]);

  const setModifier = useCallback(
    (modifier: number) => {
      detachSource((current) => ({
        ...current,
        modifier: clampRollModifier(modifier),
      }));
    },
    [detachSource],
  );

  const selectSpellcastSource = useCallback((instanceId: string) => {
    setDraft((current) => {
      if (current.purpose.kind !== "card") return current;
      const request = current.purpose.request;
      const selected = request.spellcastSources?.find(
        (source) => source.instanceId === instanceId,
      );
      if (!selected) return current;
      const nextRequest = withSpellcastSource(request, selected);
      return {
        ...current,
        modifier: nextRequest.modifier,
        purpose: { kind: "card", request: nextRequest },
      };
    });
  }, []);

  const selectTraitChoice = useCallback((trait: string) => {
    setDraft((current) => {
      if (current.purpose.kind !== "card") return current;
      const request = current.purpose.request;
      const selected = request.traitChoices?.find((choice) => choice.trait === trait);
      if (!selected) return current;
      const nextRequest = withTraitChoice(request, selected);
      return {
        ...current,
        modifier: nextRequest.modifier,
        purpose: { kind: "card", request: nextRequest },
      };
    });
  }, []);

  const cancelCardRequest = useCallback(() => {
    setDraft({
      pool: {},
      modifier: 0,
      purpose: { kind: "manual" },
    });
    setResult(null);
    setSourceDetached(false);
    setOpen(false);
  }, []);

  const rollDraft = useCallback(() => {
    if (isBusy || poolDiceCount(draft.pool) === 0) return;
    if (draft.purpose.kind === "card" && rollNeedsChoice(draft.purpose.request)) {
      return;
    }
    const id = newAttemptId(draft.purpose.kind);
    const attempt =
      draft.purpose.kind === "card"
        ? planCardRequest(draft.purpose.request, { id })
        : draft.purpose.kind === "damage"
          ? planDamage(draft.purpose.expression, { id })
          : planManualPool(draft.pool, draft.modifier, { id });
    if (attempt) startAttempt(attempt);
  }, [draft, isBusy, startAttempt]);

  const rollDuality = useCallback(
    (hopeLabel: string, fearLabel: string) => {
      if (isBusy) return;
      if (draft.purpose.kind === "card") setSourceDetached(true);
      setDraft((current) => ({
        ...current,
        purpose: { kind: "manual" },
      }));
      startAttempt(
        planDuality({
          id: newAttemptId("duality"),
          hopeLabel,
          fearLabel,
          // The Mod on screen applies to this roll like to any other.
          modifier: draft.modifier,
        }),
      );
    },
    [draft.modifier, draft.purpose.kind, isBusy, startAttempt],
  );

  const handleVisualResult = useCallback(
    (attemptId: string, values: readonly number[]) => {
      const attempt = activeAttemptRef.current;
      if (!attempt || attempt.id !== attemptId) return;
      try {
        completeAttempt(attempt, values, true);
      } catch {
        completeWithFallback(attempt, true);
      }
    },
    [completeAttempt, completeWithFallback],
  );

  const handleVisualFinished = useCallback(
    (attemptId: string) => {
      if (completedAttemptIdRef.current !== attemptId) return;
      clearActiveAttempt(attemptId);
    },
    [clearActiveAttempt],
  );

  const handleVisualError = useCallback(
    (attemptId: string) => {
      const attempt = activeAttemptRef.current;
      if (!attempt || attempt.id !== attemptId) return;
      if (completedAttemptIdRef.current === attemptId) {
        clearActiveAttempt(attemptId);
        return;
      }
      completeWithFallback(attempt, true);
    },
    [clearActiveAttempt, completeWithFallback],
  );

  useEffect(
    () =>
      subscribeToDamageRolls((expression) => {
        const parsed = parseDamageExpression(expression);
        if (!parsed) return;
        const nextDraft: DiceDraft = {
          pool: poolFromDamage(expression),
          modifier: parsed.modifier,
          purpose: { kind: "damage", expression },
        };
        setDraft(nextDraft);
        setResult(null);
        setSourceDetached(false);
        setOpen(true);
        if (activeAttemptRef.current) return;
        const attempt = planDamage(expression, {
          id: newAttemptId("damage"),
        });
        if (attempt) startAttempt(attempt);
      }),
    [startAttempt],
  );

  useEffect(
    () =>
      subscribeToCardRolls((incoming) => {
        setDraft((current) => draftFromRequest(
          mergePreparedRoll(
            current.purpose.kind === "card" ? current.purpose.request : null,
            incoming,
          ),
        ));
        setResult(null);
        setSourceDetached(false);
        setOpen(true);
      }),
    [],
  );

  useEffect(
    () =>
      subscribeToCardRollBonuses(({ bonus, fallback }) => {
        setDraft((current) => draftFromRequest(
          applyRollBonus(
            current.purpose.kind === "card" ? current.purpose.request : null,
            bonus,
            fallback,
          ),
        ));
        setResult(null);
        setSourceDetached(false);
        setOpen(true);
      }),
    [],
  );

  useEffect(
    () => subscribeToRulerActivity((active) => setRulerLifted(Boolean(active))),
    [],
  );

  return {
    isOpen,
    rulerLifted,
    draft,
    result,
    sourceDetached,
    fallbackNotice,
    isBusy,
    activeVisualThrow,
    VisualThrow,
    setOpen,
    addDie,
    removeDie,
    clearPool,
    setModifier,
    selectSpellcastSource,
    selectTraitChoice,
    cancelCardRequest,
    rollDraft,
    rollDuality,
    handleVisualResult,
    handleVisualFinished,
    handleVisualError,
  };
}

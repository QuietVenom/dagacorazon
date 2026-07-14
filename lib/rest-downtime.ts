import {
  applyCardLifecycleEventWithCharacter,
  cardStateKey,
  completeLongRest,
  completeShortRest,
  isCardInstanceActive,
  resolveEffectiveCardFeatures,
  resolvePlayerCharacterStatsWithCards,
  type CharacterCardInstance,
  type CharacterCardStateValue,
} from "@/lib/card-runtime";
import type {
  CardDowntimeDeclaration,
  CardStateDefinition,
} from "@/lib/card-types/features";
import {
  characterTier,
  type PlayerCharacterSheet,
  type ResolvedPlayerStats,
} from "@/lib/player-character";
import {
  applyPlayerResourceChange,
  type PlayerResource,
} from "@/lib/player-resource";
import {
  clearRangerCompanionDowntimeStress,
  completeRangerCompanionRest,
  returnRangerCompanionForLongRest,
  type RangerCompanionRecord,
} from "@/lib/ranger-companion";

/**
 * Rests on the Character Sheet: the official downtime moves, how a rest is
 * applied to the state the player owns, and what a rest will change before it
 * is confirmed.
 *
 * Rules: SRD "Downtime" (core-mechanics/conditions-downtime-death.md) and the
 * Ranger Companion (core-materials/classes/ranger.md). Party and GM rules
 * (consecutive Short Rests, interruptions, Fear) are not modelled.
 */

export type RestKind = "short" | "long";

export const DOWNTIME_MOVE_IDS = [
  "tend-to-wounds",
  "clear-stress",
  "repair-armor",
  "prepare",
  "tend-to-all-wounds",
  "clear-all-stress",
  "repair-all-armor",
  "work-on-a-project",
  "other",
] as const;
export type DowntimeMoveId = (typeof DOWNTIME_MOVE_IDS)[number];

interface DowntimeMoveDefinition {
  /** Rest whose official list names the move. */
  rest: RestKind | "any";
  /** What the move clears or gains on the player's own sheet, if anything. */
  resource?: PlayerResource;
  /** `entered`: the player types 1d4 + Tier. `all`: the whole track. */
  amount: "entered" | "all" | "prepare" | "none";
  /** The official text lets the move be used on an ally instead. */
  allyTarget: boolean;
}

export const DOWNTIME_MOVES: Record<DowntimeMoveId, DowntimeMoveDefinition> = {
  "tend-to-wounds": { rest: "short", resource: "hp", amount: "entered", allyTarget: true },
  "clear-stress": { rest: "short", resource: "stress", amount: "entered", allyTarget: false },
  "repair-armor": { rest: "short", resource: "armorSlots", amount: "entered", allyTarget: true },
  prepare: { rest: "any", resource: "hope", amount: "prepare", allyTarget: false },
  "tend-to-all-wounds": { rest: "long", resource: "hp", amount: "all", allyTarget: true },
  "clear-all-stress": { rest: "long", resource: "stress", amount: "all", allyTarget: false },
  "repair-all-armor": { rest: "long", resource: "armorSlots", amount: "all", allyTarget: true },
  "work-on-a-project": { rest: "long", amount: "none", allyTarget: false },
  other: { rest: "any", amount: "none", allyTarget: false },
};

/** A rest never has more move rows than this. */
export const MAXIMUM_DOWNTIME_MOVES = 4;
const BASE_DOWNTIME_MOVES = 2;

const SHORT_REST_MOVES: readonly DowntimeMoveId[] = [
  "tend-to-wounds",
  "clear-stress",
  "repair-armor",
  "prepare",
  "other",
];
const LONG_REST_MOVES: readonly DowntimeMoveId[] = [
  "tend-to-all-wounds",
  "clear-all-stress",
  "repair-all-armor",
  "prepare",
  "work-on-a-project",
  "other",
];

/**
 * Moves a rest offers, in the SRD's order. A Short Rest also offers the moves
 * that only the Long Rest lists, as a secondary choice (Clank "Efficient",
 * "Recovery", or an ally's card the Sheet cannot know about).
 */
export function downtimeMovesFor(kind: RestKind): {
  primary: DowntimeMoveId[];
  longOnShort: DowntimeMoveId[];
} {
  return kind === "short"
    ? {
        primary: [...SHORT_REST_MOVES],
        longOnShort: LONG_REST_MOVES.filter(
          (id) => DOWNTIME_MOVES[id].rest === "long",
        ),
      }
    : { primary: [...LONG_REST_MOVES], longOnShort: [] };
}

/**
 * Range of the amount the player types for a Short Rest move. The roll is
 * 1d4 + Tier; the field accepts anything from 1 up to its highest result.
 */
export function downtimeAmountRange(level: number): {
  minimum: number;
  maximum: number;
} {
  return { minimum: 1, maximum: 4 + characterTier(level) };
}

export interface DowntimeMoveSelection {
  move: DowntimeMoveId;
  /** Required for a move whose amount is `entered`. */
  amount?: number;
  /** Tend to Wounds and Repair Armor: an ally's sheet is not this one. */
  target?: "self" | "ally";
  /** Prepare taken with one or more party members gains 2 Hope. */
  withParty?: boolean;
}

export const REST_DOWNTIME_ERROR_CODES = [
  "too-many-moves",
  "move-not-in-rest",
  "invalid-amount",
  "invalid-target",
] as const;
export type RestDowntimeErrorCode = (typeof REST_DOWNTIME_ERROR_CODES)[number];

export class RestDowntimeError extends Error {
  constructor(
    public readonly code: RestDowntimeErrorCode,
    /** Index of the move row at fault, when there is one. */
    public readonly row?: number,
  ) {
    super(code);
    this.name = "RestDowntimeError";
  }
}

export interface RestInput {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  companion: RangerCompanionRecord | null;
  kind: RestKind;
  /** One entry per move row; an empty row is `null`. */
  moves: readonly (DowntimeMoveSelection | null)[];
  /** Run the end-of-rest lifecycle (refresh uses, end effects). */
  refresh: boolean;
  /** Resolved maximums; computed from the cards when omitted. */
  resolvedStats?: ResolvedPlayerStats;
}

export interface RestResult {
  character: PlayerCharacterSheet;
  cards: CharacterCardInstance[];
  companion: RangerCompanionRecord | null;
}

function validateMove(
  selection: DowntimeMoveSelection,
  row: number,
  kind: RestKind,
  level: number,
): void {
  const move = DOWNTIME_MOVES[selection.move];
  // A Short Rest may take a Long Rest move; a Long Rest lists its own.
  if (!move || (kind === "long" && move.rest === "short")) {
    throw new RestDowntimeError("move-not-in-rest", row);
  }
  if (move.amount === "entered") {
    const { minimum, maximum } = downtimeAmountRange(level);
    if (
      !Number.isInteger(selection.amount) ||
      Number(selection.amount) < minimum ||
      Number(selection.amount) > maximum
    ) {
      throw new RestDowntimeError("invalid-amount", row);
    }
  }
  if (selection.target === "ally" && !move.allyTarget) {
    throw new RestDowntimeError("invalid-target", row);
  }
}

/**
 * Applies a whole rest and returns the next state, or throws having changed
 * nothing. Order: the Long Rest return of the Companion, the moves as listed,
 * then the end-of-rest lifecycle.
 */
export function applyRest(input: RestInput): RestResult {
  const level = input.character.baseStats.level;
  if (input.moves.length > MAXIMUM_DOWNTIME_MOVES) {
    throw new RestDowntimeError("too-many-moves");
  }
  input.moves.forEach((selection, row) => {
    if (selection) validateMove(selection, row, input.kind, level);
  });

  const stats =
    input.resolvedStats ??
    resolvePlayerCharacterStatsWithCards(input.character, input.cards);
  let character = input.character;
  let companion =
    input.companion && input.kind === "long"
      ? returnRangerCompanionForLongRest(input.companion)
      : input.companion;

  for (const selection of input.moves) {
    if (!selection || selection.target === "ally") continue;
    const move = DOWNTIME_MOVES[selection.move];
    if (!move.resource || move.amount === "none") continue;
    if (move.resource === "hope") {
      character = applyPlayerResourceChange(
        character,
        "hope",
        "gain",
        selection.withParty ? 2 : 1,
        stats,
      );
      continue;
    }
    const before = character.marked[move.resource];
    const amount = move.amount === "all" ? before : Number(selection.amount);
    character = applyPlayerResourceChange(
      character,
      move.resource,
      "clear",
      amount,
      stats,
    );
    if (move.resource === "stress" && companion) {
      // "Your companion clears an equal number of Stress": the number the
      // move clears (the amount entered, or all), each bounded by their own
      // marks. An owner with 1 Stress who clears 5 still lets the Companion
      // clear up to 5.
      companion = clearRangerCompanionDowntimeStress(
        companion,
        move.amount === "all" ? companion.markedStress : amount,
      );
    }
  }

  if (!input.refresh) {
    return { character, cards: [...input.cards], companion };
  }
  return {
    character,
    cards:
      input.kind === "short"
        ? completeShortRest(input.cards, character)
        : completeLongRest(input.cards, character),
    companion: companion
      ? completeRangerCompanionRest(companion, input.kind)
      : null,
  };
}

/** One difference between the state before and after a rest or event. */
export type RestChange =
  | {
      kind: "resource";
      resource: PlayerResource;
      before: number;
      after: number;
    }
  | {
      kind: "cardState";
      instanceId: string;
      definitionId: string;
      featureId: string;
      state: CardStateDefinition;
      before: CharacterCardStateValue | undefined;
      after: CharacterCardStateValue | undefined;
      /** The event rolls this state's dice: values are not known in advance. */
      rollsDice: boolean;
    }
  | {
      kind: "companion";
      field:
        | "markedStress"
        | "available"
        | "creatureComfortUsed"
        | "loyalFriendUsed";
      before: number | boolean;
      after: number | boolean;
    };

const RESOURCES: readonly PlayerResource[] = [
  "hp",
  "stress",
  "hope",
  "armorSlots",
];
const COMPANION_FIELDS = [
  "markedStress",
  "available",
  "creatureComfortUsed",
  "loyalFriendUsed",
] as const;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function diffRest(
  before: {
    character: PlayerCharacterSheet;
    cards: readonly CharacterCardInstance[];
    companion?: RangerCompanionRecord | null;
  },
  after: {
    character: PlayerCharacterSheet;
    cards: readonly CharacterCardInstance[];
    companion?: RangerCompanionRecord | null;
  },
  rolledBy: (state: CardStateDefinition) => boolean,
): RestChange[] {
  const changes: RestChange[] = [];
  for (const resource of RESOURCES) {
    const from = before.character.marked[resource];
    const to = after.character.marked[resource];
    if (from !== to) {
      changes.push({ kind: "resource", resource, before: from, after: to });
    }
  }
  for (const instance of before.cards) {
    const next = after.cards.find((card) => card.id === instance.id);
    if (!next || next.states === instance.states) continue;
    for (const { definition, feature } of resolveEffectiveCardFeatures(instance)) {
      for (const state of feature.states) {
        const key = cardStateKey(feature.id, state.id);
        const rollsDice = rolledBy(state);
        if (!rollsDice && same(instance.states[key], next.states[key])) continue;
        changes.push({
          kind: "cardState",
          instanceId: instance.id,
          definitionId: definition.id,
          featureId: feature.id,
          state,
          before: instance.states[key],
          after: next.states[key],
          rollsDice,
        });
      }
    }
  }
  if (before.companion && after.companion) {
    for (const field of COMPANION_FIELDS) {
      const from = before.companion[field];
      const to = after.companion[field];
      if (from !== to) {
        changes.push({ kind: "companion", field, before: from, after: to });
      }
    }
  }
  return changes;
}

export interface RestPlan {
  /** The state the rest leaves, exactly as `applyRest` returns it. */
  result: RestResult;
  /** Every change the rest makes; empty when it changes nothing. */
  changes: RestChange[];
  /** Per move row: whether it changes anything on this sheet. */
  moves: ("empty" | "applies" | "no-effect")[];
}

/**
 * What a rest will change, found by applying it to the current state. The
 * preview therefore cannot disagree with the result.
 */
export function planRest(input: RestInput): RestPlan {
  const result = applyRest(input);
  // Whether a row changes anything is judged by applying that row alone and
  // comparing with the same rest taken with no move.
  const noMoves = applyRest({ ...input, moves: [], refresh: false });
  const moves = input.moves.map((selection) => {
    if (!selection) return "empty" as const;
    const alone = applyRest({ ...input, moves: [selection], refresh: false });
    const changed =
      !same(alone.character.marked, noMoves.character.marked) ||
      !same(alone.companion, noMoves.companion);
    return changed ? ("applies" as const) : ("no-effect" as const);
  });
  return {
    result,
    changes: diffRest(input, result, () => false),
    moves,
  };
}

export type SessionEvent = "sessionStart" | "sessionEnd" | "sceneEnd";

export interface SessionEventPlan {
  changes: RestChange[];
}

/**
 * What a session or scene event will change. Dice an event rolls are reported
 * as "will be rolled": their values exist only once the event runs.
 */
export function planSessionEvent(input: {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  event: SessionEvent;
}): SessionEventPlan {
  const result = applyCardLifecycleEventWithCharacter(
    input.cards,
    input.event,
    input.character,
    { random: () => 0 },
  );
  return {
    changes: diffRest(input, result, (state) =>
      (state.transitions ?? []).some(
        (transition) =>
          transition.operation === "roll" && transition.event === input.event,
      ),
    ),
  };
}

export interface DowntimeReminder {
  instanceId: string;
  definitionId: string;
  featureId: string;
  declaration: CardDowntimeDeclaration;
  /** State of the declaration's toggle; `undefined` when it names none. */
  toggleOn?: boolean;
}

/**
 * Features on the character's active cards that change the given rest, for
 * the rest module to show where they apply.
 */
export function downtimeReminders(
  cards: readonly CharacterCardInstance[],
  kind: RestKind,
): DowntimeReminder[] {
  return cards.filter(isCardInstanceActive).flatMap((instance) =>
    resolveEffectiveCardFeatures(instance).flatMap(({ definition, feature }) => {
      const declaration = feature.downtime;
      if (!declaration) return [];
      if (declaration.rest !== "any" && declaration.rest !== kind) return [];
      const toggle = declaration.toggle
        ? instance.states[cardStateKey(feature.id, declaration.toggle)]
        : undefined;
      return [
        {
          instanceId: instance.id,
          definitionId: definition.id,
          featureId: feature.id,
          declaration,
          ...(declaration.toggle
            ? { toggleOn: toggle?.kind === "toggle" && toggle.value }
            : {}),
        },
      ];
    }),
  );
}

/**
 * Move rows a rest starts with: two, plus one for each active feature that
 * grants an additional move (while its toggle is on, when it names one).
 */
export function downtimeMoveRows(
  cards: readonly CharacterCardInstance[],
  kind: RestKind,
): number {
  const extra = downtimeReminders(cards, kind).filter(
    (reminder) =>
      reminder.declaration.effect === "extra-move" &&
      reminder.toggleOn !== false,
  ).length;
  return Math.min(MAXIMUM_DOWNTIME_MOVES, BASE_DOWNTIME_MOVES + extra);
}

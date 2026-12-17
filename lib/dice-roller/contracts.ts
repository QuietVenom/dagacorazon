import type {
  CardCompletedRollResult,
  CardRollRequest,
} from "@/lib/card-runtime";

export type DiceTone =
  | "neutral"
  | "hope"
  | "fear"
  | "damage"
  | "advantage"
  | "disadvantage";

/** The d6 a Duality Roll adds (advantage) or subtracts (disadvantage). */
export type RollEdgeDie = "advantage" | "disadvantage";

export interface DiceSpec {
  readonly sides: number;
  readonly tone: DiceTone;
  readonly label?: string;
}

export interface VisualDie extends DiceSpec {
  readonly id: string;
}

export type DicePool = Partial<Record<number, number>>;

export type DiceRollResult =
  | {
      readonly kind: "pool";
      readonly expr: string;
      readonly rolls: readonly number[];
      readonly modifier: number;
      readonly total: number;
    }
  | {
      readonly kind: "duality";
      readonly hope: number;
      readonly fear: number;
      /** Trait, Experience, and other bonuses the roll carries. */
      readonly modifier: number;
      /** The d6 of advantage or disadvantage, when the roll had one. */
      readonly edge?: { readonly kind: RollEdgeDie; readonly value: number };
      /**
       * Both dice plus the modifier, plus or minus the d6: the number compared
       * with a Difficulty.
       */
      readonly total: number;
    }
  | {
      readonly kind: "damage";
      readonly expr: string;
      readonly rolls: readonly number[];
      readonly modifier: number;
      readonly total: number;
    };

export type RollAttemptOrigin = "manual" | "duality" | "damage" | "card";

export interface RollAttempt {
  readonly id: string;
  readonly origin: RollAttemptOrigin;
  readonly presentation: DiceRollResult["kind"];
  readonly expression: string;
  readonly modifier: number;
  readonly dice: readonly DiceSpec[];
  /** Set on a Duality Roll with a d6: that die is the last of `dice`. */
  readonly edge?: RollEdgeDie;
  readonly visualDice: readonly VisualDie[];
  readonly extraValues: readonly number[];
  readonly request?: CardRollRequest;
}

export interface CompletedRollAttempt {
  readonly result: DiceRollResult;
  readonly cardResult?: CardCompletedRollResult;
}

export interface VisualThrowProps {
  attemptId: string;
  dice: readonly VisualDie[];
  onResult: (attemptId: string, values: readonly number[]) => void;
  onFinished: (attemptId: string) => void;
  onError: (attemptId: string) => void;
}

export type VisualThrowPhase = "loading" | "rolling" | "settled";

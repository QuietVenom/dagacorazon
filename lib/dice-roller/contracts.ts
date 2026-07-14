import type {
  CardCompletedRollResult,
  CardRollRequest,
} from "@/lib/card-runtime";

export type DiceTone = "neutral" | "hope" | "fear" | "damage";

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
      /** Both dice plus the modifier: the number compared with a Difficulty. */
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

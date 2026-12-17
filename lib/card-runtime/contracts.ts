import type { BeastformFavorite, BeastformSelection } from "@/lib/beastform-types";
import type { CardCondition } from "@/lib/card-types/primitives";
import type { RollEdge } from "@/lib/roll-bonuses";
import type {
  CardResource,
  CardResourceOperation,
  CardRollType,
} from "@/lib/card-types/primitives";
import type {
  PlayerCharacterSheet,
  PlayerTraitKey,
} from "@/lib/player-character";

export const MAX_DOMAIN_LOADOUT_SIZE = 5;

export type CharacterCardLocation =
  | { kind: "always" }
  | { kind: "domain"; zone: "loadout" | "vault" };

export type CharacterCardStateValue =
  | { kind: "counter" | "tokens"; value: number }
  | { kind: "storedResults"; values: number[] }
  | { kind: "dicePool"; remaining: number }
  | { kind: "stepDie"; face: number }
  | { kind: "toggle"; value: boolean }
  | { kind: "mode"; value: string }
  | { kind: "selectedValue"; value: number }
  | {
      kind: "beastform";
      selection: BeastformSelection | null;
      /** Builds the player saved; kept across entering and leaving a form. */
      favorites?: BeastformFavorite[];
    }
  | { kind: "usage"; used: number }
  | { kind: "textNote"; value: string }
  | { kind: "multiSelect"; values: string[] }
  | { kind: "experienceBonus"; experienceIds: string[] };

export interface MixedAncestryFeatureSource {
  definitionId: string;
  featureId: string;
}

export interface MixedAncestryComposition {
  kind: "mixedAncestry";
  name: string;
  top: MixedAncestryFeatureSource;
  bottom: MixedAncestryFeatureSource;
}

export interface CharacterCardInstance {
  id: string;
  /**
   * Ordinary instances resolve this definition directly. Composed ancestry
   * instances retain the top source here for backward-compatible ownership
   * indexing, but their effective mechanics always resolve through
   * `composition`.
   */
  definitionId: string;
  composition?: MixedAncestryComposition;
  /** Shapeshifter explicitly limits the current ancestry to one chosen feature. */
  shapeshifterFeature?: MixedAncestryFeatureSource | null;
  location: CharacterCardLocation;
  states: Record<string, CharacterCardStateValue>;
}

export interface CardRollContext {
  id: string;
  kind?: "roll";
  rollType: CardRollType;
  status: "unresolved";
}

export interface CardRollRequest {
  id: string;
  characterId: string;
  rollType: CardRollType;
  trait?: PlayerTraitKey | "spellcast";
  /** A Spellcast Roll that is also an Attack Roll. */
  attack?: boolean;
  /**
   * The traits this roll can be made with when the rule leaves it to the
   * player. Not in `modifier` until one is selected in the dice interface;
   * a tie has no recommendation and stays unchosen.
   */
  traitChoices?: CardTraitChoice[];
  selectedTraitChoice?: CardTraitChoice;
  difficulty?: number;
  dice: Array<{ sides: number; tone?: "hope" | "fear" | "damage" | "neutral" }>;
  modifier: number;
  source: CardRuntimeSource;
  replacesRollId?: string;
  selectedDice?: number[];
  damageType?: "physical" | "magic";
  summary?: "highest";
  additionalDiceSources?: CardPassiveMechanicSource[];
  modifierSources?: CardPassiveMechanicSource[];
  /**
   * Per-roll Foundation choices. Multiple entries remain unresolved until the
   * shared dice surface records one source for this request.
   */
  spellcastSources?: CardSpellcastSource[];
  selectedSpellcastSource?: CardSpellcastSource;
  /** A name to show for the roll in place of its source IDs. */
  label?: string;
  /** Bonuses the player added to this roll, already in `modifier`. */
  bonuses?: Array<{ id: string; label: string; value: number }>;
  /** The roll holds only its bonuses; the next Duality Roll takes them. */
  bonusOnly?: boolean;
  /**
   * Named sources of advantage and disadvantage of a Duality Roll. The dice
   * interface's control arrives on their sum and the player may change it.
   */
  edges?: RollEdge[];
}

export interface CardTraitChoice {
  trait: PlayerTraitKey;
  value: number;
  recommended?: boolean;
}

export interface CardSpellcastSource {
  instanceId: string;
  definitionId: string;
  label?: string;
  trait: PlayerTraitKey;
  value: number;
  recommended?: boolean;
}

export interface CardPassiveMechanicSource {
  instanceId: string;
  definitionId: string;
  featureId: string;
  mechanicId: string;
}

export interface ActiveCardDamageImmunity {
  damageType: "physical" | "magic";
  source: {
    instanceId: string;
    definitionId: string;
    featureId: string;
    mechanicId: string;
  };
}

export interface ActiveCardDamageProficiencyModifier {
  value: number;
  source: CardPassiveMechanicSource;
}

export interface CardCompletedRollResult {
  id: string;
  characterId: string;
  rollType: CardRollType | "duality";
  dice: Array<{ sides: number; value: number; tone?: "hope" | "fear" | "damage" | "neutral" }>;
  modifier: number;
  /** The d6 of advantage or disadvantage, already in `total`. */
  edge?: { kind: "advantage" | "disadvantage"; value: number };
  total: number;
  outcome?: "success" | "failure" | "critical";
  trait?: PlayerTraitKey | "spellcast";
  damageType?: "physical" | "magic";
  source?: CardRuntimeSource;
  previousResultId?: string;
  appliedFeatureIds?: string[];
  summary?: "highest";
  summaryValue?: number;
  selectedSpellcastSource?: CardSpellcastSource;
}

export interface CardRuntimeSource {
  instanceId: string;
  definitionId: string;
  featureId: string;
  actionId: string;
  mechanicId: string;
}

export interface CardExternalInstruction {
  id: string;
  target: "ally" | "gm" | "table";
  effect: string;
  amount?: number;
  source: CardRuntimeSource;
}

export type CardTriggerContext =
  | { id: string; kind: "roll"; rollType: CardRollType; timing: "unresolved" | "resolved" }
  | {
      id: string;
      kind: "dualityRoll";
      timing: "resolved";
      hopeDie: number;
      fearDie: number;
      succeeded?: boolean;
    }
  | {
      id: string;
      kind: "incomingAttack";
      timing: "succeeded";
      target: "self";
      range?: "Melee" | "Very Close" | "Close" | "Far" | "Very Far";
    }
  | {
      id: string;
      kind: "traitRoll";
      timing: "before";
      trait: PlayerTraitKey;
    }
  | {
      id: string;
      kind: "attack";
      timing: "succeeded" | "failed";
      hopeDie?: number;
      fearDie?: number;
      damageRollId?: string;
    }
  | {
      id: string;
      kind: "damage";
      timing: "pending";
      direction: "incoming" | "outgoing";
      amount: number;
      damageType?: "physical" | "magic";
    }
  | {
      id: string;
      kind: "damage";
      timing: "completed";
      direction: "incoming" | "outgoing";
      hpMarked: number;
      armorSlotsMarked: number;
    }
  | {
      id: string;
      kind: "fearGain";
      timing: "pending";
      recipient: "gm";
      amount: number;
    }
  | {
      id: string;
      kind: "resourceChange";
      timing: "pending";
      resource: "stress" | "hp";
      target: "self";
      amount: number;
    };

export interface AppliedCardRollModifier {
  rollId: string;
  rollType: CardRollType;
  operation: "add";
  value: number;
  source: {
    instanceId: string;
    definitionId: string;
    featureId: string;
    actionId: string;
    mechanicId: string;
  };
}

export type AppliedCardTriggerMutation =
  | {
      kind: "swapDualityDice";
      triggerId: string;
      hopeDie: number;
      fearDie: number;
    }
  | { kind: "cancelFearGain"; triggerId: string }
  | {
      kind: "replaceResource";
      triggerId: string;
      target: "self";
      from: { resource: CardResource; operation: CardResourceOperation };
      to: { resource: CardResource; operation: CardResourceOperation };
      amount: number;
    };

export interface ExecuteCardActionInput {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  sourceInstanceId: string;
  featureId: string;
  actionId: string;
  roll?: CardRollContext;
  completedRoll?: CardCompletedRollResult;
  selectedDice?: number[];
  random?: () => number;
  lifecycleWindow?: "longRest";
  trigger?: CardTriggerContext;
  alternativeId?: string;
  /** The alternatives picked, for an action that takes several. */
  alternativeIds?: string[];
  selections?: Readonly<Record<string, string>>;
  inputs?: Readonly<Record<string, number>>;
  spellcastTrait?: PlayerTraitKey;
  spellcastSourceId?: string;
}

export interface CardActionResult {
  character: PlayerCharacterSheet;
  cards: CharacterCardInstance[];
  rollRequests: CardRollRequest[];
  externalInstructions: CardExternalInstruction[];
}

/**
 * A change to a roll that no roll made in the app could receive. The player
 * applies it to their own roll; the action's owned cost and state still ran.
 */
export interface CardManualRollChange {
  id: string;
  change:
    | "modifier"
    | "rerollSelected"
    | "doubleSelected"
    | "rerollDuality"
    | "addDamageDie"
    | "addStateDie"
    | "swapDualityDice"
    | "cancelFearGain";
  rollType?: CardRollType | "duality";
  /** The bonus for a modifier, or the die size for an added die. */
  value?: number;
  source: CardRuntimeSource;
}

export interface ExecuteCardActionResult extends CardActionResult {
  manualRollChanges: CardManualRollChange[];
  rollModifiers: AppliedCardRollModifier[];
  triggerMutations: AppliedCardTriggerMutation[];
  transformedRolls: CardCompletedRollResult[];
}

export const CARD_ACTION_ERROR_CODES = [
  "card-not-found",
  "invalid-card-location",
  "inactive-card",
  "condition-not-met",
  "action-not-found",
  "usage-exhausted",
  "stress-limit",
  "insufficient-hope",
  "hp-limit",
  "armor-limit",
  "invalid-roll-context",
  "invalid-trigger-context",
  "invalid-alternative",
  "invalid-selection",
  "invalid-action-input",
  "missing-character-context",
  "no-spellcast-trait",
  "invalid-state",
  "loadout-limit",
  "beastform-restricted",
  "resource-restricted",
  "unsupported-mechanic",
] as const;

export type CardActionErrorCode = (typeof CARD_ACTION_ERROR_CODES)[number];

export class CardActionError extends Error {
  constructor(
    public readonly code: CardActionErrorCode,
    /** For `condition-not-met`: the Sheet-owned condition that is not met. */
    public readonly condition?: CardCondition,
  ) {
    super(code);
    this.name = "CardActionError";
  }
}

export const cardStateKey = (featureId: string, stateId: string) =>
  `${featureId}.${stateId}`;

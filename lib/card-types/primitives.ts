import type { PlayerConditionKey } from "@/lib/player-conditions";
import type { PlayerDomain, PlayerTraitKey } from "@/lib/player-character";
import {
  PLAYER_RESOURCES,
  PLAYER_RESOURCE_OPERATIONS,
  type PlayerResource,
  type PlayerResourceOperation,
} from "@/lib/player-resource";

export const CARD_CATALOG_SCHEMA_VERSION = 2 as const;

export const CARD_FAMILIES = [
  "ancestry",
  "community",
  "transformation",
  "class",
  "subclass",
  "domain",
] as const;
export type CardFamily = (typeof CARD_FAMILIES)[number];

export const CARD_ACTIVATION_MODES = ["always", "loadout"] as const;
export type CardActivationMode = (typeof CARD_ACTIVATION_MODES)[number];

export const DOMAIN_CARD_TYPES = ["ability", "spell", "grimoire"] as const;
export type DomainCardType = (typeof DOMAIN_CARD_TYPES)[number];

export const SUBCLASS_TIERS = [
  "foundation",
  "specialization",
  "mastery",
] as const;
export type SubclassTier = (typeof SUBCLASS_TIERS)[number];

export const MECHANICAL_COVERAGE = [
  "structured",
  "partial",
  "manual",
] as const;
export type MechanicalCoverage = (typeof MECHANICAL_COVERAGE)[number];

export const CARD_ROLL_TYPES = [
  "attack",
  "spellcast",
  "trait",
  "reaction",
  "feature",
  "damage",
] as const;
export type CardRollType = (typeof CARD_ROLL_TYPES)[number];

export const CARD_RESOURCES = PLAYER_RESOURCES;
export type CardResource = PlayerResource;

export const CARD_RESOURCE_OPERATIONS = PLAYER_RESOURCE_OPERATIONS;
export type CardResourceOperation = PlayerResourceOperation;

export const CARD_TRIGGER_REFERENCE_FIELDS = [
  "amount",
  "fearDie",
  "traitValue",
] as const;
export type CardTriggerReferenceField =
  (typeof CARD_TRIGGER_REFERENCE_FIELDS)[number];

export const CARD_STATE_KINDS = [
  "counter",
  "tokens",
  "storedResults",
  "dicePool",
  "stepDie",
  "toggle",
  "mode",
  "selectedValue",
  "beastform",
  "usage",
  "textNote",
  "multiSelect",
  "experienceBonus",
] as const;
export type CardStateKind = (typeof CARD_STATE_KINDS)[number];

export const CARD_LIFECYCLE_EVENTS = [
  "sessionStart",
  "sessionEnd",
  "sceneEnd",
  "rest",
  "shortRest",
  "longRest",
  // The character took Severe damage. Only declared transitions answer it.
  "severeDamage",
] as const;
export type CardLifecycleEvent = (typeof CARD_LIFECYCLE_EVENTS)[number];

/** Session events that may also run a manual card action. */
export const CARD_ACTION_LIFECYCLE_EVENTS = ["sessionStart", "sessionEnd"] as const;

/** Which rest a feature that changes the rest itself applies to. */
export const CARD_DOWNTIME_RESTS = ["short", "long", "any"] as const;
export type CardDowntimeRest = (typeof CARD_DOWNTIME_RESTS)[number];

/** How a feature changes a rest; shown as a reminder, never automated. */
export const CARD_DOWNTIME_EFFECTS = [
  "extra-move",
  "long-move-on-short-rest",
  "move-option",
  "move-modifier",
  "restriction",
] as const;
export type CardDowntimeEffect = (typeof CARD_DOWNTIME_EFFECTS)[number];

/** The official move a `move-modifier` or `restriction` concerns. */
export const CARD_DOWNTIME_MOVES = [
  "tend-to-wounds",
  "clear-stress",
  "repair-armor",
  "prepare",
] as const;
export type CardDowntimeMove = (typeof CARD_DOWNTIME_MOVES)[number];

export const CARD_REFRESH_PERIODS = [
  "rest",
  "shortRest",
  "longRest",
  "session",
  "manual",
] as const;
export type CardRefreshPeriod = (typeof CARD_REFRESH_PERIODS)[number];

export const CARD_USE_CONSUMPTION = [
  "onActivation",
  "onSuccess",
  "manual",
] as const;
export type CardUseConsumption = (typeof CARD_USE_CONSUMPTION)[number];

export const CARD_EFFECT_EXPIRATIONS = [
  "nextSuccessfulIncomingAttack",
  "nextRest",
  "sceneEnd",
  "sessionEnd",
  "shortRestComplete",
  "longRestComplete",
] as const;
export type CardEffectExpiration = (typeof CARD_EFFECT_EXPIRATIONS)[number];

export const CARD_ACTION_STEP_ROLES = ["cost", "effect"] as const;
export type CardActionStepRole = (typeof CARD_ACTION_STEP_ROLES)[number];

export const CARD_DICE_SIZES = [4, 6, 8, 10, 12, 20] as const;
export type CardDieSize = (typeof CARD_DICE_SIZES)[number];

export interface CardSourceRef {
  document: string;
  heading: string;
}

export type NumericExpression =
  | { kind: "constant"; value: number }
  | {
      kind: "reference";
      source:
        | "level"
        | "proficiency"
        | "spellcastTrait"
        | "trait"
        | "tracker"
        | "loadoutDomainCount"
        | "ownedDomainCount"
        | "selectedCardLevel"
        | "trigger"
        | "completedRoll"
        | "actionInput"
        | "resource";
      trait?: PlayerTraitKey;
      trackerId?: string;
      selectionId?: string;
      inputId?: string;
      resource?: CardResource;
      resourceValue?: "current" | "remainingCapacity";
      domain?: PlayerDomain;
      field?: CardTriggerReferenceField | "completedRollTotal";
      multiplier?: number;
      offset?: number;
      min?: number;
      max?: number;
      round?: "ceil" | "floor";
    }
  | { kind: "sum"; terms: NumericExpression[] }
  | {
      kind: "table";
      source: "tier";
      values: Record<"1" | "2" | "3" | "4", number>;
    };

export interface DiceExpression {
  count: NumericExpression;
  die: CardDieSize;
  upgrades?: Array<{ level: number; die: CardDieSize }>;
  cardUpgrades?: Array<{ definitionId: string; die: CardDieSize }>;
  modifier?: NumericExpression;
}

export type CardCondition =
  | { kind: "active" }
  | { kind: "equipped" }
  | { kind: "armorEquipped" }
  | { kind: "armorUnequipped" }
  | { kind: "resourceAtCapacity"; resource: CardResource }
  /** One of the character's own conditions is on (set on the Sheet). */
  | { kind: "characterCondition"; condition: PlayerConditionKey }
  | { kind: "toggle"; stateId: string; value: boolean }
  | { kind: "mode"; stateId: string; value: string }
  | { kind: "selectionIncludes"; stateId: string; optionId: string }
  | {
      /**
       * A mode the player keeps on another of their active cards has a value
       * chosen: it is not `unset`. Sheet-owned state, so it may gate an action.
       */
      kind: "cardModeChosen";
      definitionId: string;
      featureId: string;
      stateId: string;
      unset: string;
    }
  | {
      /**
       * A mode the player keeps on another of their active cards has this
       * value. Sheet-owned state: a tier card reads the choice its Foundation
       * holds (Elemental Dominion reads the Channeling element).
       */
      kind: "cardMode";
      definitionId: string;
      featureId: string;
      stateId: string;
      value: string;
    }
  | { kind: "triggerTrait"; value: PlayerTraitKey }
  | { kind: "dualityOutcome"; value: "hope" | "fear" | "critical" }
  | { kind: "rollOutcome"; value: "succeeded" | "failed" }
  | { kind: "triggerDamageType"; value: "physical" | "magic" }
  | {
      kind: "triggerRange";
      value: "Melee" | "Very Close" | "Close" | "Far" | "Very Far";
    }
  | { kind: "dualityDieMatchesState"; stateId: string }
  | {
      kind: "characterResource";
      resource: CardResource;
      operator: "eq" | "gte" | "lte";
      value: number;
    }
  | {
      kind: "completedRollTotal";
      operator: "gte" | "lte";
      value: number;
    }
  | { kind: "damageMarks"; minimumHp: number; armorSlots: number }
  | {
      kind: "loadoutDomainCount";
      domain: PlayerDomain;
      operator: "gte";
      value: number;
    }
  | { kind: "all"; conditions: CardCondition[] };

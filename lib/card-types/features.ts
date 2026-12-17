import type { CARD_ACTION_LIFECYCLE_EVENTS } from "@/lib/card-types/primitives";
import type { BeastformSelection } from "@/lib/beastform-types";
import type { PlayerTraitKey } from "@/lib/player-character";
import type { PlayerStatKey } from "@/lib/player-stat";
import type { EquipmentRange } from "@/lib/equipment-effects";
import type {
  CardActionStepRole,
  CardCondition,
  CardDieSize,
  CardDowntimeEffect,
  CardDowntimeMove,
  CardDowntimeRest,
  CardEffectExpiration,
  CardLifecycleEvent,
  CardRefreshPeriod,
  CardResource,
  CardResourceOperation,
  CardRollType,
  CardUseConsumption,
  DiceExpression,
  MechanicalCoverage,
  NumericExpression,
} from "@/lib/card-types/primitives";

export type CardStateTransition =
  | { event: CardLifecycleEvent; operation: "clear" }
  | { event: CardLifecycleEvent; operation: "decrement"; amount: number }
  | {
      event: CardLifecycleEvent;
      operation: "set";
      value: NumericExpression;
    }
  | {
      event: CardLifecycleEvent;
      operation: "roll";
      dice: DiceExpression;
    };

interface CardStateBase {
  id: string;
  label: string;
  /**
   * Where the player changes the state when it is not a control on the card
   * face: `module` shows its value on the card with one button that opens a
   * floating module; `beastform` belongs to the Beastform module, which sets
   * and corrects it, and the card shows nothing for it.
   */
  control?: "module" | "beastform";
  transitions?: CardStateTransition[];
}

export const ATTACK_RANGES = ["Melee", "Very Close", "Close", "Far", "Very Far"] as const;
export type AttackRange = (typeof ATTACK_RANGES)[number];

export type CardStateDefinition =
  | (CardStateBase & {
      kind: "counter" | "tokens";
      initial?: NumericExpression;
      minimum?: number;
      maximum?: NumericExpression;
      /**
       * What holding none means for the character, shown on the card as a
       * notice the player applies by hand. `rollDisadvantage`: action and
       * reaction rolls have disadvantage (Vampire's Feed).
       */
      whenEmpty?: "rollDisadvantage";
    })
  | (CardStateBase & {
      kind: "storedResults";
      die: CardDieSize;
      cardUpgrades?: Array<{ definitionId: string; die: CardDieSize }>;
      capacity: NumericExpression;
    })
  | (CardStateBase & {
      kind: "dicePool";
      die: CardDieSize;
      upgrades?: Array<{ level: number; die: CardDieSize }>;
      cardUpgrades?: Array<{ definitionId: string; die: CardDieSize }>;
      capacity?: NumericExpression;
    })
  | (CardStateBase & {
      kind: "stepDie";
      die: CardDieSize;
      upgrades?: Array<{ level: number; die: CardDieSize }>;
      cardUpgrades?: Array<{ definitionId: string; die: CardDieSize }>;
      initialFace: number;
      overflow?: { stateId: string; value: string };
    })
  | (CardStateBase & {
      kind: "toggle";
      default: boolean;
    })
  | (CardStateBase & {
      kind: "mode";
      options: string[];
      default: string;
    })
  | (CardStateBase & {
      kind: "selectedValue";
      minimum: number;
      maximum: number;
      default: number;
      changeWindow?: "longRest";
    })
  | (CardStateBase & {
      kind: "beastform";
      default: BeastformSelection | null;
    })
  | (CardStateBase & {
      kind: "usage";
      limit: NumericExpression;
      consume: CardUseConsumption;
      refresh: CardRefreshPeriod;
    })
  | (CardStateBase & {
      kind: "textNote";
      maximumLength: number;
      default: string;
    })
  | (CardStateBase & {
      kind: "multiSelect";
      options: string[];
      exact: number;
    })
  | (CardStateBase & {
      /**
       * A permanent bonus to Experiences the player chooses among the
       * character's own. Each tier is one allowed way to take it: `count`
       * Experiences at `bonus` each. The stored value is the chosen Experience
       * IDs; the bonus is derived from the tier that matches their number.
       */
      kind: "experienceBonus";
      tiers: { count: number; bonus: number }[];
    });

export type CardMechanic =
  | {
      id: string;
      kind: "roll";
      rollType: CardRollType;
      /**
       * `choice` is an Attack Roll whose trait the card leaves to the player:
       * it is picked at each roll in the dice interface and never stored.
       */
      trait?: PlayerTraitKey | "spellcast" | "choice";
      /**
       * A Spellcast Roll states whether it is a Spellcast Roll (Attack): one
       * that, by the official text, can itself damage a target. Required on
       * every Spellcast Roll; never derived.
       */
      attack?: boolean;
      difficulty?: number;
      dice?: DiceExpression;
      stateDieId?: string;
      damageType?: "physical" | "magic";
      summary?: "highest";
      summaryStateId?: string;
      /** A flat modifier added to the requested roll. */
      modifier?: NumericExpression;
      condition?: CardCondition;
    }
  | {
      /**
       * Prepares a Duality Roll with the Experience the player picked, at its
       * modifier times `multiplier`. It joins the roll being prepared, as an
       * Experience pressed on the Sheet does, and charges no Hope of its own.
       */
      id: string;
      kind: "experienceRoll";
      selectionId: string;
      multiplier: number;
      condition?: CardCondition;
    }
  | {
      /**
       * Gives advantage or disadvantage to a Duality Roll. It joins the roll
       * being prepared; with none, the dice interface opens holding it and
       * the roll prepared next takes it. Never a gate: the action applies
       * its cost with or without a roll.
       */
      id: string;
      kind: "rollEdge";
      edge: "advantage" | "disadvantage";
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "resource";
      resource: CardResource;
      operation: CardResourceOperation;
      amount: NumericExpression;
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "statModifier";
      stat: PlayerStatKey;
      operation: "add" | "set";
      value: NumericExpression;
      expires?: CardEffectExpiration;
      scope?: "active" | "owned";
      condition?: CardCondition;
    }
  | {
      /**
       * An always-on bonus to the damage of equipped weapons, named under
       * each weapon's damage plate: the highest of the listed traits, nothing
       * when that is 0 or less. `withinRange` is read against the weapon's
       * own range.
       */
      id: string;
      kind: "weaponDamageBonus";
      scope: "allWeapons" | "primaryWeapon" | "secondaryWeapon";
      withinRange?: EquipmentRange;
      highestTrait: PlayerTraitKey[];
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "damageProficiencyModifier";
      operation: "add";
      value: NumericExpression;
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "resourceRestriction";
      resource: CardResource;
      operation: CardResourceOperation;
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "damageImmunity";
      damageType: "physical" | "magic";
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "rollModifier";
      rollType: CardRollType;
      operation: "add";
      value: NumericExpression;
      appliesTo: "triggeringRoll" | "relatedDamageRoll";
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "state";
      stateId: string;
      /**
       * The state lives on another card the character holds: the mechanic
       * changes that card's state and keeps no copy of its own (a subclass
       * card that turns on its class's Cloaked).
       */
      on?: { definitionId: string; featureId: string };
      operation:
        | "set"
        | "clear"
        | "increment"
        | "decrement"
        | "spend"
        | "advance"
        | "store";
      value?: number | string | boolean;
      amount?: NumericExpression;
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "external";
      target: "ally" | "gm" | "table";
      effect: string;
      amount?: NumericExpression;
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "rollTransform";
      operation:
        | "rerollSelected"
        | "rerollDuality"
        | "doubleSelected"
        | "addDamageDie"
        | "addStateDie";
      rollType: CardRollType | "duality";
      damageType?: "physical" | "magic";
      stateDieId?: string;
      eligibleFaces?: number[];
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "selectedCardMove";
      selectionId: string;
      destination: "loadout" | "vault";
      condition?: CardCondition;
    }
  | {
      /**
       * Attacks at `from` reach `to` instead: weapons and card attacks alike
       * (Giant's Reach).
       */
      id: string;
      kind: "attackRange";
      from: AttackRange;
      to: AttackRange;
      condition?: CardCondition;
    }
  | {
      /**
       * Recalling a Domain Card costs `amount` less Stress when the player
       * asks for it, spending one use of `usageStateId` (Perfect Recall).
       */
      id: string;
      kind: "recallCostReduction";
      amount: number;
      usageStateId: string;
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "usageLimitBonus";
      target: { definitionId: string; featureId: string; stateId: string };
      amount: number;
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "cardMove";
      destination: "loadout" | "vault";
      permanent?: boolean;
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "cardSwap";
      outgoing: "self";
      incomingSelectionId: string;
      recallCost: "pay" | "ignore";
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "triggerMutation";
      operation: "swapDualityDice" | "cancelFearGain";
      condition?: CardCondition;
    }
  | {
      id: string;
      kind: "triggerMutation";
      operation: "replaceResource";
      target: "self";
      from: {
        resource: CardResource;
        operation: CardResourceOperation;
      };
      to: {
        resource: CardResource;
        operation: CardResourceOperation;
      };
      amount: NumericExpression;
      condition?: CardCondition;
    };

export type CardActionTrigger =
  | { kind: "manual" }
  | {
      kind: "roll";
      rollType: CardRollType;
      timing: "unresolved" | "resolved";
    }
  | { kind: "dualityRoll"; timing: "resolved" }
  | { kind: "incomingAttack"; timing: "succeeded" }
  | { kind: "traitRoll"; timing: "before" }
  | { kind: "attack"; timing: "succeeded" | "failed" }
  | {
      kind: "damage";
      timing: "pending" | "completed";
      direction: "incoming" | "outgoing";
    }
  | { kind: "fearGain"; timing: "pending"; recipient: "gm" }
  | {
      kind: "resourceChange";
      timing: "pending";
      resource: "stress" | "hp";
      target: "self";
    };

export type CardActionSelection =
  | {
      id: string;
      kind: "card";
      family: "domain";
      zone: "loadout" | "vault";
      count: 1;
    }
  /** One of the character's Experiences, picked at each use. */
  | { id: string; kind: "experience" };

export interface CardActionInput {
  id: string;
  kind: "number";
  label: string;
  minimum: NumericExpression;
  maximum: NumericExpression;
  default: number;
}

export interface CardActionStep {
  mechanicId: string;
  role: CardActionStepRole;
}

export interface CardActionAlternative {
  id: string;
  label: string;
  steps: CardActionStep[];
  condition?: CardCondition;
}

export type CardActionLifecycleEvent = (typeof CARD_ACTION_LIFECYCLE_EVENTS)[number];

export interface CardActionDefinition {
  id: string;
  trigger: CardActionTrigger;
  selections: CardActionSelection[];
  inputs?: CardActionInput[];
  steps: CardActionStep[];
  alternatives?: CardActionAlternative[];
  /**
   * `several`: the player picks one or more distinct alternatives, and the
   * action's own steps run once for each one picked (Champion's Edge: 1 Hope
   * per option, no option twice). Absent: exactly one alternative.
   */
  alternativeChoice?: "several";
  usageStateId?: string;
  condition?: CardCondition;
  completedRollSourceActionId?: string;
  /**
   * A session event that also runs this manual action. The card still offers
   * the action, so the rule can be applied without running the event.
   */
  lifecycleEvent?: CardActionLifecycleEvent;
}

export interface CardDowntimeDeclaration {
  rest: CardDowntimeRest;
  effect: CardDowntimeEffect;
  move?: CardDowntimeMove;
  /**
   * A toggle state of the same feature. When present, the declaration applies
   * only while the player has that toggle on.
   */
  toggle?: string;
}

export interface CardFeatureDefinition {
  id: string;
  mechanicalCoverage: MechanicalCoverage;
  manualReason?: string;
  position?: "top" | "bottom";
  activation?: CardCondition;
  /**
   * Independent Domain Card choices this feature grants when its card is
   * acquired. Each is a Builder acquisition owned by this feature; it spends no
   * Advancement point and does not replace the Level's normal Domain Card.
   */
  domainCardGrants?: number;
  /**
   * This feature lets the character give up one feature of their ancestry
   * and assume one of another (Shapeshifter's Change Shape). The Builder and
   * the card offer the choice; the record keeps it on the ancestry card.
   */
  ancestryFeatureSwap?: true;
  /**
   * Declares that this feature changes the rest itself (an extra downtime
   * move, a Long Rest move on a Short Rest, a new move, a change to a move's
   * result, or a restriction on a move). The rest module shows the feature's
   * official text where it applies; nothing is automated or enforced.
   */
  downtime?: CardDowntimeDeclaration;
  states: CardStateDefinition[];
  mechanics: CardMechanic[];
  actions: CardActionDefinition[];
}

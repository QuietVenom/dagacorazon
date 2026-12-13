import {
  CARD_DICE_SIZES,
  CARD_LIFECYCLE_EVENTS,
  CARD_REFRESH_PERIODS,
  CARD_STATE_KINDS,
  CARD_USE_CONSUMPTION,
} from "@/lib/card-types/primitives";
import {
  LOCAL_ID_PATTERN,
  isFiniteNumber,
  isOneOf,
  isRecord,
  type CardCatalogValidationIssue,
} from "@/lib/card-validation/primitives";
import {
  hasInvalidCardDieUpgrades,
  hasInvalidLevelDieUpgrades,
  validateDice,
  validateExpression,
} from "@/lib/card-validation/expressions";

export interface ValidatedFeatureStates {
  stateIds: Set<string>;
  stateKinds: Map<string, unknown>;
}

export function validateFeatureStates(
  states: unknown[],
  path: string,
  issues: CardCatalogValidationIssue[],
): ValidatedFeatureStates {
  const stateIds = new Set<string>();
  const stateKinds = new Map<string, unknown>();
  states.forEach((state, index) => {
    const statePath = `${path}.states[${index}]`;
    if (!isRecord(state)) {
      issues.push({ path: statePath, message: "Expected a card state definition." });
      return;
    }
    if (typeof state.id !== "string" || !LOCAL_ID_PATTERN.test(state.id)) {
      issues.push({ path: `${statePath}.id`, message: "Expected a canonical kebab-case state ID." });
    } else if (stateIds.has(state.id)) {
      issues.push({ path: `${statePath}.id`, message: "Duplicate state ID." });
    } else {
      stateIds.add(state.id);
      stateKinds.set(state.id, state.kind);
    }
    if (!isOneOf(state.kind, CARD_STATE_KINDS)) {
      issues.push({ path: `${statePath}.kind`, message: "Unknown card state kind." });
    }
  });

  states.forEach((state, index) => {
    if (!isRecord(state)) return;
    const statePath = `${path}.states[${index}]`;
    if (typeof state.label !== "string" || !state.label.trim()) {
      issues.push({ path: `${statePath}.label`, message: "State label is required." });
    }
    if (
      state.control !== undefined &&
      (state.kind !== "mode" ||
        (state.control !== "module" && state.control !== "beastform"))
    ) {
      issues.push({ path: `${statePath}.control`, message: "Expected `module` or `beastform` on a mode state." });
    }
    if (Array.isArray(state.transitions)) {
      state.transitions.forEach((transition, transitionIndex) => {
        const transitionPath = `${statePath}.transitions[${transitionIndex}]`;
        if (!isRecord(transition) || !isOneOf(transition.event, CARD_LIFECYCLE_EVENTS)) {
          issues.push({ path: transitionPath, message: "Invalid lifecycle transition." });
          return;
        }
        if (transition.operation === "set") {
          validateExpression(transition.value, `${transitionPath}.value`, stateIds, issues);
        } else if (transition.operation === "decrement") {
          if ((state.kind !== "counter" && state.kind !== "tokens") || !Number.isSafeInteger(transition.amount) || Number(transition.amount) < 1) {
            issues.push({ path: `${transitionPath}.amount`, message: "Decrement requires a positive amount and a counter or token state." });
          }
        } else if (transition.operation === "roll") {
          validateDice(transition.dice, `${transitionPath}.dice`, stateIds, issues);
        } else if (transition.operation !== "clear") {
          issues.push({ path: `${transitionPath}.operation`, message: "Unknown transition operation." });
        }
      });
    }
    if (state.kind === "counter" || state.kind === "tokens") {
      if (state.whenEmpty !== undefined && state.whenEmpty !== "rollDisadvantage") {
        issues.push({ path: `${statePath}.whenEmpty`, message: "Unknown empty-state effect." });
      }
      if (state.initial !== undefined) validateExpression(state.initial, `${statePath}.initial`, stateIds, issues);
      if (state.maximum !== undefined) validateExpression(state.maximum, `${statePath}.maximum`, stateIds, issues);
      if (
        state.minimum !== undefined &&
        (!Number.isSafeInteger(state.minimum) || Number(state.minimum) < 0)
      ) {
        issues.push({ path: `${statePath}.minimum`, message: "Tracker minimum must be a safe nonnegative integer." });
      }
      if (
        isRecord(state.initial) &&
        state.initial.kind === "constant" &&
        (!Number.isSafeInteger(state.initial.value) || Number(state.initial.value) < Number(state.minimum ?? 0))
      ) {
        issues.push({ path: `${statePath}.initial`, message: "Tracker initial value must be a safe integer within its lower bound." });
      }
      if (
        isRecord(state.maximum) &&
        state.maximum.kind === "constant" &&
        (!Number.isSafeInteger(state.maximum.value) || Number(state.maximum.value) < Number(state.minimum ?? 0))
      ) {
        issues.push({ path: `${statePath}.maximum`, message: "Tracker maximum must be a safe integer at or above its lower bound." });
      }
    } else if (state.kind === "storedResults") {
      if (!isOneOf(state.die, CARD_DICE_SIZES)) issues.push({ path: `${statePath}.die`, message: "Unsupported die size." });
      if (state.cardUpgrades !== undefined && hasInvalidCardDieUpgrades(state.cardUpgrades)) {
        issues.push({ path: `${statePath}.cardUpgrades`, message: "Invalid card-based die upgrades." });
      }
      validateExpression(state.capacity, `${statePath}.capacity`, stateIds, issues);
    } else if (state.kind === "dicePool") {
      if (!isOneOf(state.die, CARD_DICE_SIZES)) issues.push({ path: `${statePath}.die`, message: "Unsupported die size." });
      if (state.capacity !== undefined) validateExpression(state.capacity, `${statePath}.capacity`, stateIds, issues);
      if (state.upgrades !== undefined && hasInvalidLevelDieUpgrades(state.upgrades)) {
        issues.push({ path: `${statePath}.upgrades`, message: "Invalid level-based die upgrades." });
      }
      if (state.cardUpgrades !== undefined && hasInvalidCardDieUpgrades(state.cardUpgrades)) {
        issues.push({ path: `${statePath}.cardUpgrades`, message: "Invalid card-based die upgrades." });
      }
    } else if (state.kind === "stepDie") {
      if (!isOneOf(state.die, CARD_DICE_SIZES) || !Number.isInteger(state.initialFace) || Number(state.initialFace) < 1 || Number(state.initialFace) > Number(state.die)) {
        issues.push({ path: statePath, message: "Invalid step die configuration." });
      }
      if (state.upgrades !== undefined && hasInvalidLevelDieUpgrades(state.upgrades)) {
        issues.push({ path: `${statePath}.upgrades`, message: "Invalid level-based die upgrades." });
      }
      if (state.cardUpgrades !== undefined && hasInvalidCardDieUpgrades(state.cardUpgrades)) {
        issues.push({ path: `${statePath}.cardUpgrades`, message: "Invalid card-based die upgrades." });
      }
      if (state.overflow !== undefined && (!isRecord(state.overflow) || typeof state.overflow.stateId !== "string" || typeof state.overflow.value !== "string")) {
        issues.push({ path: `${statePath}.overflow`, message: "Invalid step die overflow transition." });
      } else if (isRecord(state.overflow) && stateKinds.get(String(state.overflow.stateId)) !== "mode") {
        issues.push({ path: `${statePath}.overflow.stateId`, message: "Step die overflow must reference a mode state." });
      }
    } else if (state.kind === "toggle") {
      if (typeof state.default !== "boolean") issues.push({ path: `${statePath}.default`, message: "Expected a boolean default." });
    } else if (state.kind === "mode") {
      if (!Array.isArray(state.options) || state.options.length === 0 || !state.options.every((option) => typeof option === "string" && option.length > 0) || !state.options.includes(state.default)) {
        issues.push({ path: statePath, message: "Mode options must include the default value." });
      }
    } else if (state.kind === "selectedValue") {
      if (
        !isFiniteNumber(state.minimum) ||
        !isFiniteNumber(state.maximum) ||
        !isFiniteNumber(state.default) ||
        state.minimum > state.maximum ||
        state.default < state.minimum ||
        state.default > state.maximum
      ) {
        issues.push({ path: statePath, message: "Invalid selected value range or default." });
      }
      if (state.changeWindow !== undefined && state.changeWindow !== "longRest") {
        issues.push({ path: `${statePath}.changeWindow`, message: "Unknown selected value change window." });
      }
    } else if (state.kind === "beastform") {
      if (state.default !== null) {
        issues.push({ path: `${statePath}.default`, message: "Beastform state must default to null." });
      }
    } else if (state.kind === "usage") {
      validateExpression(state.limit, `${statePath}.limit`, stateIds, issues);
      if (!isOneOf(state.consume, CARD_USE_CONSUMPTION)) issues.push({ path: `${statePath}.consume`, message: "Unknown usage consumption policy." });
      if (!isOneOf(state.refresh, CARD_REFRESH_PERIODS)) issues.push({ path: `${statePath}.refresh`, message: "Unknown usage refresh period." });
    } else if (state.kind === "textNote") {
      if (!Number.isInteger(state.maximumLength) || Number(state.maximumLength) < 1 || Number(state.maximumLength) > 500) {
        issues.push({ path: `${statePath}.maximumLength`, message: "Text notes require a maximum length from 1 through 500." });
      }
      if (typeof state.default !== "string" || state.default.length > Number(state.maximumLength)) {
        issues.push({ path: `${statePath}.default`, message: "Text note default exceeds its configured bound." });
      }
    } else if (state.kind === "multiSelect") {
      if (
        !Array.isArray(state.options) ||
        state.options.length === 0 ||
        !state.options.every((option) => typeof option === "string" && option.length > 0) ||
        new Set(state.options).size !== state.options.length ||
        !Number.isInteger(state.exact) ||
        Number(state.exact) < 1 ||
        Number(state.exact) > state.options.length
      ) {
        issues.push({ path: statePath, message: "Multi-selection requires unique options and a valid exact count." });
      }
    } else if (state.kind === "experienceBonus") {
      const tiers = Array.isArray(state.tiers) ? state.tiers : [];
      if (
        tiers.length === 0 ||
        !tiers.every(
          (tier) =>
            Number.isInteger(tier?.count) &&
            Number(tier.count) >= 1 &&
            Number.isInteger(tier?.bonus) &&
            Number(tier.bonus) >= 1,
        ) ||
        new Set(tiers.map((tier) => tier.count)).size !== tiers.length
      ) {
        issues.push({ path: `${statePath}.tiers`, message: "An Experience bonus requires tiers with unique positive counts and positive bonuses." });
      }
    }
  });
  return { stateIds, stateKinds };
}


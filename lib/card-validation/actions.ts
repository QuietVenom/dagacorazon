import { CARD_ACTION_LIFECYCLE_EVENTS } from "@/lib/card-types/primitives";
import {
  CARD_ACTION_STEP_ROLES,
  CARD_ROLL_TYPES,
} from "@/lib/card-types/primitives";
import {
  LOCAL_ID_PATTERN,
  isFiniteNumber,
  isOneOf,
  isRecord,
  type CardCatalogValidationIssue,
} from "@/lib/card-validation/primitives";
import {
  collectActionInputReferences,
  validateExpression,
} from "@/lib/card-validation/expressions";
import { validateCondition } from "@/lib/card-validation/conditions";

export function validateFeatureActions(
  actions: unknown[],
  path: string,
  stateIds: ReadonlySet<string>,
  stateKinds: ReadonlyMap<string, unknown>,
  mechanicsById: ReadonlyMap<string, Record<string, unknown>>,
  issues: CardCatalogValidationIssue[],
): Set<string> {
  const actionIds = new Set<string>();
  const referencedMechanics = new Set<string>();
  actions.forEach((action, index) => {
    const actionPath = `${path}.actions[${index}]`;
    if (!isRecord(action)) {
      issues.push({ path: actionPath, message: "Expected a card action." });
      return;
    }
    if (typeof action.id !== "string" || !LOCAL_ID_PATTERN.test(action.id)) {
      issues.push({
        path: `${actionPath}.id`,
        message: "Expected a canonical kebab-case action ID.",
      });
    } else if (actionIds.has(action.id)) {
      issues.push({ path: `${actionPath}.id`, message: "Duplicate action ID." });
    } else {
      actionIds.add(action.id);
    }

    if (!isRecord(action.trigger)) {
      issues.push({
        path: `${actionPath}.trigger`,
        message: "Expected an action trigger.",
      });
    } else if (action.trigger.kind === "roll") {
      if (
        !isOneOf(action.trigger.rollType, CARD_ROLL_TYPES) ||
        (action.trigger.timing !== "unresolved" && action.trigger.timing !== "resolved")
      ) {
        issues.push({
          path: `${actionPath}.trigger`,
          message: "Invalid unresolved roll trigger.",
        });
      }
    } else if (action.trigger.kind === "dualityRoll") {
      if (action.trigger.timing !== "resolved") {
        issues.push({ path: `${actionPath}.trigger`, message: "Invalid Duality Roll trigger." });
      }
    } else if (action.trigger.kind === "incomingAttack") {
      if (action.trigger.timing !== "succeeded") {
        issues.push({ path: `${actionPath}.trigger`, message: "Invalid incoming attack trigger." });
      }
    } else if (action.trigger.kind === "traitRoll") {
      if (action.trigger.timing !== "before") {
        issues.push({ path: `${actionPath}.trigger`, message: "Invalid trait roll trigger." });
      }
    } else if (action.trigger.kind === "attack") {
      if (action.trigger.timing !== "succeeded" && action.trigger.timing !== "failed") {
        issues.push({ path: `${actionPath}.trigger`, message: "Invalid attack trigger." });
      }
    } else if (action.trigger.kind === "damage") {
      if (
        (action.trigger.timing !== "pending" && action.trigger.timing !== "completed") ||
        (action.trigger.direction !== "incoming" && action.trigger.direction !== "outgoing")
      ) {
        issues.push({ path: `${actionPath}.trigger`, message: "Invalid incoming damage trigger." });
      }
    } else if (action.trigger.kind === "fearGain") {
      if (action.trigger.timing !== "pending" || action.trigger.recipient !== "gm") {
        issues.push({ path: `${actionPath}.trigger`, message: "Invalid GM Fear trigger." });
      }
    } else if (action.trigger.kind === "resourceChange") {
      if (
        action.trigger.timing !== "pending" ||
        (action.trigger.resource !== "stress" && action.trigger.resource !== "hp") ||
        action.trigger.target !== "self"
      ) {
        issues.push({ path: `${actionPath}.trigger`, message: "Invalid pending resource trigger." });
      }
    } else if (action.trigger.kind !== "manual") {
      issues.push({
        path: `${actionPath}.trigger.kind`,
        message: "Unknown action trigger.",
      });
    }

    if (action.condition !== undefined) {
      validateCondition(
        action.condition,
        `${actionPath}.condition`,
        stateIds,
        issues,
      );
    }
    if (action.completedRollSourceActionId !== undefined && (typeof action.completedRollSourceActionId !== "string" || !LOCAL_ID_PATTERN.test(action.completedRollSourceActionId))) {
      issues.push({ path: `${actionPath}.completedRollSourceActionId`, message: "Expected a canonical linked action ID." });
    }
    if (action.lifecycleEvent !== undefined) {
      if (!isOneOf(action.lifecycleEvent, CARD_ACTION_LIFECYCLE_EVENTS)) {
        issues.push({ path: `${actionPath}.lifecycleEvent`, message: "Unknown action lifecycle event." });
      }
      const trigger = action.trigger as { kind?: unknown } | undefined;
      if (
        trigger?.kind !== "manual" ||
        (Array.isArray(action.selections) && action.selections.length > 0) ||
        action.inputs !== undefined ||
        action.alternatives !== undefined
      ) {
        issues.push({ path: `${actionPath}.lifecycleEvent`, message: "A lifecycle action must be a manual action with no selections, inputs, or alternatives." });
      }
    }
    const inputIds = new Set<string>();
    if (action.inputs !== undefined) {
      if (!Array.isArray(action.inputs)) {
        issues.push({ path: `${actionPath}.inputs`, message: "Action inputs must be an array." });
      } else {
        action.inputs.forEach((input, inputIndex) => {
          const inputPath = `${actionPath}.inputs[${inputIndex}]`;
          if (!isRecord(input) || typeof input.id !== "string" || !LOCAL_ID_PATTERN.test(input.id) || inputIds.has(input.id) || input.kind !== "number" || typeof input.label !== "string" || !input.label.trim() || !Number.isInteger(input.default)) {
            issues.push({ path: inputPath, message: "Invalid bounded numeric action input." });
            return;
          }
          inputIds.add(input.id);
          const defaultValue = Number(input.default);
          validateExpression(input.minimum, `${inputPath}.minimum`, stateIds, issues);
          validateExpression(input.maximum, `${inputPath}.maximum`, stateIds, issues);
          if (
            isRecord(input.minimum) &&
            input.minimum.kind === "constant" &&
            isFiniteNumber(input.minimum.value) &&
            isRecord(input.maximum) &&
            input.maximum.kind === "constant" &&
            isFiniteNumber(input.maximum.value)
          ) {
            if (input.minimum.value > input.maximum.value) {
              issues.push({ path: inputPath, message: "Action input minimum cannot exceed maximum." });
            } else if (
              defaultValue < input.minimum.value ||
              defaultValue > input.maximum.value
            ) {
              issues.push({ path: `${inputPath}.default`, message: "Action input default must be within its declared bounds." });
            }
          }
        });
      }
    }
    const directStepIds = Array.isArray(action.steps)
      ? action.steps
          .filter(isRecord)
          .map((step) => step.mechanicId)
          .filter((id): id is string => typeof id === "string")
      : [];
    if (new Set(directStepIds).size !== directStepIds.length) {
      issues.push({
        path: `${actionPath}.steps`,
        message: "An action cannot execute the same feature operation more than once.",
      });
    }
    if (
      action.usageStateId !== undefined &&
      stateKinds.get(String(action.usageStateId)) !== "usage"
    ) {
      issues.push({
        path: `${actionPath}.usageStateId`,
        message: "Action references an unknown usage state.",
      });
    }

    const selectionIds = new Set<string>();
    if (!Array.isArray(action.selections)) {
      issues.push({
        path: `${actionPath}.selections`,
        message: "Action selections must be an array.",
      });
    } else {
      action.selections.forEach((selection, selectionIndex) => {
        const selectionPath = `${actionPath}.selections[${selectionIndex}]`;
        if (
          isRecord(selection) &&
          selection.kind === "experience" &&
          typeof selection.id === "string" &&
          LOCAL_ID_PATTERN.test(selection.id) &&
          !selectionIds.has(selection.id)
        ) {
          selectionIds.add(selection.id);
          return;
        }
        if (
          !isRecord(selection) ||
          typeof selection.id !== "string" ||
          !LOCAL_ID_PATTERN.test(selection.id) ||
          selection.kind !== "card" ||
          selection.family !== "domain" ||
          (selection.zone !== "vault" && selection.zone !== "loadout") ||
          selection.count !== 1
        ) {
          issues.push({
            path: selectionPath,
            message: "Invalid single Domain Card vault selection.",
          });
          return;
        }
        if (selectionIds.has(selection.id)) {
          issues.push({
            path: `${selectionPath}.id`,
            message: "Duplicate action selection ID.",
          });
        }
        selectionIds.add(selection.id);
      });
    }

    const validateSteps = (steps: unknown, stepsPath: string) => {
      if (!Array.isArray(steps)) {
        issues.push({ path: stepsPath, message: "Action steps must be an array." });
        return;
      }
      steps.forEach((step, stepIndex) => {
      const stepPath = `${stepsPath}[${stepIndex}]`;
      if (
        !isRecord(step) ||
        typeof step.mechanicId !== "string" ||
        !isOneOf(step.role, CARD_ACTION_STEP_ROLES)
      ) {
        issues.push({ path: stepPath, message: "Invalid action step." });
        return;
      }
      const mechanic = mechanicsById.get(step.mechanicId);
      if (!mechanic) {
        issues.push({
          path: `${stepPath}.mechanicId`,
          message: "Action references an unknown mechanic.",
        });
        return;
      }
      referencedMechanics.add(step.mechanicId);
      for (const inputId of collectActionInputReferences(mechanic)) {
        if (!inputIds.has(inputId)) {
          issues.push({
            path: `${stepPath}.mechanicId`,
            message: `Mechanic references undeclared action input ${inputId}.`,
          });
        }
      }
      if (
        (mechanic.kind === "rollModifier" ||
          mechanic.kind === "cardSwap" ||
          mechanic.kind === "triggerMutation" ||
          mechanic.kind === "rollTransform") &&
        step.role !== "effect"
      ) {
        issues.push({ path: stepPath, message: "Action result mechanics must be effects." });
      }
      if (
        mechanic.kind === "cardSwap" &&
        !selectionIds.has(String(mechanic.incomingSelectionId))
      ) {
        issues.push({
          path: `${stepPath}.mechanicId`,
          message: "Card swap references an unknown action selection.",
        });
      }
      if (
        mechanic.kind === "selectedCardMove" &&
        !selectionIds.has(String(mechanic.selectionId))
      ) {
        issues.push({
          path: `${stepPath}.mechanicId`,
          message: "Selected card move references an unknown action selection.",
        });
      }
      if (
        mechanic.kind === "rollModifier" &&
        (!isRecord(action.trigger) ||
          !(
            (mechanic.appliesTo === "triggeringRoll" &&
              ((action.trigger.kind === "roll" &&
                action.trigger.rollType === mechanic.rollType) ||
                (action.trigger.kind === "traitRoll" && mechanic.rollType === "trait") ||
                (action.trigger.kind === "damage" && mechanic.rollType === "damage"))) ||
            (mechanic.appliesTo === "relatedDamageRoll" &&
              action.trigger.kind === "attack" &&
              mechanic.rollType === "damage")
          ))
      ) {
        issues.push({
          path: stepPath,
          message: "Roll modifier must match its action roll trigger.",
        });
      }
      });
    };

    const alternatives = action.alternatives;
    if (!Array.isArray(action.steps)) {
      issues.push({ path: `${actionPath}.steps`, message: "Action steps must be an array." });
    }
    if (alternatives !== undefined && !Array.isArray(alternatives)) {
      issues.push({ path: `${actionPath}.alternatives`, message: "Action alternatives must be an array." });
    }
    if (
      action.alternativeChoice !== undefined &&
      (action.alternativeChoice !== "several" || !Array.isArray(alternatives) || alternatives.length < 2)
    ) {
      issues.push({ path: `${actionPath}.alternativeChoice`, message: "Only an action with two or more alternatives can take several." });
    }
    if (
      Array.isArray(action.steps) &&
      action.steps.length === 0 &&
      (!Array.isArray(alternatives) || alternatives.length === 0) &&
      stateKinds.get(String(action.usageStateId)) !== "usage"
    ) {
      issues.push({ path: `${actionPath}.steps`, message: "An action needs steps, alternatives, or a declared usage state." });
    }
    validateSteps(action.steps, `${actionPath}.steps`);

    if (Array.isArray(alternatives)) {
      const alternativeIds = new Set<string>();
      alternatives.forEach((alternative, alternativeIndex) => {
        const alternativePath = `${actionPath}.alternatives[${alternativeIndex}]`;
        if (!isRecord(alternative)) {
          issues.push({ path: alternativePath, message: "Expected an action alternative." });
          return;
        }
        if (
          typeof alternative.id !== "string" ||
          !LOCAL_ID_PATTERN.test(alternative.id) ||
          alternativeIds.has(alternative.id)
        ) {
          issues.push({ path: `${alternativePath}.id`, message: "Expected a unique canonical alternative ID." });
        } else {
          alternativeIds.add(alternative.id);
        }
        if (typeof alternative.label !== "string" || !alternative.label.trim()) {
          issues.push({ path: `${alternativePath}.label`, message: "Alternative label is required." });
        }
        if (alternative.condition !== undefined) {
          validateCondition(alternative.condition, `${alternativePath}.condition`, stateIds, issues);
        }
        if (
          !Array.isArray(alternative.steps) ||
          (alternative.steps.length === 0 &&
            (!Array.isArray(action.steps) || action.steps.length === 0) &&
            stateKinds.get(String(action.usageStateId)) !== "usage")
        ) {
          issues.push({ path: `${alternativePath}.steps`, message: "An alternative needs a step unless the action already applies a cost or usage." });
        }
        validateSteps(alternative.steps, `${alternativePath}.steps`);
      });
    }
  });
  return referencedMechanics;
}

export function validateMechanicReachability(
  mechanicsById: ReadonlyMap<string, Record<string, unknown>>,
  referencedMechanics: ReadonlySet<string>,
  path: string,
  issues: CardCatalogValidationIssue[],
): void {
  for (const [mechanicId, mechanic] of mechanicsById) {
    if (
      mechanic.kind === "statModifier" ||
      mechanic.kind === "damageProficiencyModifier" ||
      mechanic.kind === "weaponDamageBonus" ||
      mechanic.kind === "resourceRestriction" ||
      mechanic.kind === "usageLimitBonus" ||
      mechanic.kind === "attackRange" ||
      mechanic.kind === "recallCostReduction" ||
      mechanic.kind === "damageImmunity"
    ) continue;
    if (!referencedMechanics.has(mechanicId)) {
      issues.push({
        path: `${path}.mechanics.${mechanicId}`,
        message: `Executable mechanic ${mechanicId} is not reachable from an action.`,
      });
    }
  }
}


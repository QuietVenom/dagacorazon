import {
  CARD_EFFECT_EXPIRATIONS,
  CARD_ROLL_TYPES,
} from "@/lib/card-types/primitives";
import { EQUIPMENT_RANGES } from "@/lib/equipment-effects";
import { PLAYER_STAT_KEYS } from "@/lib/player-stat";
import { isPlayerResourceOperation } from "@/lib/player-resource";
import {
  LOCAL_ID_PATTERN,
  TRAIT_KEYS,
  isFiniteNumber,
  isOneOf,
  isRecord,
  type CardCatalogValidationIssue,
} from "@/lib/card-validation/primitives";
import {
  expressionReferencesTrait,
  validateDice,
  validateExpression,
} from "@/lib/card-validation/expressions";
import { validateCondition } from "@/lib/card-validation/conditions";
import { ATTACK_RANGES } from "@/lib/card-types/features";

export function validateFeatureMechanics(
  mechanics: unknown[],
  path: string,
  cardFamily: unknown,
  stateIds: ReadonlySet<string>,
  issues: CardCatalogValidationIssue[],
): Map<string, Record<string, unknown>> {
  const mechanicsById = new Map<string, Record<string, unknown>>();
  mechanics.forEach((mechanic, index) => {
    const mechanicPath = `${path}.mechanics[${index}]`;
    if (!isRecord(mechanic)) {
      issues.push({ path: mechanicPath, message: "Expected a card mechanic." });
      return;
    }
    if (typeof mechanic.id !== "string" || !LOCAL_ID_PATTERN.test(mechanic.id)) {
      issues.push({ path: `${mechanicPath}.id`, message: "Expected a canonical kebab-case mechanic ID." });
    } else if (mechanicsById.has(mechanic.id)) {
      issues.push({ path: `${mechanicPath}.id`, message: "Duplicate mechanic ID." });
    } else {
      mechanicsById.set(mechanic.id, mechanic);
    }
    if (mechanic.condition !== undefined) validateCondition(mechanic.condition, `${mechanicPath}.condition`, stateIds, issues);
    if (mechanic.kind === "roll") {
      if (!isOneOf(mechanic.rollType, CARD_ROLL_TYPES)) issues.push({ path: `${mechanicPath}.rollType`, message: "Unknown roll type." });
      if (mechanic.trait !== undefined && mechanic.trait !== "spellcast" && mechanic.trait !== "choice" && !isOneOf(mechanic.trait, TRAIT_KEYS)) issues.push({ path: `${mechanicPath}.trait`, message: "Expected a canonical English trait key." });
      if (mechanic.trait === "choice" && mechanic.rollType !== "attack") issues.push({ path: `${mechanicPath}.trait`, message: "Only an Attack Roll leaves its trait to the player." });
      if (mechanic.rollType === "attack" && mechanic.trait === undefined) issues.push({ path: `${mechanicPath}.trait`, message: "An Attack Roll states its trait, or `choice`." });
      // A Spellcast Roll states whether it is a Spellcast Roll (Attack).
      if (mechanic.rollType === "spellcast" && typeof mechanic.attack !== "boolean") issues.push({ path: `${mechanicPath}.attack`, message: "A Spellcast Roll declares whether it is an attack." });
      if (mechanic.rollType !== "spellcast" && mechanic.attack !== undefined) issues.push({ path: `${mechanicPath}.attack`, message: "Only a Spellcast Roll declares whether it is an attack." });
      if (mechanic.difficulty !== undefined && !isFiniteNumber(mechanic.difficulty)) issues.push({ path: `${mechanicPath}.difficulty`, message: "Expected a finite difficulty." });
      if (mechanic.dice !== undefined) validateDice(mechanic.dice, `${mechanicPath}.dice`, stateIds, issues);
      if (mechanic.modifier !== undefined) validateExpression(mechanic.modifier, `${mechanicPath}.modifier`, stateIds, issues);
      if (mechanic.stateDieId !== undefined && !stateIds.has(String(mechanic.stateDieId))) {
        issues.push({ path: `${mechanicPath}.stateDieId`, message: "References an unknown die state." });
      }
      if (mechanic.summaryStateId !== undefined && !stateIds.has(String(mechanic.summaryStateId))) {
        issues.push({ path: `${mechanicPath}.summaryStateId`, message: "Roll summary references an unknown state." });
      }
      if (mechanic.damageType !== undefined && !isOneOf(mechanic.damageType, ["physical", "magic"] as const)) issues.push({ path: `${mechanicPath}.damageType`, message: "Unknown damage type." });
      if (mechanic.summary !== undefined && mechanic.summary !== "highest") issues.push({ path: `${mechanicPath}.summary`, message: "Unknown roll summary." });
    } else if (mechanic.kind === "resource") {
      if (!isPlayerResourceOperation(mechanic.resource, mechanic.operation)) {
        issues.push({ path: mechanicPath, message: "Invalid character resource operation." });
      }
      validateExpression(mechanic.amount, `${mechanicPath}.amount`, stateIds, issues);
    } else if (mechanic.kind === "statModifier") {
      if (!isOneOf(mechanic.stat, PLAYER_STAT_KEYS)) issues.push({ path: `${mechanicPath}.stat`, message: "Expected a canonical English player stat key." });
      if (mechanic.operation !== "add" && mechanic.operation !== "set") issues.push({ path: `${mechanicPath}.operation`, message: "Unknown stat operation." });
      validateExpression(mechanic.value, `${mechanicPath}.value`, stateIds, issues);
      if (isOneOf(mechanic.stat, TRAIT_KEYS) && expressionReferencesTrait(mechanic.value)) {
        issues.push({ path: `${mechanicPath}.value`, message: "Trait modifiers cannot depend on resolved traits because that creates a dependency cycle." });
      }
      if (mechanic.expires !== undefined && !isOneOf(mechanic.expires, CARD_EFFECT_EXPIRATIONS)) {
        issues.push({ path: `${mechanicPath}.expires`, message: "Unknown effect expiration." });
      }
      if (mechanic.scope !== undefined && mechanic.scope !== "active" && mechanic.scope !== "owned") {
        issues.push({ path: `${mechanicPath}.scope`, message: "Unknown stat modifier scope." });
      }
    } else if (mechanic.kind === "weaponDamageBonus") {
      if (!isOneOf(mechanic.scope, ["allWeapons", "primaryWeapon", "secondaryWeapon"] as const)) issues.push({ path: `${mechanicPath}.scope`, message: "Unknown weapon scope." });
      if (mechanic.withinRange !== undefined && !isOneOf(mechanic.withinRange, EQUIPMENT_RANGES)) issues.push({ path: `${mechanicPath}.withinRange`, message: "Unknown range." });
      if (!Array.isArray(mechanic.highestTrait) || mechanic.highestTrait.length === 0 || !mechanic.highestTrait.every((trait) => isOneOf(trait, TRAIT_KEYS))) {
        issues.push({ path: `${mechanicPath}.highestTrait`, message: "Expected one or more canonical English trait keys." });
      }
    } else if (mechanic.kind === "damageProficiencyModifier") {
      if (mechanic.operation !== "add") {
        issues.push({
          path: `${mechanicPath}.operation`,
          message: "Damage Proficiency modifiers currently support only add.",
        });
      }
      validateExpression(
        mechanic.value,
        `${mechanicPath}.value`,
        stateIds,
        issues,
      );
    } else if (mechanic.kind === "resourceRestriction") {
      if (!isPlayerResourceOperation(mechanic.resource, mechanic.operation)) {
        issues.push({ path: mechanicPath, message: "Invalid restricted character resource operation." });
      }
    } else if (mechanic.kind === "damageImmunity") {
      if (mechanic.damageType !== "physical" && mechanic.damageType !== "magic") {
        issues.push({ path: `${mechanicPath}.damageType`, message: "Unsupported damage immunity type." });
      }
    } else if (mechanic.kind === "rollModifier") {
      if (!isOneOf(mechanic.rollType, CARD_ROLL_TYPES)) {
        issues.push({
          path: `${mechanicPath}.rollType`,
          message: "Unknown roll type.",
        });
      }
      if (mechanic.operation !== "add") {
        issues.push({
          path: `${mechanicPath}.operation`,
          message: "Roll modifiers currently support only add.",
        });
      }
      if (
        mechanic.appliesTo !== "triggeringRoll" &&
        mechanic.appliesTo !== "relatedDamageRoll"
      ) {
        issues.push({
          path: `${mechanicPath}.appliesTo`,
          message: "Unknown roll modifier target.",
        });
      }
      validateExpression(
        mechanic.value,
        `${mechanicPath}.value`,
        stateIds,
        issues,
      );
    } else if (mechanic.kind === "state") {
      if (mechanic.on !== undefined) {
        // The state belongs to another card; the catalog checks it exists.
        if (
          !isRecord(mechanic.on) ||
          typeof mechanic.on.definitionId !== "string" ||
          typeof mechanic.on.featureId !== "string"
        ) {
          issues.push({ path: `${mechanicPath}.on`, message: "Expected the card and feature that hold the state." });
        }
      } else if (!stateIds.has(String(mechanic.stateId))) {
        issues.push({ path: `${mechanicPath}.stateId`, message: "References an unknown card state." });
      }
      if (
        !isOneOf(
          mechanic.operation,
          ["set", "clear", "increment", "decrement", "spend", "advance", "store"] as const,
        )
      ) {
        issues.push({ path: `${mechanicPath}.operation`, message: "Unknown state operation." });
      }
      if (mechanic.amount !== undefined) {
        validateExpression(mechanic.amount, `${mechanicPath}.amount`, stateIds, issues);
      }
      if (mechanic.operation === "set" && mechanic.value === undefined && mechanic.amount === undefined) {
        issues.push({ path: `${mechanicPath}.value`, message: "Set operations require a value or numeric amount." });
      }
    } else if (mechanic.kind === "external") {
      if (!isOneOf(mechanic.target, ["ally", "gm", "table"] as const)) {
        issues.push({ path: `${mechanicPath}.target`, message: "Unknown external target kind." });
      }
      if (typeof mechanic.effect !== "string" || !LOCAL_ID_PATTERN.test(mechanic.effect)) {
        issues.push({ path: `${mechanicPath}.effect`, message: "Expected a canonical external effect ID." });
      }
      if (mechanic.amount !== undefined) {
        validateExpression(mechanic.amount, `${mechanicPath}.amount`, stateIds, issues);
      }
    } else if (mechanic.kind === "rollTransform") {
      if (!isOneOf(mechanic.operation, ["rerollSelected", "rerollDuality", "doubleSelected", "addDamageDie", "addStateDie"] as const)) {
        issues.push({ path: `${mechanicPath}.operation`, message: "Unknown roll transformation." });
      }
      if (mechanic.rollType !== "duality" && !isOneOf(mechanic.rollType, CARD_ROLL_TYPES)) {
        issues.push({ path: `${mechanicPath}.rollType`, message: "Unknown transformed roll type." });
      }
      if (mechanic.damageType !== undefined && mechanic.damageType !== "physical" && mechanic.damageType !== "magic") {
        issues.push({ path: `${mechanicPath}.damageType`, message: "Unknown damage type filter." });
      }
      if (mechanic.operation === "addStateDie" && !stateIds.has(String(mechanic.stateDieId))) {
        issues.push({ path: `${mechanicPath}.stateDieId`, message: "References an unknown dice state." });
      }
      if (
        mechanic.eligibleFaces !== undefined &&
        (!Array.isArray(mechanic.eligibleFaces) ||
          mechanic.eligibleFaces.length === 0 ||
          new Set(mechanic.eligibleFaces).size !== mechanic.eligibleFaces.length ||
          mechanic.eligibleFaces.some((face) => !Number.isInteger(face) || Number(face) < 1))
      ) {
        issues.push({ path: `${mechanicPath}.eligibleFaces`, message: "Eligible faces must be unique positive integers." });
      }
    } else if (mechanic.kind === "selectedCardMove") {
      if (typeof mechanic.selectionId !== "string" || !LOCAL_ID_PATTERN.test(mechanic.selectionId)) {
        issues.push({ path: `${mechanicPath}.selectionId`, message: "Expected a canonical selection ID." });
      }
      if (mechanic.destination !== "loadout" && mechanic.destination !== "vault") {
        issues.push({ path: `${mechanicPath}.destination`, message: "Unknown card destination." });
      }
    } else if (mechanic.kind === "experienceRoll") {
      if (typeof mechanic.selectionId !== "string" || !mechanic.selectionId) issues.push({ path: `${mechanicPath}.selectionId`, message: "Expected the selection that picks the Experience." });
      if (!isFiniteNumber(mechanic.multiplier) || mechanic.multiplier < 1) issues.push({ path: `${mechanicPath}.multiplier`, message: "Expected a multiplier of 1 or more." });
    } else if (mechanic.kind === "rollEdge") {
      if (mechanic.edge !== "advantage" && mechanic.edge !== "disadvantage") issues.push({ path: `${mechanicPath}.edge`, message: "Expected advantage or disadvantage." });
    } else if (mechanic.kind === "cardMove") {
      if (mechanic.destination !== "loadout" && mechanic.destination !== "vault") issues.push({ path: `${mechanicPath}.destination`, message: "Unknown card destination." });
      if (mechanic.permanent !== undefined && typeof mechanic.permanent !== "boolean") issues.push({ path: `${mechanicPath}.permanent`, message: "Expected a boolean permanent flag." });
      if (cardFamily !== "domain") {
        issues.push({
          path: mechanicPath,
          message: "Only Domain Cards can move between loadout and vault.",
        });
      }
    } else if (mechanic.kind === "cardSwap") {
      if (
        mechanic.outgoing !== "self" ||
        typeof mechanic.incomingSelectionId !== "string" ||
        !LOCAL_ID_PATTERN.test(mechanic.incomingSelectionId) ||
        (mechanic.recallCost !== "pay" && mechanic.recallCost !== "ignore")
      ) {
        issues.push({
          path: mechanicPath,
          message: "Invalid Domain Card swap configuration.",
        });
      }
      if (cardFamily !== "domain") {
        issues.push({
          path: mechanicPath,
          message: "Only Domain Cards can swap between loadout and vault.",
        });
      }
    } else if (mechanic.kind === "triggerMutation") {
      if (
        !isOneOf(
          mechanic.operation,
          [
            "swapDualityDice",
            "cancelFearGain",
            "replaceResource",
          ] as const,
        )
      ) {
        issues.push({ path: `${mechanicPath}.operation`, message: "Unknown trigger mutation." });
      } else if (mechanic.operation === "replaceResource") {
        if (mechanic.target !== "self") {
          issues.push({ path: `${mechanicPath}.target`, message: "Unknown replacement target." });
        }
        for (const side of ["from", "to"] as const) {
          const resource = mechanic[side];
          if (
            !isRecord(resource) ||
            !isPlayerResourceOperation(resource.resource, resource.operation)
          ) {
            issues.push({ path: `${mechanicPath}.${side}`, message: "Invalid replacement resource." });
          }
        }
        validateExpression(mechanic.amount, `${mechanicPath}.amount`, stateIds, issues);
      }
    } else if (mechanic.kind === "attackRange") {
      if (
        !isOneOf(mechanic.from, ATTACK_RANGES) ||
        !isOneOf(mechanic.to, ATTACK_RANGES) ||
        mechanic.from === mechanic.to
      ) {
        issues.push({ path: mechanicPath, message: "An attack range change needs two different ranges." });
      }
    } else if (mechanic.kind === "recallCostReduction") {
      if (!Number.isInteger(mechanic.amount) || Number(mechanic.amount) < 1) {
        issues.push({ path: `${mechanicPath}.amount`, message: "Expected a positive integer reduction." });
      }
      if (typeof mechanic.usageStateId !== "string" || !stateIds.has(mechanic.usageStateId)) {
        issues.push({ path: `${mechanicPath}.usageStateId`, message: "A recall cost reduction spends a use of its own feature." });
      }
    } else if (mechanic.kind === "usageLimitBonus") {
      if (
        !isRecord(mechanic.target) ||
        typeof mechanic.target.definitionId !== "string" ||
        mechanic.target.definitionId.length === 0 ||
        typeof mechanic.target.featureId !== "string" ||
        !LOCAL_ID_PATTERN.test(mechanic.target.featureId) ||
        typeof mechanic.target.stateId !== "string" ||
        !LOCAL_ID_PATTERN.test(mechanic.target.stateId)
      ) {
        issues.push({ path: `${mechanicPath}.target`, message: "Invalid usage limit bonus target." });
      }
      if (!Number.isInteger(mechanic.amount) || Number(mechanic.amount) < 1) {
        issues.push({ path: `${mechanicPath}.amount`, message: "Expected a positive integer bonus amount." });
      }
    } else {
      issues.push({ path: `${mechanicPath}.kind`, message: "Unknown card mechanic kind." });
    }
  });
  return mechanicsById;
}


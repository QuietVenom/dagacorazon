import {
  CARD_DICE_SIZES,
  CARD_RESOURCES,
  CARD_TRIGGER_REFERENCE_FIELDS,
} from "@/lib/card-types/primitives";
import { PLAYER_DOMAIN_KEYS } from "@/lib/player-character";
import {
  LOCAL_ID_PATTERN,
  TRAIT_KEYS,
  isFiniteNumber,
  isOneOf,
  isRecord,
  type CardCatalogValidationIssue,
} from "@/lib/card-validation/primitives";

export function validateExpression(
  value: unknown,
  path: string,
  stateIds: ReadonlySet<string>,
  issues: CardCatalogValidationIssue[],
): void {
  if (!isRecord(value)) {
    issues.push({ path, message: "Expected a numeric expression object." });
    return;
  }

  if (value.kind === "constant") {
    if (!isFiniteNumber(value.value)) {
      issues.push({ path: `${path}.value`, message: "Expected a finite number." });
    }
    return;
  }

  if (value.kind === "reference") {
    const sources = [
      "level",
      "proficiency",
      "spellcastTrait",
      "trait",
      "tracker",
      "loadoutDomainCount",
      "ownedDomainCount",
      "selectedCardLevel",
      "trigger",
      "completedRoll",
      "actionInput",
      "resource",
    ] as const;
    if (!isOneOf(value.source, sources)) {
      issues.push({ path: `${path}.source`, message: "Unknown numeric reference." });
      return;
    }
    if (value.source === "trait" && !isOneOf(value.trait, TRAIT_KEYS)) {
      issues.push({ path: `${path}.trait`, message: "Expected a canonical English trait key." });
    }
    if (
      value.source === "tracker" &&
      (typeof value.trackerId !== "string" || !stateIds.has(value.trackerId))
    ) {
      issues.push({ path: `${path}.trackerId`, message: "References an unknown card state." });
    }
    if (
      value.source === "selectedCardLevel" &&
      (typeof value.selectionId !== "string" || !LOCAL_ID_PATTERN.test(value.selectionId))
    ) {
      issues.push({ path: `${path}.selectionId`, message: "Expected a canonical card selection ID." });
    }
    if (
      (value.source === "loadoutDomainCount" ||
        value.source === "ownedDomainCount") &&
      !isOneOf(value.domain, PLAYER_DOMAIN_KEYS)
    ) {
      issues.push({ path: `${path}.domain`, message: "Expected a canonical English domain." });
    }
    if (
      value.source === "trigger" &&
      !isOneOf(value.field, CARD_TRIGGER_REFERENCE_FIELDS)
    ) {
      issues.push({ path: `${path}.field`, message: "Expected a typed trigger reference field." });
    }
    if (value.source === "completedRoll" && value.field !== "completedRollTotal") {
      issues.push({ path: `${path}.field`, message: "Expected the completed roll total field." });
    }
    if (
      value.source === "actionInput" &&
      (typeof value.inputId !== "string" || !LOCAL_ID_PATTERN.test(value.inputId))
    ) {
      issues.push({ path: `${path}.inputId`, message: "Expected a canonical action input ID." });
    }
    if (
      value.source === "resource" &&
      (!isOneOf(value.resource, CARD_RESOURCES) ||
        (value.resourceValue !== "current" && value.resourceValue !== "remainingCapacity"))
    ) {
      issues.push({
        path,
        message: "Resource references require a supported resource and current or remainingCapacity value.",
      });
    }
    for (const key of ["multiplier", "offset", "min", "max"] as const) {
      if (value[key] !== undefined && !isFiniteNumber(value[key])) {
        issues.push({ path: `${path}.${key}`, message: "Expected a finite number." });
      }
    }
    if (value.round !== undefined && value.round !== "ceil" && value.round !== "floor") {
      issues.push({ path: `${path}.round`, message: "Unknown numeric rounding mode." });
    }
    if (
      isFiniteNumber(value.min) &&
      isFiniteNumber(value.max) &&
      value.min > value.max
    ) {
      issues.push({ path, message: "Expression minimum cannot exceed maximum." });
    }
    return;
  }

  if (value.kind === "sum") {
    if (!Array.isArray(value.terms) || value.terms.length === 0) {
      issues.push({ path: `${path}.terms`, message: "A sum needs at least one term." });
      return;
    }
    value.terms.forEach((term, index) =>
      validateExpression(term, `${path}.terms[${index}]`, stateIds, issues),
    );
    return;
  }

  if (value.kind === "table") {
    if (value.source !== "tier" || !isRecord(value.values)) {
      issues.push({ path, message: "Expected a Tier 1-4 numeric table." });
      return;
    }
    for (const tier of ["1", "2", "3", "4"] as const) {
      if (!isFiniteNumber(value.values[tier])) {
        issues.push({ path: `${path}.values.${tier}`, message: "Expected a finite Tier value." });
      }
    }
    return;
  }

  issues.push({ path: `${path}.kind`, message: "Unknown numeric expression kind." });
}

export function collectActionInputReferences(
  value: unknown,
  references: Set<string> = new Set(),
): Set<string> {
  if (Array.isArray(value)) {
    value.forEach((item) => collectActionInputReferences(item, references));
    return references;
  }
  if (!isRecord(value)) return references;
  if (
    value.kind === "reference" &&
    value.source === "actionInput" &&
    typeof value.inputId === "string"
  ) {
    references.add(value.inputId);
  }
  Object.values(value).forEach((item) =>
    collectActionInputReferences(item, references),
  );
  return references;
}

export function expressionReferencesTrait(value: unknown): boolean {
  if (!isRecord(value)) return false;
  if (value.kind === "reference" && value.source === "trait") return true;
  return value.kind === "sum" && Array.isArray(value.terms) && value.terms.some(expressionReferencesTrait);
}

export function validateDice(
  value: unknown,
  path: string,
  stateIds: ReadonlySet<string>,
  issues: CardCatalogValidationIssue[],
): void {
  if (!isRecord(value)) {
    issues.push({ path, message: "Expected a dice expression object." });
    return;
  }
  if (!isOneOf(value.die, CARD_DICE_SIZES)) {
    issues.push({ path: `${path}.die`, message: "Unsupported die size." });
  }
  validateExpression(value.count, `${path}.count`, stateIds, issues);
  if (value.modifier !== undefined) {
    validateExpression(value.modifier, `${path}.modifier`, stateIds, issues);
  }
  if (value.upgrades !== undefined && hasInvalidLevelDieUpgrades(value.upgrades)) {
    issues.push({ path: `${path}.upgrades`, message: "Invalid level die upgrades." });
  }
  if (value.cardUpgrades !== undefined && hasInvalidCardDieUpgrades(value.cardUpgrades)) {
    issues.push({ path: `${path}.cardUpgrades`, message: "Invalid card die upgrades." });
  }
}

export const hasInvalidCardDieUpgrades = (value: unknown): boolean =>
  !Array.isArray(value) ||
  value.some(
    (upgrade) =>
      !isRecord(upgrade) ||
      typeof upgrade.definitionId !== "string" ||
      upgrade.definitionId.length === 0 ||
      !isOneOf(upgrade.die, CARD_DICE_SIZES),
  );

export const hasInvalidLevelDieUpgrades = (value: unknown): boolean =>
  !Array.isArray(value) ||
  value.some(
    (upgrade) =>
      !isRecord(upgrade) ||
      !Number.isInteger(upgrade.level) ||
      Number(upgrade.level) < 1 ||
      !isOneOf(upgrade.die, CARD_DICE_SIZES),
  );


import { CARD_RESOURCES } from "@/lib/card-types/primitives";
import { isPlayerConditionKey } from "@/lib/player-conditions";
import { PLAYER_DOMAIN_KEYS } from "@/lib/player-character";
import {
  TRAIT_KEYS,
  isFiniteNumber,
  isOneOf,
  isRecord,
  type CardCatalogValidationIssue,
} from "@/lib/card-validation/primitives";

export function validateCondition(
  value: unknown,
  path: string,
  stateIds: ReadonlySet<string>,
  issues: CardCatalogValidationIssue[],
): void {
  if (!isRecord(value)) {
    issues.push({ path, message: "Expected a condition object." });
    return;
  }
  if (
    value.kind === "active" ||
    value.kind === "equipped" ||
    value.kind === "armorEquipped" ||
    value.kind === "armorUnequipped"
  ) return;
  if (value.kind === "resourceAtCapacity") {
    if (!isOneOf(value.resource, CARD_RESOURCES)) {
      issues.push({ path: `${path}.resource`, message: "Unknown character resource." });
    }
    return;
  }
  if (value.kind === "characterCondition") {
    if (!isPlayerConditionKey(value.condition)) {
      issues.push({ path: `${path}.condition`, message: "Unknown character condition." });
    }
    return;
  }
  if (value.kind === "toggle") {
    if (!stateIds.has(String(value.stateId))) {
      issues.push({ path: `${path}.stateId`, message: "References an unknown toggle state." });
    }
    if (typeof value.value !== "boolean") {
      issues.push({ path: `${path}.value`, message: "Expected a boolean toggle value." });
    }
    return;
  }
  if (value.kind === "mode") {
    if (!stateIds.has(String(value.stateId))) {
      issues.push({ path: `${path}.stateId`, message: "References an unknown mode state." });
    }
    if (typeof value.value !== "string" || !value.value) {
      issues.push({ path: `${path}.value`, message: "Expected a canonical mode value." });
    }
    return;
  }
  if (value.kind === "selectionIncludes") {
    if (!stateIds.has(String(value.stateId))) {
      issues.push({ path: `${path}.stateId`, message: "References an unknown multi-selection state." });
    }
    if (typeof value.optionId !== "string" || !value.optionId) {
      issues.push({ path: `${path}.optionId`, message: "Expected a canonical selection option ID." });
    }
    return;
  }
  if (value.kind === "triggerTrait") {
    if (!isOneOf(value.value, TRAIT_KEYS)) {
      issues.push({ path: `${path}.value`, message: "Expected a canonical English trigger trait." });
    }
    return;
  }
  if (value.kind === "dualityOutcome") {
    if (!isOneOf(value.value, ["hope", "fear", "critical"] as const)) {
      issues.push({ path: `${path}.value`, message: "Expected a duality outcome." });
    }
    return;
  }
  if (value.kind === "rollOutcome") {
    if (!isOneOf(value.value, ["succeeded", "failed"] as const)) {
      issues.push({ path: `${path}.value`, message: "Expected a roll outcome." });
    }
    return;
  }
  if (value.kind === "triggerDamageType") {
    if (!isOneOf(value.value, ["physical", "magic"] as const)) issues.push({ path: `${path}.value`, message: "Expected a damage type." });
    return;
  }
  if (value.kind === "triggerRange") {
    if (!isOneOf(value.value, ["Melee", "Very Close", "Close", "Far", "Very Far"] as const)) issues.push({ path: `${path}.value`, message: "Expected a canonical range." });
    return;
  }
  if (value.kind === "dualityDieMatchesState") {
    if (!stateIds.has(String(value.stateId))) {
      issues.push({ path: `${path}.stateId`, message: "References an unknown selected value state." });
    }
    return;
  }
  if (value.kind === "characterResource") {
    if (!isOneOf(value.resource, CARD_RESOURCES)) {
      issues.push({ path: `${path}.resource`, message: "Unknown character resource." });
    }
    if (!isOneOf(value.operator, ["eq", "gte", "lte"] as const)) {
      issues.push({ path: `${path}.operator`, message: "Unknown resource comparison." });
    }
    if (!isFiniteNumber(value.value) || Number(value.value) < 0) {
      issues.push({ path: `${path}.value`, message: "Expected a non-negative resource value." });
    }
    return;
  }
  if (value.kind === "completedRollTotal") {
    if ((value.operator !== "gte" && value.operator !== "lte") || !isFiniteNumber(value.value)) {
      issues.push({ path, message: "Invalid completed roll total condition." });
    }
    return;
  }
  if (value.kind === "damageMarks") {
    if (!isFiniteNumber(value.minimumHp) || Number(value.minimumHp) < 1) {
      issues.push({ path: `${path}.minimumHp`, message: "Expected positive marked Hit Points." });
    }
    if (!isFiniteNumber(value.armorSlots) || Number(value.armorSlots) < 0) {
      issues.push({ path: `${path}.armorSlots`, message: "Expected non-negative marked Armor Slots." });
    }
    return;
  }
  if (value.kind === "cardMode") {
    for (const field of ["definitionId", "featureId", "stateId", "value"] as const) {
      if (typeof value[field] !== "string" || value[field] === "") {
        issues.push({ path: `${path}.${field}`, message: "Expected a non-empty string." });
      }
    }
    return;
  }
  if (value.kind === "cardModeChosen") {
    for (const field of ["definitionId", "featureId", "stateId", "unset"] as const) {
      if (typeof value[field] !== "string" || value[field] === "") {
        issues.push({ path: `${path}.${field}`, message: "Expected a non-empty string." });
      }
    }
    return;
  }
  if (value.kind === "loadoutDomainCount") {
    if (!isOneOf(value.domain, PLAYER_DOMAIN_KEYS)) {
      issues.push({ path: `${path}.domain`, message: "Expected a canonical English domain." });
    }
    if (value.operator !== "gte" || !Number.isInteger(value.value) || Number(value.value) < 1) {
      issues.push({ path, message: "Expected a positive gte loadout condition." });
    }
    return;
  }
  if (value.kind === "all") {
    if (!Array.isArray(value.conditions) || value.conditions.length === 0) {
      issues.push({ path: `${path}.conditions`, message: "An all condition cannot be empty." });
      return;
    }
    value.conditions.forEach((condition, index) =>
      validateCondition(condition, `${path}.conditions[${index}]`, stateIds, issues),
    );
    return;
  }
  issues.push({ path: `${path}.kind`, message: "Unknown card condition kind." });
}


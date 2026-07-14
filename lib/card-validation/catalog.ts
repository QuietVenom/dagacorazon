import {
  CARD_ACTIVATION_MODES,
  CARD_CATALOG_SCHEMA_VERSION,
  CARD_FAMILIES,
  DOMAIN_CARD_TYPES,
  SUBCLASS_TIERS,
} from "@/lib/card-types/primitives";
import type {
  CardContentDocument,
  CardDefinitionDocument,
} from "@/lib/card-types/catalog";
import { PLAYER_DOMAIN_KEYS } from "@/lib/player-character";
import {
  ID_PATTERN,
  TRAIT_KEYS,
  isOneOf,
  isRecord,
  rejectFields,
  type CardCatalogValidationIssue,
} from "@/lib/card-validation/primitives";
import { validateFeature } from "@/lib/card-validation/features";

export function validateCardCatalog(
  definitionDocuments: readonly unknown[],
  contentDocuments: readonly unknown[],
): CardCatalogValidationIssue[] {
  const issues: CardCatalogValidationIssue[] = [];
  const definitions = new Map<string, Record<string, unknown>>();
  const contents = new Map<string, Record<string, unknown>>();

  definitionDocuments.forEach((document, documentIndex) => {
    const documentPath = `definitions[${documentIndex}]`;
    if (!isRecord(document) || document.schemaVersion !== CARD_CATALOG_SCHEMA_VERSION || typeof document.source !== "string" || !Array.isArray(document.cards)) {
      issues.push({ path: documentPath, message: "Invalid card definition document." });
      return;
    }
    document.cards.forEach((card, cardIndex) => {
      const path = `${documentPath}.cards[${cardIndex}]`;
      if (!isRecord(card)) {
        issues.push({ path, message: "Expected a card definition." });
        return;
      }
      const id = typeof card.id === "string" ? card.id : "";
      if (!ID_PATTERN.test(id)) issues.push({ path: `${path}.id`, message: "Invalid canonical card ID." });
      if (definitions.has(id)) issues.push({ path: `${path}.id`, message: "Duplicate global card ID." });
      else definitions.set(id, card);
      if (!isOneOf(card.family, CARD_FAMILIES)) issues.push({ path: `${path}.family`, message: "Unknown card family." });
      if (!isOneOf(card.activationMode, CARD_ACTIVATION_MODES)) issues.push({ path: `${path}.activationMode`, message: "Unknown activation mode." });
      if (!isRecord(card.sourceRef) || typeof card.sourceRef.document !== "string" || typeof card.sourceRef.heading !== "string") issues.push({ path: `${path}.sourceRef`, message: "Source reference is required." });
      if (!Array.isArray(card.features) || card.features.length === 0) issues.push({ path: `${path}.features`, message: "A card must have at least one feature." });
      else {
        const featureIds = new Set<string>();
        card.features.forEach((feature, featureIndex) => {
          validateFeature(
            feature,
            `${path}.features[${featureIndex}]`,
            card.family,
            issues,
          );
          if (isRecord(feature) && typeof feature.id === "string") {
            if (featureIds.has(feature.id)) issues.push({ path: `${path}.features[${featureIndex}].id`, message: "Duplicate feature ID." });
            featureIds.add(feature.id);
          }
        });
      }

      if (card.family === "ancestry") {
        rejectFields(card, ["domains", "startingEvasion", "startingHitPoints", "classId", "subclassId", "tier", "spellcastTrait", "domain", "cardType", "level", "recallCost", "loadoutPolicy"], path, issues);
        if (card.activationMode !== "always") issues.push({ path, message: "Ancestry cards must always be active." });
        const positions = Array.isArray(card.features) ? card.features.map((feature) => isRecord(feature) ? feature.position : undefined) : [];
        if (positions.length !== 2 || !positions.includes("top") || !positions.includes("bottom")) issues.push({ path: `${path}.features`, message: "Ancestry cards need one top and one bottom feature." });
      } else if (card.family === "community") {
        rejectFields(card, ["domains", "startingEvasion", "startingHitPoints", "classId", "subclassId", "tier", "spellcastTrait", "domain", "cardType", "level", "recallCost", "loadoutPolicy"], path, issues);
        if (card.activationMode !== "always") issues.push({ path, message: "Community cards must always be active." });
      } else if (card.family === "transformation") {
        rejectFields(card, ["domains", "startingEvasion", "startingHitPoints", "classId", "subclassId", "tier", "spellcastTrait", "domain", "cardType", "level", "recallCost", "loadoutPolicy"], path, issues);
        if (card.activationMode !== "always") issues.push({ path, message: "Transformation cards must always be active." });
      } else if (card.family === "class") {
        rejectFields(card, ["classId", "subclassId", "tier", "spellcastTrait", "domain", "cardType", "level", "recallCost", "loadoutPolicy"], path, issues);
        if (card.activationMode !== "always" || !Array.isArray(card.domains) || card.domains.length !== 2 || !card.domains.every((domain) => isOneOf(domain, PLAYER_DOMAIN_KEYS))) issues.push({ path: `${path}.domains`, message: "Class cards need two canonical domains." });
        if (!Number.isInteger(card.startingEvasion) || Number(card.startingEvasion) < 1) issues.push({ path: `${path}.startingEvasion`, message: "Invalid starting Evasion." });
        if (!Number.isInteger(card.startingHitPoints) || Number(card.startingHitPoints) < 1) issues.push({ path: `${path}.startingHitPoints`, message: "Invalid starting Hit Points." });
      } else if (card.family === "subclass") {
        rejectFields(card, ["domains", "startingEvasion", "startingHitPoints", "domain", "cardType", "level", "recallCost", "loadoutPolicy"], path, issues);
        if (card.activationMode !== "always" || typeof card.classId !== "string" || typeof card.subclassId !== "string" || !isOneOf(card.tier, SUBCLASS_TIERS)) issues.push({ path, message: "Invalid subclass metadata." });
        if (card.spellcastTrait !== undefined && !isOneOf(card.spellcastTrait, TRAIT_KEYS)) issues.push({ path: `${path}.spellcastTrait`, message: "Expected a canonical English trait key." });
      } else if (card.family === "domain") {
        rejectFields(card, ["domains", "startingEvasion", "startingHitPoints", "classId", "subclassId", "tier", "spellcastTrait"], path, issues);
        if (card.activationMode !== "loadout" || !isOneOf(card.domain, PLAYER_DOMAIN_KEYS) || !isOneOf(card.cardType, DOMAIN_CARD_TYPES) || !Number.isInteger(card.level) || Number(card.level) < 1 || Number(card.level) > 10 || !Number.isInteger(card.recallCost) || Number(card.recallCost) < 0 || !isRecord(card.loadoutPolicy) || typeof card.loadoutPolicy.countsTowardLimit !== "boolean" || typeof card.loadoutPolicy.vaultable !== "boolean" || (card.loadoutPolicy.vaultPermanent !== undefined && typeof card.loadoutPolicy.vaultPermanent !== "boolean") || (card.loadoutPolicy.vaultPermanent === true && card.loadoutPolicy.vaultable !== true) || (card.loadoutPolicy.presentation !== undefined && card.loadoutPolicy.presentation !== "features")) issues.push({ path, message: "Invalid domain card metadata." });
      }
    });
  });

  contentDocuments.forEach((document, documentIndex) => {
    const documentPath = `content[${documentIndex}]`;
    if (!isRecord(document) || document.schemaVersion !== CARD_CATALOG_SCHEMA_VERSION || document.language !== "en" || !Array.isArray(document.cards)) {
      issues.push({ path: documentPath, message: "Invalid English card content document." });
      return;
    }
    document.cards.forEach((card, cardIndex) => {
      const path = `${documentPath}.cards[${cardIndex}]`;
      if (!isRecord(card) || typeof card.id !== "string" || typeof card.name !== "string" || !card.name.trim() || !Array.isArray(card.features)) {
        issues.push({ path, message: "Invalid localized card content." });
        return;
      }
      if (card.guide !== undefined && typeof card.guide !== "string") {
        issues.push({ path: `${path}.guide`, message: "Expected guide Markdown." });
      }
      if (contents.has(card.id)) issues.push({ path: `${path}.id`, message: "Duplicate localized card content." });
      else contents.set(card.id, card);
    });
  });

  for (const [id, definition] of definitions) {
    const content = contents.get(id);
    if (!content) {
      issues.push({ path: id, message: "Missing English content." });
      continue;
    }
    const definitionFeatureIds = new Set((definition.features as unknown[]).flatMap((feature) => isRecord(feature) && typeof feature.id === "string" ? [feature.id] : []));
    const contentFeatureIds = new Set((content.features as unknown[]).flatMap((feature) => isRecord(feature) && typeof feature.id === "string" && typeof feature.name === "string" && typeof feature.rulesText === "string" ? [feature.id] : []));
    for (const featureId of definitionFeatureIds) if (!contentFeatureIds.has(featureId)) issues.push({ path: `${id}.${featureId}`, message: "Missing English feature content." });
    for (const featureId of contentFeatureIds) if (!definitionFeatureIds.has(featureId)) issues.push({ path: `${id}.${featureId}`, message: "Orphan English feature content." });
  }
  for (const id of contents.keys()) if (!definitions.has(id)) issues.push({ path: id, message: "Orphan English card content." });

  for (const [id, definition] of definitions) {
    if (definition.family !== "subclass") continue;
    if (!definitions.has(String(definition.classId))) issues.push({ path: `${id}.classId`, message: "Subclass references an unknown class." });
  }

  return issues;
}

export function assertValidCardCatalog(
  definitionDocuments: readonly CardDefinitionDocument[],
  contentDocuments: readonly CardContentDocument[],
): void {
  const issues = validateCardCatalog(definitionDocuments, contentDocuments);
  if (issues.length === 0) return;
  const detail = issues.slice(0, 20).map((issue) => `${issue.path}: ${issue.message}`).join("\n");
  throw new Error(`Invalid card catalog (${issues.length} issues):\n${detail}`);
}

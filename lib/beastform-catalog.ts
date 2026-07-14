import definitionsDocument from "@/resources/cards/definitions/beastforms.json";
import contentDocument from "@/resources/cards/content/en/beastforms.json";
import type {
  BeastformContent,
  BeastformContentDocument,
  BeastformDefinition,
  BeastformDefinitionDocument,
  BeastformSelection,
  BeastformTier,
  ResolvedBeastform,
} from "@/lib/beastform-types";

const definitions = (definitionsDocument as BeastformDefinitionDocument).beastforms;
const contents = (contentDocument as BeastformContentDocument).beastforms;
const definitionById = new Map(definitions.map((value) => [value.id, value]));
const contentById = new Map(contents.map((value) => [value.id, value]));

export const BEASTFORM_DEFINITIONS: readonly BeastformDefinition[] = definitions;

export function getBeastformDefinition(id: string): BeastformDefinition | undefined {
  return definitionById.get(id);
}

export function getBeastformContent(id: string): BeastformContent | undefined {
  return contentById.get(id);
}

export function getEligibleBeastforms(tier: BeastformTier): BeastformDefinition[] {
  return definitions.filter((value) => value.tier <= tier);
}

const damageDieOrder = [4, 6, 8, 10, 12, 20] as const;

function stepDamageDie(damage: string, steps: number): string {
  if (steps === 0) return damage;
  return damage.replace(/d(4|6|8|10|12|20)/, (_, raw: string) => {
    const index = damageDieOrder.indexOf(Number(raw) as (typeof damageDieOrder)[number]);
    return `d${damageDieOrder[Math.min(damageDieOrder.length - 1, index + steps)]}`;
  });
}

function addDamageBonus(damage: string, bonus: number): string {
  const match = damage.match(/^(d\d+)(?:\+(-?\d+))?$/);
  if (!match) return `${damage}+${bonus}`;
  const total = Number(match[2] ?? 0) + bonus;
  return total === 0 ? match[1] : `${match[1]}${total > 0 ? "+" : ""}${total}`;
}

function requireBaseProfile(definition: BeastformDefinition) {
  if (!definition.trait || definition.traitBonus === undefined || definition.evasionBonus === undefined || !definition.attack) {
    throw new Error("beastform-missing-base-profile");
  }
  return {
    trait: definition.trait,
    traitBonus: definition.traitBonus,
    evasionBonus: definition.evasionBonus,
    attack: definition.attack,
  };
}

function resolvedParts(definition: BeastformDefinition, content: BeastformContent) {
  return {
    advantages: definition.advantageIds.map((id) => {
      const value = content.advantages.find((candidate) => candidate.id === id);
      if (!value) throw new Error("beastform-invalid-advantage");
      return value;
    }),
    features: definition.features.map((feature) => {
      const value = content.features.find((candidate) => candidate.id === feature.id);
      if (!value) throw new Error("beastform-invalid-feature");
      return { ...feature, ...value };
    }),
  };
}

function validateUsedActions(
  selection: BeastformSelection,
  features: ResolvedBeastform["features"],
): void {
  const used = selection.usedActionIds ?? [];
  if (new Set(used).size !== used.length) throw new Error("beastform-invalid-action-state");
  const available = new Set(features.flatMap((feature) => feature.actions.map((action) => `${feature.id}#${action.id}`)));
  if (used.some((id) => !available.has(id))) throw new Error("beastform-invalid-action-state");
}

export function resolveBeastformSelection(
  selection: BeastformSelection,
  characterTier: BeastformTier,
): ResolvedBeastform {
  const definition = getBeastformDefinition(selection.definitionId);
  const content = definition && getBeastformContent(definition.id);
  if (!definition || !content || definition.tier > characterTier) throw new Error("beastform-ineligible");

  if (definition.composition.kind === "standard") {
    if (selection.sourceDefinitionIds.length || selection.advantageIds.length || selection.featureIds.length) {
      throw new Error("beastform-invalid-selection");
    }
    const profile = requireBaseProfile(definition);
    const parts = resolvedParts(definition, content);
    validateUsedActions(selection, parts.features);
    return { definitionId: definition.id, name: content.name, tier: definition.tier, ...profile, ...parts, additionalStress: 0, sourceDefinitionIds: [] };
  }

  const composition = definition.composition;
  const sources = selection.sourceDefinitionIds.map((id) => {
    const source = getBeastformDefinition(id);
    const sourceContent = source && getBeastformContent(id);
    if (!source || !sourceContent || source.composition.kind !== "standard" || source.tier > composition.sourceTierMaximum) {
      throw new Error("beastform-invalid-source");
    }
    return { definition: source, content: sourceContent };
  });
  if (new Set(selection.sourceDefinitionIds).size !== selection.sourceDefinitionIds.length) throw new Error("beastform-invalid-source");

  if (definition.composition.kind === "evolved") {
    if (sources.length !== 1 || selection.advantageIds.length || selection.featureIds.length) throw new Error("beastform-invalid-selection");
    const source = sources[0];
    const profile = requireBaseProfile(source.definition);
    const parts = resolvedParts(source.definition, source.content);
    validateUsedActions(selection, parts.features);
    return {
      definitionId: definition.id,
      name: `${content.name}: ${source.content.name}`,
      tier: definition.tier,
      trait: profile.trait,
      traitBonus: profile.traitBonus + definition.composition.traitBonus,
      evasionBonus: profile.evasionBonus + definition.composition.evasionBonus,
      attack: { ...profile.attack, damage: addDamageBonus(stepDamageDie(profile.attack.damage, definition.composition.damageDieSteps), definition.composition.damageBonus) },
      ...parts,
      additionalStress: 0,
      sourceDefinitionIds: selection.sourceDefinitionIds,
    };
  }

  if (sources.length !== definition.composition.sourceCount) throw new Error("beastform-invalid-source");
  if (new Set(selection.advantageIds).size !== definition.composition.advantageCount || selection.advantageIds.length !== definition.composition.advantageCount) throw new Error("beastform-invalid-advantage");
  if (new Set(selection.featureIds).size !== definition.composition.featureCount || selection.featureIds.length !== definition.composition.featureCount) throw new Error("beastform-invalid-feature");
  const availableAdvantages = new Map<string, { id: string; label: string }>(sources.flatMap(({ definition: source, content: sourceContent }) => source.advantageIds.map((id) => {
    const compositeId = `${source.id}#${id}`;
    return [compositeId, { ...sourceContent.advantages.find((value) => value.id === id)!, id: compositeId }];
  })));
  const availableFeatures = new Map<string, ResolvedBeastform["features"][number]>(sources.flatMap(({ definition: source, content: sourceContent }) => source.features.map((feature) => {
    const compositeId = `${source.id}#${feature.id}`;
    return [compositeId, { ...feature, ...sourceContent.features.find((value) => value.id === feature.id)!, id: compositeId }];
  })));
  const advantages = selection.advantageIds.map((id) => availableAdvantages.get(id));
  const features = selection.featureIds.map((id) => availableFeatures.get(id));
  if (advantages.some((value) => !value) || features.some((value) => !value)) throw new Error("beastform-invalid-selection");
  const profile = requireBaseProfile(definition);
  validateUsedActions(selection, features as ResolvedBeastform["features"]);
  return {
    definitionId: definition.id,
    name: content.name,
    tier: definition.tier,
    ...profile,
    advantages: advantages as ResolvedBeastform["advantages"],
    features: features as ResolvedBeastform["features"],
    additionalStress: definition.composition.additionalStress,
    sourceDefinitionIds: selection.sourceDefinitionIds,
  };
}

export function assertValidBeastformCatalog(): void {
  if (definitions.length !== 24 || contents.length !== 24) throw new Error("Expected 24 Beastforms.");
  if (new Set(definitions.map((value) => value.id)).size !== 24) throw new Error("Duplicate Beastform definition ID.");
  for (const definition of definitions) {
    const content = getBeastformContent(definition.id);
    if (!definition.id.startsWith("beastform.") || definition.tier < 1 || definition.tier > 4) throw new Error(`Invalid Beastform identity: ${definition.id}`);
    if (!definition.sourceRef.document.startsWith("content/daggerheart-srd/v1.0/") || !definition.sourceRef.heading.trim()) throw new Error(`Invalid Beastform source: ${definition.id}`);
    if (!content || content.id !== definition.id || content.features.length !== definition.features.length) throw new Error(`Invalid Beastform content: ${definition.id}`);
    if (new Set(definition.advantageIds).size !== definition.advantageIds.length || new Set(definition.features.map((value) => value.id)).size !== definition.features.length) throw new Error(`Duplicate Beastform component: ${definition.id}`);
    if (definition.advantageIds.some((id) => !content.advantages.some((value) => value.id === id)) || definition.features.some((feature) => !content.features.some((value) => value.id === feature.id))) throw new Error(`Missing Beastform component content: ${definition.id}`);
    if (definition.composition.kind === "standard" || definition.composition.kind === "hybrid") requireBaseProfile(definition);
    if (definition.composition.kind === "evolved" && definition.tier <= definition.composition.sourceTierMaximum) throw new Error(`Invalid Evolved policy: ${definition.id}`);
    if (definition.composition.kind === "hybrid" && (definition.composition.sourceCount < 2 || definition.composition.advantageCount < definition.composition.sourceCount || definition.composition.featureCount < 2)) throw new Error(`Invalid Hybrid policy: ${definition.id}`);
    for (const feature of definition.features) {
      if (!["structured", "partial", "manual"].includes(feature.mechanicalCoverage)) throw new Error(`Invalid Beastform coverage: ${definition.id}#${feature.id}`);
      if (feature.mechanicalCoverage === "manual" && !feature.manualReason?.trim()) throw new Error(`Missing Beastform manual rationale: ${definition.id}#${feature.id}`);
      if (new Set(feature.actions.map((action) => action.id)).size !== feature.actions.length) throw new Error(`Duplicate Beastform action: ${definition.id}#${feature.id}`);
      for (const action of feature.actions) {
        if (!action.id || !action.label || action.costs.some((cost) => cost.amount < 1)) throw new Error(`Invalid Beastform action: ${definition.id}#${feature.id}#${action.id}`);
      }
    }
  }
}

assertValidBeastformCatalog();

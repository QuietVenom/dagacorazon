import type { ResourceLanguage } from "@/lib/resource-types";
import type {
  PlayerCharacterTraitSelections,
  PlayerCharacterAdvancementSelection,
} from "@/lib/player-character-record-types";
import definitionsJson from "@/resources/character-creation/definitions.json";
import enContent from "@/resources/character-creation/content/en.json";
import esContent from "@/resources/character-creation/content/es.json";
import ptContent from "@/resources/character-creation/content/pt-br.json";

export type AdvancementKind = PlayerCharacterAdvancementSelection["kind"];
export type AdvancementSourceTier = 2 | 3 | 4;

export const INITIAL_TRAIT_KEYS = [
  "agility",
  "strength",
  "finesse",
  "instinct",
  "presence",
  "knowledge",
] as const;
export type InitialTraitKey = (typeof INITIAL_TRAIT_KEYS)[number];

export interface TraitGuidance {
  label: string;
  actionExamples: readonly [string, string, string];
  description: string;
}

export interface ClassCreationDefinition {
  classItemOptionIds: readonly [string, string];
  traits: PlayerCharacterTraitSelections;
  equipment: {
    primaryWeaponDefinitionId: string;
    secondaryWeaponDefinitionId: string | null;
    armorDefinitionId: string;
  };
}

export interface AdvancementDefinition {
  slotCost: 1 | 2;
  marksBySourceTier: Partial<Record<AdvancementSourceTier, number>>;
  /**
   * Highest card Level the additional Domain Card option of a source Tier can
   * take, as printed on the class sheets ("up to level 4", "up to level 7").
   * A Tier without an entry has no cap of its own.
   */
  cardLevelCapBySourceTier?: Partial<Record<AdvancementSourceTier, number>>;
}

const definitions = definitionsJson as unknown as {
  schemaVersion: 3;
  classes: Record<string, ClassCreationDefinition>;
  startingPotionDefinitionIds: [string, string];
  startingSupplyIds: readonly [string, string, string];
  startingGold: Readonly<{ handfuls: number; bags: number; chests: number }>;
  spellCarrierClassIds: readonly string[];
  tiers: Array<{
    tier: 1 | 2 | 3 | 4;
    minimumLevel: number;
    maximumLevel: number;
  }>;
  tierAchievementLevels: number[];
  advancementSlotsPerLevel: number;
  domainCardsPerLevel: number;
  advancements: Record<AdvancementKind, AdvancementDefinition>;
  mutualExclusions: [AdvancementKind, AdvancementKind][];
  oncePerCharacter: AdvancementKind[];
};

const contents = {
  en: enContent,
  es: esContent,
  "pt-br": ptContent,
} as unknown as Record<
  ResourceLanguage,
  {
    traits: Partial<Record<InitialTraitKey, TraitGuidance>>;
    classItems: Readonly<Record<string, string>>;
    startingSupplies: Readonly<Record<string, string>>;
    backgroundQuestions: Readonly<Record<string, readonly string[]>>;
    connectionQuestions: Readonly<Record<string, readonly string[]>>;
  }
>;
const englishTraits = enContent.traits as unknown as Readonly<
  Record<InitialTraitKey, TraitGuidance>
>;
const englishClassItems = enContent.classItems as Readonly<
  Record<string, string>
>;
const englishStartingSupplies = enContent.startingSupplies as Readonly<
  Record<string, string>
>;
const englishBackgroundQuestions = enContent.backgroundQuestions as Readonly<
  Record<string, readonly string[]>
>;
const englishConnectionQuestions = enContent.connectionQuestions as Readonly<
  Record<string, readonly string[]>
>;

export const characterCreationCatalog = definitions;
export const INITIAL_TRAIT_DISTRIBUTION = [-1, 0, 0, 1, 1, 2] as const;
export const CANONICAL_CLASS_IDS = [
  "class.bard",
  "class.druid",
  "class.guardian",
  "class.ranger",
  "class.rogue",
  "class.seraph",
  "class.sorcerer",
  "class.warrior",
  "class.wizard",
] as const;
export const TIER_ACHIEVEMENT_LEVELS = new Set(
  definitions.tierAchievementLevels,
);

export function getClassCreationDefinition(
  classDefinitionId: string,
): ClassCreationDefinition | undefined {
  return definitions.classes[classDefinitionId];
}

export function resolveTraitGuidance(
  localized: Partial<Record<InitialTraitKey, TraitGuidance>>,
  trait: InitialTraitKey,
  english: Readonly<Record<InitialTraitKey, TraitGuidance>> = englishTraits,
): TraitGuidance | undefined {
  return localized[trait] ?? english[trait];
}

export function getTraitGuidance(
  trait: InitialTraitKey,
  language: ResourceLanguage,
): TraitGuidance | undefined {
  return resolveTraitGuidance(contents[language].traits, trait);
}

export function getClassItemLabel(
  optionId: string,
  language: ResourceLanguage,
): string | undefined {
  return contents[language].classItems[optionId] ?? englishClassItems[optionId];
}

export function getStartingSupplyLabel(
  supplyId: string,
  language: ResourceLanguage,
): string | undefined {
  return (
    contents[language].startingSupplies[supplyId] ??
    englishStartingSupplies[supplyId]
  );
}

export function classRequestsSpellCarrier(classDefinitionId: string): boolean {
  return definitions.spellCarrierClassIds.includes(classDefinitionId);
}

export function getClassNarrativeQuestions(
  classDefinitionId: string,
  language: ResourceLanguage,
): { background: readonly string[]; connections: readonly string[] } {
  return {
    background:
      contents[language].backgroundQuestions[classDefinitionId] ??
      englishBackgroundQuestions[classDefinitionId] ??
      [],
    connections:
      contents[language].connectionQuestions[classDefinitionId] ??
      englishConnectionQuestions[classDefinitionId] ??
      [],
  };
}

export function isClassItemForClass(
  optionId: string,
  classDefinitionId: string,
): boolean {
  return (
    definitions.classes[classDefinitionId]?.classItemOptionIds.includes(
      optionId,
    ) ?? false
  );
}

export function advancementDefinition(
  kind: AdvancementKind,
): AdvancementDefinition {
  return definitions.advancements[kind];
}

export function advancementMarks(
  kind: AdvancementKind,
  sourceTier: AdvancementSourceTier,
): number {
  return definitions.advancements[kind].marksBySourceTier[sourceTier] ?? 0;
}

/**
 * Card Level cap of the additional Domain Card option spent from `sourceTier`.
 * It applies together with "your Level or lower": the lower of the two wins.
 */
export function additionalDomainCardLevelCap(
  sourceTier: AdvancementSourceTier,
): number | null {
  return (
    definitions.advancements.domainCard.cardLevelCapBySourceTier?.[
      sourceTier
    ] ?? null
  );
}

export function advancementSourceTiers(
  kind: AdvancementKind,
): AdvancementSourceTier[] {
  return ([2, 3, 4] as const).filter(
    (tier) => advancementMarks(kind, tier) > 0,
  );
}

function validateAdvancementDefinitions(): void {
  for (const [kind, definition] of Object.entries(
    definitions.advancements,
  ) as [AdvancementKind, AdvancementDefinition][]) {
    if (definition.slotCost !== 1 && definition.slotCost !== 2) {
      throw new Error(`invalid-advancement-slot-cost:${kind}`);
    }
    const tiers = advancementSourceTiers(kind);
    if (tiers.length === 0) {
      throw new Error(`missing-advancement-source-tier:${kind}`);
    }
    for (const [rawTier, marks] of Object.entries(
      definition.marksBySourceTier,
    )) {
      const tier = Number(rawTier);
      if (
        ![2, 3, 4].includes(tier) ||
        !Number.isSafeInteger(marks) ||
        Number(marks) < 1
      ) {
        throw new Error(`invalid-advancement-marks:${kind}:${rawTier}`);
      }
    }
  }
  for (const [left, right] of definitions.mutualExclusions) {
    if (!definitions.advancements[left] || !definitions.advancements[right]) {
      throw new Error(`invalid-advancement-exclusion:${left}:${right}`);
    }
  }
  for (const kind of definitions.oncePerCharacter) {
    if (!definitions.advancements[kind]) {
      throw new Error(`invalid-once-per-character:${kind}`);
    }
  }
}

export function validateClassTraitRecommendations(
  classes: Readonly<Record<string, Pick<ClassCreationDefinition, "traits">>>,
): void {
  const classIds = Object.keys(classes).toSorted();
  if (
    JSON.stringify(classIds) !==
    JSON.stringify([...CANONICAL_CLASS_IDS].toSorted())
  ) {
    throw new Error("invalid-class-trait-recommendation-classes");
  }

  for (const classId of CANONICAL_CLASS_IDS) {
    const recommendation = classes[classId]?.traits;
    if (!recommendation) {
      throw new Error(`invalid-class-trait-recommendation-shape:${classId}`);
    }
    const traitIds = Object.keys(recommendation ?? {}).toSorted();
    if (
      JSON.stringify(traitIds) !==
      JSON.stringify([...INITIAL_TRAIT_KEYS].toSorted())
    ) {
      throw new Error(`invalid-class-trait-recommendation-shape:${classId}`);
    }
    const values = INITIAL_TRAIT_KEYS.map((trait) => recommendation[trait]);
    const numericValues = values.filter(
      (value): value is number => typeof value === "number",
    );
    if (
      numericValues.length !== values.length ||
      numericValues.some(
        (value) =>
          !Number.isInteger(value) ||
          ![-1, 0, 1, 2].includes(value),
      ) ||
      JSON.stringify(numericValues.toSorted((left, right) => left - right)) !==
        JSON.stringify(INITIAL_TRAIT_DISTRIBUTION)
    ) {
      throw new Error(
        `invalid-class-trait-recommendation-distribution:${classId}`,
      );
    }
  }
}

validateAdvancementDefinitions();
validateClassTraitRecommendations(definitions.classes);

export function isTierAchievementLevel(level: number): boolean {
  return TIER_ACHIEVEMENT_LEVELS.has(level);
}

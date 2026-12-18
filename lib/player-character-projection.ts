import {
  domainGrantRequirementId,
  domainGrantSources,
} from "@/lib/player-character-acquisition";
import { findDomainGrant } from "@/lib/player-character-domain-grants";
import { companionLevel } from "@/lib/player-character-builder/companion";
import { getCard, getCardDefinition, isHopeFeature } from "@/lib/card-catalog";
import {
  getActiveCardInstances,
  isMixedAncestryInstance,
  resolveEffectiveCardFeatures,
  resolveOriginalCardFeatures,
  type CharacterCardInstance,
  type MixedAncestryComposition,
  deriveCardExperienceBonuses,
} from "@/lib/card-runtime";
import type { ResolvedCard } from "@/lib/card-types";
import {
  assessPlayerCharacter,
  requirementStatus,
  selectedFoundationDefinitions,
} from "@/lib/player-character-assessment";
import { HOPE_SLOTS } from "@/lib/player-scars";
import {
  PLAYER_STAT_KEYS,
  type PlayerStatKey,
} from "@/lib/player-stat";
import {
  PLAYER_CAPACITY_MAXIMUM,
  type PlayerBaseStatPart,
  type PlayerBaseStatParts,
  type PlayerBaseStats,
  type PlayerCharacterSheet,
  type PlayerDomain,
  type PlayerEquipmentItem,
  type PlayerInventoryEntry,
  type PlayerNarrative,
  type PlayerStatModifier,
  type PlayerSpellcastSource,
  type PlayerTraitKey,
} from "@/lib/player-character";
import type {
  PlayerCharacterAssessment,
  PlayerCharacterDefinitionContext,
  PlayerCharacterProjectedStats,
  PlayerCharacterProjectedValue,
  PlayerCharacterReadiness,
  PlayerCharacterRecord,
  PlayerCharacterUnavailableReason,
} from "@/lib/player-character-record-types";
import { DESCRIPTION_DETAIL_KEYS } from "@/lib/player-character-record-types";
import {
  validatePlayerCharacterRecord,
} from "@/lib/player-character-record-validation";
import {
  BEASTBOUND_FOUNDATION_DEFINITION_ID,
  rangerCompanionModifiers,
  resolveRangerCompanion,
  type ResolvedRangerCompanion,
} from "@/lib/ranger-companion";
import type { ResourceLanguage } from "@/lib/resource-types";
import { getEquipment } from "@/lib/equipment-catalog";
import { characterCreationCatalog, classRequestsSpellCarrier, getClassCreationDefinition, getClassNarrativeQuestions, getClassItemLabel, getStartingSupplyLabel } from "@/lib/character-creation-catalog";

export interface ProjectedPlayerCharacter {
  record: PlayerCharacterRecord;
  character: PlayerCharacterSheet;
  cards: CharacterCardInstance[];
  resolvedCards: ResolvedCard[];
  assessment: PlayerCharacterAssessment;
  projectedStats: PlayerCharacterProjectedStats;
  companion: ResolvedRangerCompanion | null;
}

const unavailable = (
  reason: PlayerCharacterUnavailableReason,
): PlayerCharacterProjectedValue<number> => ({ available: false, reason });

const available = (value: number): PlayerCharacterProjectedValue<number> => ({
  available: true,
  value,
});

function cardDefinitionFor(
  record: PlayerCharacterRecord,
  instanceId: string | null,
) {
  if (!instanceId) return undefined;
  const instance = record.cards.find((card) => card.id === instanceId);
  return instance ? getCardDefinition(instance.definitionId) : undefined;
}

function completeAdvancementModifiers(
  record: PlayerCharacterRecord,
  assessment: PlayerCharacterAssessment,
): {
  traits: Partial<Record<PlayerTraitKey, number>>;
  maxHp: number;
  maxStress: number;
  evasion: number;
  proficiency: number;
  experiences: Record<string, number>;
  /** Each completed advancement as a part of the base value it raises. */
  parts: PlayerBaseStatParts;
} {
  const parts: PlayerBaseStatParts = {};
  const raised = (stat: PlayerStatKey, level: number) => {
    (parts[stat] ??= []).push({ kind: "level", level, value: 1 });
  };
  const result = {
    traits: {} as Partial<Record<PlayerTraitKey, number>>,
    maxHp: 0,
    maxStress: 0,
    evasion: 0,
    proficiency: 0,
    experiences: {} as Record<string, number>,
    parts,
  };
  for (const entry of record.progression.levels) {
    entry.advancements.forEach((selection, index) => {
      if (
        !selection ||
        requirementStatus(
          assessment,
          `level:${entry.level}.advancement.${index}`,
        ) !== "complete"
      ) {
        return;
      }
      if (selection.kind === "traits") {
        for (const trait of selection.traits) {
          if (trait) {
            result.traits[trait] = (result.traits[trait] ?? 0) + 1;
            raised(trait, entry.level);
          }
        }
      } else if (selection.kind === "hitPoints") {
        result.maxHp += 1;
        raised("maxHp", entry.level);
      } else if (selection.kind === "stress") {
        result.maxStress += 1;
        raised("maxStress", entry.level);
      } else if (selection.kind === "evasion") {
        result.evasion += 1;
        raised("evasion", entry.level);
      } else if (selection.kind === "proficiency") {
        result.proficiency += 1;
        raised("proficiency", entry.level);
      } else if (selection.kind === "experiences") {
        for (const experienceId of selection.experienceIds) {
          if (experienceId) {
            result.experiences[experienceId] =
              (result.experiences[experienceId] ?? 0) + 1;
          }
        }
      }
    });
  }
  return result;
}

/** Stress slots of every character before advancements. */
const STARTING_STRESS_SLOTS = 6;

const TRAIT_KEYS: readonly PlayerTraitKey[] = [
  "agility",
  "strength",
  "finesse",
  "instinct",
  "presence",
  "knowledge",
];

/** Levels whose achievement raises Proficiency for every character. */
const PROFICIENCY_ACHIEVEMENT_LEVELS = [2, 5, 8];

function automaticProficiency(level: number): number {
  return (
    1 +
    PROFICIENCY_ACHIEVEMENT_LEVELS.filter((achievement) => level >= achievement)
      .length
  );
}

/**
 * The parts of every base value with more than one source, in reading
 * order: the starting value, then each level that raised it, then scars.
 */
function projectBaseStatParts(
  record: PlayerCharacterRecord,
  assessment: PlayerCharacterAssessment,
): PlayerBaseStatParts {
  const advancements = completeAdvancementModifiers(record, assessment).parts;
  const classDefinition = cardDefinitionFor(
    record,
    record.creation.classCardInstanceId,
  );
  const selectedClass =
    classDefinition?.family === "class" ? classDefinition : undefined;
  const byLevel = (stat: PlayerStatKey, extra: PlayerBaseStatPart[] = []) =>
    [...extra, ...(advancements[stat] ?? [])].sort(
      (a, b) => (a.level ?? 0) - (b.level ?? 0),
    );
  const parts: PlayerBaseStatParts = {
    maxStress: [
      { kind: "start", value: STARTING_STRESS_SLOTS },
      ...byLevel("maxStress"),
    ],
    maxHope: [
      { kind: "start", value: HOPE_SLOTS },
      ...(record.scars > 0
        ? [{ kind: "scars" as const, value: -record.scars }]
        : []),
    ],
    proficiency: [
      { kind: "start", value: 1 },
      ...byLevel(
        "proficiency",
        PROFICIENCY_ACHIEVEMENT_LEVELS.filter(
          (level) => record.level >= level,
        ).map((level) => ({ kind: "level" as const, level, value: 1 })),
      ),
    ],
  };
  if (selectedClass) {
    parts.evasion = [
      { kind: "class", value: selectedClass.startingEvasion },
      ...byLevel("evasion"),
    ];
    parts.maxHp = [
      { kind: "class", value: selectedClass.startingHitPoints },
      ...byLevel("maxHp"),
    ];
  }
  for (const trait of TRAIT_KEYS) {
    const value = record.creation.traits[trait];
    if (value !== null) {
      parts[trait] = [{ kind: "creation", value }, ...byLevel(trait)];
    }
  }
  return parts;
}

function resolveEquipment(
  record: PlayerCharacterRecord,
  context: PlayerCharacterDefinitionContext,
  language: ResourceLanguage,
): PlayerEquipmentItem[] {
  return record.equipment.flatMap((reference) => {
    const definition = context.equipment[reference.definitionId];
    return definition
      ? [
          {
            ...definition,
            ...(getEquipment(reference.definitionId, language) ?? {}),
            id: reference.id,
            equippedSlot: reference.equippedSlot,
            // Only switches the item still declares count.
            switchesOn: (reference.switchesOn ?? []).filter((id) =>
              definition.effects.some(
                (effect) => effect.kind === "switch" && effect.id === id,
              ),
            ),
          },
        ]
      : [];
  });
}

/** The inventory category of a custom object; the Sheet localizes it. */
export const CUSTOM_OBJECT_CATEGORY = "Custom object";

function resolveInventory(record: PlayerCharacterRecord, equipment: readonly PlayerEquipmentItem[], language: ResourceLanguage): PlayerInventoryEntry[] {
  const entries: PlayerInventoryEntry[] = record.startingSupplyIds.map((id) => ({
    id,
    name: getStartingSupplyLabel(id, language) ?? id,
    category: "Supply",
    features: [],
  }));
  const ownedDefinitions = new Set(record.equipment.map((item) => item.definitionId));
  const potionId = record.creation.equipment.potionDefinitionId;
  if (potionId && characterCreationCatalog.startingPotionDefinitionIds.includes(potionId) && !ownedDefinitions.has(potionId)) {
    const potion = getEquipment(potionId, language);
    if (potion) entries.push({ id: potionId, name: potion.name, category: "Consumable", description: potion.description, features: potion.features });
  }
  const classDefinitionId = record.cards.find((card) => card.id === record.creation.classCardInstanceId)?.definitionId ?? "";
  const classItemId = record.creation.equipment.classItemOptionId;
  if (classItemId && getClassCreationDefinition(classDefinitionId)?.classItemOptionIds.includes(classItemId)) {
    entries.push({ id: classItemId, name: getClassItemLabel(classItemId, language) ?? classItemId, category: "Class Item", features: [] });
  }
  if (record.creation.spellCarrier.trim() && classRequestsSpellCarrier(classDefinitionId)) {
    entries.push({ id: "spell-carrier", name: record.creation.spellCarrier.trim(), category: "Spell carrier", features: [] });
  }
  for (const item of equipment) {
    entries.push({ id: item.id, name: item.name, category: item.category, description: item.description, features: item.features, equipmentInstanceId: item.id, equippedSlot: item.equippedSlot });
  }
  for (const object of record.customObjects) {
    entries.push({ id: object.id, name: object.name, category: CUSTOM_OBJECT_CATEGORY, description: object.description || undefined, features: [], customObjectId: object.id });
  }
  return entries;
}

function projectStats(
  record: PlayerCharacterRecord,
  assessment: PlayerCharacterAssessment,
  equipment: readonly PlayerEquipmentItem[],
): PlayerCharacterProjectedStats {
  const classDefinition = cardDefinitionFor(
    record,
    record.creation.classCardInstanceId,
  );
  const selectedClass =
    classDefinition?.family === "class" ? classDefinition : undefined;
  const advancements = completeAdvancementModifiers(record, assessment);
  const initialTraits = record.creation.traits;
  // The armor in the armor slot gives the base values. With the slot empty
  // the character is unarmored, once the starting armor has been chosen.
  const armor = equipment.find((item) => item.equippedSlot === "armor");
  const armorChosen = record.creation.equipment.armorId !== null;
  const thresholds = armor?.baseThresholds
    ?.split("/")
    .map((part) => Number(part.trim()));
  const validThresholds =
    thresholds?.length === 2 && thresholds.every(Number.isFinite)
      ? thresholds
      : undefined;

  const values = Object.fromEntries(
    PLAYER_STAT_KEYS.map((key) => [key, available(0)]),
  ) as PlayerCharacterProjectedStats;
  values.level = available(record.level);
  values.maxStress = available(
    Math.min(
      PLAYER_CAPACITY_MAXIMUM,
      STARTING_STRESS_SLOTS + advancements.maxStress,
    ),
  );
  values.maxHope = available(Math.max(0, HOPE_SLOTS - record.scars));
  values.proficiency = available(
    automaticProficiency(record.level) + advancements.proficiency,
  );
  values.actionRolls = available(0);
  values.attackRolls = available(0);
  values.spellcastRolls = available(0);
  values.damageRolls = available(0);
  // Added only to damage whose type is physical (Combat Training).
  values.physicalDamageRolls = available(0);
  values.rollEdge = available(0);
  values.attackRollEdge = available(0);
  values.agilityRollEdge = available(0);
  values.agilityRollIgnoresDisadvantage = available(0);

  for (const trait of [
    "agility",
    "strength",
    "finesse",
    "instinct",
    "presence",
    "knowledge",
  ] as const) {
    const value = initialTraits[trait];
    values[trait] =
      value === null
        ? unavailable("missing-trait")
        : available(value + (advancements.traits[trait] ?? 0));
  }

  values.evasion = selectedClass
    ? available(selectedClass.startingEvasion + advancements.evasion)
    : unavailable("missing-class");
  values.maxHp = selectedClass
    ? available(
        Math.min(
          PLAYER_CAPACITY_MAXIMUM,
          selectedClass.startingHitPoints + advancements.maxHp,
        ),
      )
    : unavailable("missing-class");

  if (!armor && armorChosen) {
    // Unarmored (SRD, "Armor").
    values.armorScore = available(0);
    values.armorSlots = available(0);
    values.majorThreshold = available(record.level);
    values.severeThreshold = available(record.level * 2);
  } else if (!armor) {
    values.armorScore = unavailable("missing-equipment");
    values.armorSlots = unavailable("missing-equipment");
    values.majorThreshold = unavailable("missing-equipment");
    values.severeThreshold = unavailable("missing-equipment");
  } else {
    values.armorScore = available(armor.baseScore ?? 0);
    values.armorSlots = available(armor.baseScore ?? 0);
    values.majorThreshold = validThresholds
      ? available(validThresholds[0] + record.level)
      : unavailable("missing-equipment");
    values.severeThreshold = validThresholds
      ? available(validThresholds[1] + record.level)
      : unavailable("missing-equipment");
  }

  return values;
}

function compatibilityBaseStats(
  projected: PlayerCharacterProjectedStats,
): {
  baseStats: PlayerBaseStats;
  unavailableStats: Partial<Record<PlayerStatKey, string>>;
} {
  const unavailableStats: Partial<Record<PlayerStatKey, string>> = {};
  const baseStats = Object.fromEntries(
    PLAYER_STAT_KEYS.map((key) => {
      const value = projected[key];
      if (value.available) return [key, value.value];
      unavailableStats[key] = value.reason;
      return [key, 0];
    }),
  ) as PlayerBaseStats;
  return { baseStats, unavailableStats };
}

function identityName(
  record: PlayerCharacterRecord,
  instanceId: string | null,
  language: ResourceLanguage,
): string {
  const definition = cardDefinitionFor(record, instanceId);
  return definition ? getCard(definition.id, language)?.content.name ?? "" : "";
}

const SUBCLASS_TIER_ORDER = ["foundation", "specialization", "mastery"];

/**
 * Name of the highest card the character holds on a Subclass, found from
 * its Foundation: a Subclass that advanced reads as Specialization or Mastery.
 */
function subclassName(
  record: PlayerCharacterRecord,
  foundationInstanceId: string | null,
  cards: readonly CharacterCardInstance[],
  language: ResourceLanguage,
): string {
  const foundation = cardDefinitionFor(record, foundationInstanceId);
  if (foundation?.family !== "subclass") {
    return identityName(record, foundationInstanceId, language);
  }
  let highest = foundation;
  for (const card of cards) {
    const definition = getCardDefinition(card.definitionId);
    if (
      definition?.family === "subclass" &&
      definition.subclassId === foundation.subclassId &&
      SUBCLASS_TIER_ORDER.indexOf(definition.tier) >
        SUBCLASS_TIER_ORDER.indexOf(highest.tier)
    ) {
      highest = definition;
    }
  }
  return getCard(highest.id, language)?.content.name ?? "";
}

const mixedAncestryFallback: Record<ResourceLanguage, string> = {
  en: "Mixed Ancestry",
  es: "Ascendencia mixta",
  "pt-br": "Ancestralidade mista",
};

function resolveProjectedCard(
  instance: CharacterCardInstance,
  language: ResourceLanguage,
): ResolvedCard {
  const ordinary = getCard(instance.definitionId, language);
  if (!ordinary) {
    throw new Error(`unknown-character-definition:${instance.definitionId}`);
  }
  const original = isMixedAncestryInstance(instance)
    ? resolveMixedAncestryCard(instance, ordinary, language)
    : ordinary;
  const selected = instance.shapeshifterFeature;
  if (!selected) return original;
  // Assumed Shapeshifter form: the recorded Ancestry keeps its own features
  // (shown as suspended) and the one assumed feature is listed after them.
  const form = getCard(selected.definitionId, language);
  const feature = form?.features.find((candidate) => candidate.id === selected.featureId);
  const content = form?.content.features.find((candidate) => candidate.id === selected.featureId);
  if (!form || !feature || !content) {
    throw new Error(`unknown-character-definition:${selected.definitionId}`);
  }
  if (original.features.some((candidate) => candidate.id === feature.id)) {
    return original;
  }
  return {
    ...original,
    features: [...original.features, feature],
    content: {
      ...original.content,
      features: [...original.content.features, content],
    },
  };
}

function resolveMixedAncestryCard(
  instance: CharacterCardInstance & { composition: MixedAncestryComposition },
  ordinary: ResolvedCard,
  language: ResourceLanguage,
): ResolvedCard {
  const sources = resolveOriginalCardFeatures(instance).map(({ definition, feature, position }) => {
    const card = getCard(definition.id, language);
    const content = card?.content.features.find(
      (candidate) => candidate.id === feature.id,
    );
    if (!card || !content || !position) {
      throw new Error(`unknown-character-definition:${definition.id}`);
    }
    return { card, feature, content, position };
  });
  const [top, bottom] = sources;
  return {
    ...ordinary,
    // The composed name is the player's own: it has no English counterpart.
    englishName: undefined,
    features: sources.map(({ feature }) => feature),
    content: {
      id: instance.id,
      name:
        instance.composition.name ||
        mixedAncestryFallback[language],
      description: `${top.card.content.name} · ${bottom.card.content.name}`,
      details: {
        topDefinitionId: top.card.id,
        topSourceName: top.card.content.name,
        bottomDefinitionId: bottom.card.id,
        bottomSourceName: bottom.card.content.name,
      },
      features: sources.map(({ content }) => content),
    },
  };
}

function completeMulticlassSelections(
  record: PlayerCharacterRecord,
  assessment: PlayerCharacterAssessment,
) {
  return record.progression.levels.flatMap((entry) =>
    entry.advancements.flatMap((selection, index) =>
      selection?.kind === "multiclass" &&
      requirementStatus(
        assessment,
        `level:${entry.level}.advancement.${index}`,
      ) === "complete"
        ? [selection]
        : [],
    ),
  );
}

function selectedClassDomains(
  record: PlayerCharacterRecord,
  assessment: PlayerCharacterAssessment,
): PlayerDomain[] {
  const definition = cardDefinitionFor(
    record,
    record.creation.classCardInstanceId,
  );
  const domains =
    definition?.family === "class" ? [...definition.domains] : [];
  for (const selection of completeMulticlassSelections(record, assessment)) {
    if (selection.domain && !domains.includes(selection.domain)) {
      domains.push(selection.domain);
    }
  }
  return domains;
}

function activeFeatures(
  cards: readonly CharacterCardInstance[],
  resolvedCards: readonly ResolvedCard[],
  secondaryClassInstanceIds: ReadonlySet<string>,
): PlayerCharacterSheet["features"] {
  const activeIds = new Set(
    getActiveCardInstances(cards).map((card) => card.id),
  );
  return cards.flatMap((instance, index) => {
    if (!activeIds.has(instance.id)) return [];
    const effectiveFeatureIds = instance.shapeshifterFeature === undefined
      ? null
      : new Set(resolveEffectiveCardFeatures(instance).map(({ feature }) => feature.id));
    // NOTE (possible generalization, not applied; owner decision 2026-12-13):
    // a Hope Feature is known by the `hope-` prefix of its ID, here and below.
    // A feature could declare that it is the class's Hope Feature. Worth doing
    // when content written by the table brings class features (tasks 23.14l).
    return resolvedCards[index].content.features
      .filter((feature) =>
        (!secondaryClassInstanceIds.has(instance.id) || !isHopeFeature(feature.id)) &&
        (effectiveFeatureIds === null || effectiveFeatureIds.has(feature.id)),
      )
      .map((feature) => ({
        id: `${instance.id}:${feature.id}`,
        name: feature.name,
        source: resolvedCards[index].content.name,
        description: feature.rulesText,
        card: { instanceId: instance.id, featureId: feature.id },
      }));
  });
}

function resolveCharacterCard(
  instance: CharacterCardInstance,
  language: ResourceLanguage,
  secondaryClassInstanceIds: ReadonlySet<string>,
): ResolvedCard {
  const resolved = resolveProjectedCard(instance, language);
  if (!secondaryClassInstanceIds.has(instance.id)) return resolved;
  return {
    ...resolved,
    features: resolved.features.filter(
      (feature) => !isHopeFeature(feature.id),
    ),
    content: {
      ...resolved.content,
      features: resolved.content.features.filter(
        (feature) => !isHopeFeature(feature.id),
      ),
    },
  };
}

function projectableCardInstances(
  record: PlayerCharacterRecord,
  assessment: PlayerCharacterAssessment,
): CharacterCardInstance[] {
  const requirementsByInstance = new Map<string, string[]>();
  const register = (instanceId: string | null, requirementId: string) => {
    if (!instanceId) return;
    requirementsByInstance.set(instanceId, [
      ...(requirementsByInstance.get(instanceId) ?? []),
      requirementId,
    ]);
  };

  register(record.creation.classCardInstanceId, "creation.class");
  register(record.creation.foundationCardInstanceId, "creation.foundation");
  register(
    record.creation.ancestry?.cardInstanceId ?? null,
    "creation.ancestry",
  );
  register(record.creation.communityCardInstanceId, "creation.community");
  record.creation.domainCardInstanceIds.forEach((instanceId, index) =>
    register(instanceId, `creation.domain-card.${index}`),
  );
  for (const entry of record.progression.levels) {
    register(entry.domainCardInstanceId, `level:${entry.level}.domain-card`);
    entry.advancements.forEach((selection, index) => {
      if (!selection) return;
      const requirementId = `level:${entry.level}.advancement.${index}`;
      if (selection.kind === "domainCard" || selection.kind === "subclass") {
        register(selection.cardInstanceId, requirementId);
      } else if (selection.kind === "multiclass") {
        register(selection.classCardInstanceId, requirementId);
        register(selection.foundationCardInstanceId, requirementId);
      }
    });
  }

  for (const source of domainGrantSources(record)) {
    for (const grant of source.grants) {
      register(
        findDomainGrant(record, grant)?.cardInstanceId ?? null,
        domainGrantRequirementId(source.scope, grant),
      );
    }
  }

  return record.cards.filter((card) => {
    const requirementIds = requirementsByInstance.get(card.id);
    return (
      !requirementIds ||
      requirementIds.some(
        (requirementId) =>
          requirementStatus(assessment, requirementId) === "complete",
      )
    );
  });
}

/**
 * Projects the current, possibly incomplete, canonical JSON into the Sheet
 * compatibility model. Missing values stay explicit in `projectedStats` and
 * `character.unavailableStats`; numeric zero in `baseStats` is only an adapter
 * for legacy resolvers and is never presented as authoritative.
 */
function projectNarrative(
  record: PlayerCharacterRecord,
  language: ResourceLanguage,
): PlayerNarrative {
  const currentClassDefinitionId = cardDefinitionFor(
    record,
    record.creation.classCardInstanceId,
  )?.id;
  return {
    descriptionDetails: DESCRIPTION_DETAIL_KEYS.flatMap((key) => {
      const text = record.identity.descriptionDetails[key];
      return text ? [{ key, text }] : [];
    }),
    background: record.creation.background,
    connections: [...record.creation.connections],
    responses: record.creation.promptResponses
      .filter((response) => response.answer.trim().length > 0)
      .map((response) => {
        const questions = getClassNarrativeQuestions(
          response.sourceClassDefinitionId,
          language,
        );
        const official =
          (response.kind === "background"
            ? questions.background
            : questions.connections)[response.promptIndex] ?? "";
        return {
          kind: response.kind,
          question: response.customQuestion ?? official,
          customQuestion: response.customQuestion !== null,
          answer: response.answer,
          sourceClassName:
            getCard(response.sourceClassDefinitionId, language)?.content
              .name ?? "",
          currentClass:
            response.sourceClassDefinitionId === currentClassDefinitionId,
        };
      }),
  };
}

export function projectPlayerCharacterRecord(
  input: PlayerCharacterRecord,
  language: ResourceLanguage,
  context: PlayerCharacterDefinitionContext = { equipment: {} },
): ProjectedPlayerCharacter {
  const record = validatePlayerCharacterRecord(input, context);
  const assessment = assessPlayerCharacter(record, context);
  const equipment = resolveEquipment(record, context, language);
  const inventory = resolveInventory(record, equipment, language);
  const projectedStats = projectStats(record, assessment, equipment);
  const { baseStats, unavailableStats } =
    compatibilityBaseStats(projectedStats);
  const runtimeCards = projectableCardInstances(record, assessment);
  const completeMulticlass = completeMulticlassSelections(record, assessment);
  const secondaryClassInstanceIds = new Set(
    completeMulticlass.flatMap((selection) =>
      selection.classCardInstanceId ? [selection.classCardInstanceId] : [],
    ),
  );
  const cardExperienceBonuses = deriveCardExperienceBonuses(runtimeCards);
  const resolvedCards = runtimeCards.map((instance) =>
    resolveCharacterCard(instance, language, secondaryClassInstanceIds),
  );
  const foundationDefinitions = selectedFoundationDefinitions(
    record,
    assessment,
  );
  const validFoundationIds = new Set(
    foundationDefinitions.map((definition) => definition.id),
  );
  const spellcastSources: PlayerSpellcastSource[] = record.cards
    .flatMap((instance) => {
      const definition = getCardDefinition(instance.definitionId);
      if (
        definition?.family !== "subclass" ||
        definition.tier !== "foundation" ||
        !definition.spellcastTrait ||
        !validFoundationIds.has(definition.id)
      ) {
        return [];
      }
      const trait = definition.spellcastTrait;
      const projectedTrait = projectedStats[trait];
      return definition.family === "subclass" &&
        definition.tier === "foundation" &&
        trait &&
        validFoundationIds.has(definition.id)
        ? [{
            instanceId: instance.id,
            definitionId: definition.id,
            label: getCard(definition.id, language)?.content.name,
            trait,
            value: projectedTrait.available
              ? projectedTrait.value
              : null,
          }]
        : [];
    })
    .sort(
      (left, right) =>
        left.definitionId.localeCompare(right.definitionId) ||
        left.instanceId.localeCompare(right.instanceId),
    );
  const spellcastTraits = [
    ...new Set(
      foundationDefinitions.flatMap((definition) =>
        definition.spellcastTrait ? [definition.spellcastTrait] : [],
      ),
    ),
  ];
  const availableSpellcastSources = spellcastSources.filter(
    (source): source is PlayerSpellcastSource & { value: number } =>
      source.value !== null,
  );
  const highestSpellcastValue =
    availableSpellcastSources.length > 0
      ? Math.max(...availableSpellcastSources.map((source) => source.value))
      : undefined;
  const highestSpellcastSources = availableSpellcastSources.filter(
    (source) => source.value === highestSpellcastValue,
  );
  const recommendedSpellcastSourceId =
    highestSpellcastSources.length === 1
      ? highestSpellcastSources[0].instanceId
      : undefined;
  const mixedAncestry =
    record.creation.ancestry?.kind === "mixed"
      ? record.cards.find(
          (card) =>
            card.id === record.creation.ancestry?.cardInstanceId &&
            isMixedAncestryInstance(card),
        )
      : undefined;
  const ancestryInstance = record.cards.find(
    (card) => card.id === record.creation.ancestry?.cardInstanceId,
  );
  const assumedAncestry = ancestryInstance?.shapeshifterFeature
    ? getCard(ancestryInstance.shapeshifterFeature.definitionId, language)?.content.name ?? ""
    : "";
  const ancestry = record.creation.ancestry?.kind === "single"
      ? identityName(
          record,
          record.creation.ancestry.cardInstanceId,
          language,
        )
      : record.creation.ancestry?.kind === "mixed"
        ? mixedAncestry && isMixedAncestryInstance(mixedAncestry)
          ? mixedAncestry.composition.name || mixedAncestryFallback[language]
          : mixedAncestryFallback[language]
        : "";
  const subclass = subclassName(
    record,
    record.creation.foundationCardInstanceId,
    runtimeCards,
    language,
  );
  const hasBeastbound = runtimeCards.some(
    (card) => card.definitionId === BEASTBOUND_FOUNDATION_DEFINITION_ID,
  );
  const companion =
    record.companion && hasBeastbound
      ? resolveRangerCompanion(record.companion, companionLevel(record), runtimeCards)
      : null;
  const modifiers: PlayerStatModifier[] = [
    ...record.manualModifiers,
    ...(companion ? rangerCompanionModifiers(companion) : []),
  ];

  return {
    record,
    cards: runtimeCards,
    resolvedCards,
    assessment,
    projectedStats,
    companion,
    character: {
      id: record.id,
      name: record.identity.name,
      pronouns: record.identity.pronouns,
      ancestry,
      ...(assumedAncestry ? { assumedAncestry } : {}),
      community: identityName(
        record,
        record.creation.communityCardInstanceId,
        language,
      ),
      className: identityName(
        record,
        record.creation.classCardInstanceId,
        language,
      ),
      subclass,
      ...(completeMulticlass.length > 0
        ? {
            multiclass: completeMulticlass.map((selection) => ({
              className: identityName(
                record,
                selection.classCardInstanceId,
                language,
              ),
              subclass: subclassName(
                record,
                selection.foundationCardInstanceId,
                runtimeCards,
                language,
              ),
            })),
          }
        : {}),
      domains: selectedClassDomains(record, assessment),
      spellcastTraits,
      spellcastTrait:
        spellcastTraits.length === 1 ? spellcastTraits[0] : undefined,
      spellcastSources,
      ...(recommendedSpellcastSourceId
        ? { recommendedSpellcastSourceId }
        : {}),
      baseStats,
      baseStatParts: projectBaseStatParts(record, assessment),
      unavailableStats,
      modifiers,
      scars: record.scars,
      marked: { ...record.marked },
      conditions: [...record.conditions],
      equipment,
      inventory,
      gold: { ...record.gold },
      startingSupplyIds: [...record.startingSupplyIds],
      experiences: record.experiences.map((experience) => ({
        ...experience,
        modifier:
          experience.modifier +
          (completeAdvancementModifiers(record, assessment).experiences[
            experience.id
          ] ?? 0) +
          // Permanent bonuses chosen on a card (Master of The Craft).
          cardExperienceBonuses
            .filter((bonus) => bonus.experienceId === experience.id)
            .reduce((total, bonus) => total + bonus.bonus, 0),
      })),
      features: activeFeatures(
        runtimeCards,
        resolvedCards,
        secondaryClassInstanceIds,
      ),
      notes: record.identity.description,
      narrative: projectNarrative(record, language),
    },
  };
}

export function playerCharacterOperationReadiness(
  projected: ProjectedPlayerCharacter,
  requirements: readonly PlayerStatKey[],
): PlayerCharacterReadiness {
  for (const requirement of requirements) {
    const value = projected.projectedStats[requirement];
    if (!value.available) return { ready: false, reason: value.reason };
  }
  return { ready: true };
}

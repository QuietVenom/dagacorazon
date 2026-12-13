import {
  acquiredExperiences,
  domainEligibleAtLevel,
  domainGrantRequirementId,
  domainGrantSources,
  type DomainGrantSource,
} from "@/lib/player-character-acquisition";
import { findDomainGrant } from "@/lib/player-character-domain-grants";
import { getCardDefinition } from "@/lib/card-catalog";
import {
  isMixedAncestryInstance,
  resolveEffectiveCardFeatures,
} from "@/lib/card-runtime";
import type {
  CardDefinition,
  ClassCardDefinition,
  DomainCardDefinition,
  SubclassCardDefinition,
} from "@/lib/card-types";
import {
  PLAYER_CAPACITY_MAXIMUM,
  characterTier,
  type PlayerDomain,
} from "@/lib/player-character";
import {
  advancementSlotCost,
  type PlayerCharacterAdvancementSelection,
  type PlayerCharacterAssessment,
  type PlayerCharacterDefinitionContext,
  type PlayerCharacterRecord,
  type PlayerCharacterRequirementNode,
  type PlayerCharacterRequirementScope,
  type PlayerCharacterRequirementStatus,
  type PlayerCharacterRequirementSummary,
} from "@/lib/player-character-record-types";
import {
  INITIAL_TRAIT_DISTRIBUTION,
  advancementMarks,
  advancementSourceTiers,
  characterCreationCatalog,
  isClassItemForClass,
  isTierAchievementLevel,
  type AdvancementSourceTier,
  additionalDomainCardLevelCap,
} from "@/lib/character-creation-catalog";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import {
  companionTrainingRequirements,
  companionExperienceIndex,
  companionCreationProgress,
  hasBeastboundCompanion,
} from "@/lib/player-character-builder/companion";

function node(
  id: string,
  scope: PlayerCharacterRequirementScope,
  status: PlayerCharacterRequirementStatus,
  reason: string,
  children?: PlayerCharacterRequirementNode[],
): PlayerCharacterRequirementNode {
  return { id, scope, status, reason, ...(children ? { children } : {}) };
}

function leaves(
  nodes: readonly PlayerCharacterRequirementNode[],
): PlayerCharacterRequirementNode[] {
  return nodes.flatMap((entry) =>
    entry.status !== "invalid" && entry.children?.length
      ? leaves(entry.children)
      : [entry],
  );
}

function summarize(
  nodes: readonly PlayerCharacterRequirementNode[],
): PlayerCharacterRequirementSummary {
  const requiredLeaves = leaves(nodes);
  const completed = requiredLeaves.filter(
    (entry) => entry.status === "complete",
  ).length;
  const pending = requiredLeaves.filter(
    (entry) => entry.status === "pending",
  ).length;
  const invalid = requiredLeaves.filter(
    (entry) => entry.status === "invalid",
  ).length;
  return {
    completed,
    total: requiredLeaves.length,
    pending,
    invalid,
  };
}

function cardFor(
  record: PlayerCharacterRecord,
  instanceId: string | null,
): CardDefinition | undefined {
  if (!instanceId) return undefined;
  const instance = record.cards.find((card) => card.id === instanceId);
  return instance ? getCardDefinition(instance.definitionId) : undefined;
}

function referenceNode(
  record: PlayerCharacterRecord,
  id: string,
  scope: PlayerCharacterRequirementScope,
  instanceId: string | null,
  family: CardDefinition["family"],
): PlayerCharacterRequirementNode {
  if (!instanceId) return node(id, scope, "pending", `missing-${family}`);
  const definition = cardFor(record, instanceId);
  return definition?.family === family
    ? node(id, scope, "complete", "selected")
    : node(id, scope, "invalid", `expected-${family}`);
}

function primaryClass(
  record: PlayerCharacterRecord,
): ClassCardDefinition | undefined {
  const definition = cardFor(record, record.creation.classCardInstanceId);
  return definition?.family === "class" ? definition : undefined;
}

function initialCreationNodes(
  record: PlayerCharacterRecord,
  context: PlayerCharacterDefinitionContext,
): PlayerCharacterRequirementNode[] {
  const scope = "creation";
  const classDefinition = primaryClass(record);
  const result: PlayerCharacterRequirementNode[] = [
    referenceNode(
      record,
      "creation.class",
      scope,
      record.creation.classCardInstanceId,
      "class",
    ),
  ];

  const foundation = cardFor(
    record,
    record.creation.foundationCardInstanceId,
  );
  result.push(
    !record.creation.foundationCardInstanceId
      ? node("creation.foundation", scope, "pending", "missing-foundation")
      : foundation?.family !== "subclass" ||
          foundation.tier !== "foundation" ||
          (classDefinition && foundation.classId !== classDefinition.id)
        ? node("creation.foundation", scope, "invalid", "invalid-foundation")
        : node("creation.foundation", scope, "complete", "selected"),
  );

  if (!record.creation.ancestry) {
    result.push(
      node("creation.ancestry", scope, "pending", "missing-ancestry"),
    );
  } else if (record.creation.ancestry.kind === "mixed") {
    const instance = record.cards.find(
      (card) => card.id === record.creation.ancestry?.cardInstanceId,
    );
    const valid =
      instance &&
      isMixedAncestryInstance(instance) &&
      (() => {
        try {
          const features = resolveEffectiveCardFeatures({ ...instance, shapeshifterFeature: undefined });
          return (
            features.length === 2 &&
            features[0]?.position === "top" &&
            features[1]?.position === "bottom"
          );
        } catch {
          return false;
        }
      })();
    result.push(
      node(
        "creation.ancestry",
        scope,
        valid ? "complete" : "invalid",
        valid ? "selected-mixed-ancestry" : "invalid-mixed-ancestry",
      ),
    );
  } else {
    result.push(
      referenceNode(
        record,
        "creation.ancestry",
        scope,
        record.creation.ancestry.cardInstanceId,
        "ancestry",
      ),
    );
  }
  result.push(
    referenceNode(
      record,
      "creation.community",
      scope,
      record.creation.communityCardInstanceId,
      "community",
    ),
  );
  const traitValues = Object.values(record.creation.traits);
  const traitsComplete = traitValues.every(
    (value): value is number => value !== null,
  );
  result.push(
    !traitsComplete
      ? node("creation.traits", scope, "pending", "missing-traits")
      : [...traitValues].sort((left, right) => left - right).every(
            (value, index) => value === INITIAL_TRAIT_DISTRIBUTION[index],
          )
        ? node("creation.traits", scope, "complete", "valid-traits")
        : node(
            "creation.traits",
            scope,
            "invalid",
            "invalid-trait-distribution",
          ),
  );

  const selectedEquipment = (instanceId: string | null) => {
    const reference = record.equipment.find((item) => item.id === instanceId);
    return reference ? context.equipment[reference.definitionId] : undefined;
  };
  const primary = selectedEquipment(
    record.creation.equipment.primaryWeaponId,
  );
  const secondary = selectedEquipment(
    record.creation.equipment.secondaryWeaponId,
  );
  const armor = selectedEquipment(record.creation.equipment.armorId);
  // A choice that names an item no longer carried was made and then removed
  // from the inventory: the requirement stays complete.
  const removed = (instanceId: string | null) =>
    instanceId !== null &&
    !record.equipment.some((item) => item.id === instanceId);
  const removedNode = (id: string) =>
    node(id, scope, "complete", "removed-from-inventory");
  const hasSpellcast = selectedFoundationDefinitions(record).some((foundation) => Boolean(foundation.spellcastTrait));
  result.push(
    !record.creation.equipment.primaryWeaponId
      ? node(
          "creation.equipment.primaryWeaponId",
          scope,
          "pending",
          "missing-primary-weapon",
        )
      : removed(record.creation.equipment.primaryWeaponId)
        ? removedNode("creation.equipment.primaryWeaponId")
      : !primary ||
          primary.tier !== 1 ||
          !["Physical Weapon", "Magic Weapon", "Wheelchair"].includes(
            primary.category,
          ) ||
          (primary.damageType === "Magical" && !hasSpellcast)
        ? node(
            "creation.equipment.primaryWeaponId",
            scope,
            "invalid",
            primary?.damageType === "Magical" && !hasSpellcast ? "missing-spellcast-source" : "invalid-starting-primary",
          )
        : node(
            "creation.equipment.primaryWeaponId",
            scope,
            "complete",
            "selected",
          ),
  );
  const secondaryRequired =
    !removed(record.creation.equipment.primaryWeaponId) &&
    primary?.burden !== "Two-Handed";
  result.push(
    !record.creation.equipment.secondaryWeaponId
      ? node(
          "creation.equipment.secondaryWeaponId",
          scope,
          secondaryRequired ? "pending" : "complete",
          secondaryRequired
            ? "missing-secondary-weapon"
            : "two-handed-primary",
        )
      : removed(record.creation.equipment.secondaryWeaponId)
        ? removedNode("creation.equipment.secondaryWeaponId")
      : !secondary ||
          secondary.tier !== 1 ||
          secondary.category !== "Secondary Weapon"
        ? node(
            "creation.equipment.secondaryWeaponId",
            scope,
            "invalid",
            "invalid-starting-secondary",
          )
        : node(
            "creation.equipment.secondaryWeaponId",
            scope,
            "complete",
            "selected",
          ),
  );
  result.push(
    !record.creation.equipment.armorId
      ? node(
          "creation.equipment.armorId",
          scope,
          "pending",
          "missing-armor",
        )
      : removed(record.creation.equipment.armorId)
        ? removedNode("creation.equipment.armorId")
      : !armor || armor.tier !== 1 || armor.category !== "Armor"
        ? node(
            "creation.equipment.armorId",
            scope,
            "invalid",
            "invalid-starting-armor",
          )
        : node("creation.equipment.armorId", scope, "complete", "selected"),
  );
  const potion = record.creation.equipment.potionDefinitionId;
  result.push(
    !potion
      ? node(
          "creation.equipment.potionDefinitionId",
          scope,
          "pending",
          "missing-potion",
        )
      : !characterCreationCatalog.startingPotionDefinitionIds.includes(potion)
        ? node(
            "creation.equipment.potionDefinitionId",
            scope,
            "invalid",
            "invalid-starting-potion",
          )
        : node(
            "creation.equipment.potionDefinitionId",
            scope,
            "complete",
            "selected",
          ),
  );
  const classItem = record.creation.equipment.classItemOptionId;
  result.push(
    !classItem
      ? node(
          "creation.equipment.classItemOptionId",
          scope,
          "pending",
          "missing-class-item",
        )
      : !classDefinition ||
          !isClassItemForClass(classItem, classDefinition.id)
        ? node(
            "creation.equipment.classItemOptionId",
            scope,
            "invalid",
            "invalid-class-item",
          )
        : node(
            "creation.equipment.classItemOptionId",
            scope,
            "complete",
            "selected",
          ),
  );

  record.creation.experienceIds.forEach((experienceId, index) => {
    const experience = record.experiences.find(
      (entry) => entry.id === experienceId,
    );
    result.push(
      !experienceId
        ? node(
            `creation.experience.${index}`,
            scope,
            "pending",
            "missing-experience",
          )
        : !experience || experience.modifier !== 2
          ? node(
              `creation.experience.${index}`,
              scope,
              "invalid",
              "invalid-starting-experience",
            )
          : node(
              `creation.experience.${index}`,
              scope,
              "complete",
              "selected",
            ),
    );
  });

  record.creation.domainCardInstanceIds.forEach((instanceId, index) => {
    const definition = cardFor(record, instanceId);
    result.push(
      !instanceId
        ? node(
            `creation.domain-card.${index}`,
            scope,
            "pending",
            "missing-domain-card",
          )
        : definition?.family !== "domain" ||
            definition.level !== 1 ||
            !classDefinition?.domains.includes(definition.domain)
          ? node(
              `creation.domain-card.${index}`,
              scope,
              "invalid",
              "invalid-starting-domain-card",
            )
          : node(
              `creation.domain-card.${index}`,
              scope,
              "complete",
              "selected",
            ),
    );
  });

  if (hasBeastboundCompanion(record)) {
    const progress = companionCreationProgress(record.companion);
    result.push(
      node(
        "creation.companion",
        scope,
        progress.complete ? "complete" : "pending",
        progress.complete ? "companion-ready" : "companion-incomplete",
      ),
    );
  }

  return result;
}

function domainCardStatus(
  record: PlayerCharacterRecord,
  instanceId: string | null,
  acquiredAtLevel: number,
  multiclassDomains: ReadonlySet<PlayerDomain> = new Set(),
): { status: PlayerCharacterRequirementStatus; reason: string } {
  if (!instanceId) return { status: "pending", reason: "missing-domain-card" };
  const definition = cardFor(record, instanceId);
  if (definition?.family !== "domain") {
    return { status: "invalid", reason: "expected-domain-card" };
  }
  if (domainEligibleAtLevel(record, definition.id, acquiredAtLevel, multiclassDomains)) {
    return { status: "complete", reason: "selected" };
  }
  return {
    status: "invalid",
    reason: "domain-card-ineligible-at-acquisition-level",
  };
}

function advancementSubchoices(
  record: PlayerCharacterRecord,
  selection: PlayerCharacterAdvancementSelection,
  scope: `level:${number}`,
  index: number,
): PlayerCharacterRequirementNode[] {
  const prefix = `${scope}.advancement.${index}`;
  if (selection.kind === "traits") {
    return selection.traits.map((trait, traitIndex) =>
      node(
        `${prefix}.trait.${traitIndex}`,
        scope,
        trait ? "complete" : "pending",
        trait ? "selected" : "missing-trait",
      ),
    );
  }
  if (selection.kind === "experiences") {
    return selection.experienceIds.map((experienceId, experienceIndex) =>
      node(
        `${prefix}.experience.${experienceIndex}`,
        scope,
        experienceId ? "complete" : "pending",
        experienceId ? "selected" : "missing-experience",
      ),
    );
  }
  if (
    selection.kind === "domainCard" ||
    selection.kind === "subclass"
  ) {
    return [
      node(
        `${prefix}.card`,
        scope,
        selection.cardInstanceId ? "complete" : "pending",
        selection.cardInstanceId ? "selected" : "missing-card",
      ),
    ];
  }
  if (selection.kind === "multiclass") {
    const classDefinition = cardFor(record, selection.classCardInstanceId);
    const foundation = cardFor(record, selection.foundationCardInstanceId);
    const classStatus = !selection.classCardInstanceId
      ? { status: "pending" as const, reason: "missing-class" }
      : classDefinition?.family !== "class" ||
          classDefinition.id === primaryClass(record)?.id
        ? { status: "invalid" as const, reason: "invalid-multiclass-class" }
        : { status: "complete" as const, reason: "selected" };
    const domainStatus = !selection.domain
      ? { status: "pending" as const, reason: "missing-domain" }
      : classDefinition?.family !== "class" ||
          !classDefinition.domains.includes(selection.domain)
        ? { status: "invalid" as const, reason: "invalid-multiclass-domain" }
        : { status: "complete" as const, reason: "selected" };
    const foundationStatus = !selection.foundationCardInstanceId
      ? { status: "pending" as const, reason: "missing-foundation" }
      : foundation?.family !== "subclass" ||
          foundation.tier !== "foundation" ||
          classDefinition?.family !== "class" ||
          foundation.classId !== classDefinition.id
        ? {
            status: "invalid" as const,
            reason: "invalid-multiclass-foundation",
          }
        : { status: "complete" as const, reason: "selected" };
    return [
      node(
        `${prefix}.class`,
        scope,
        classStatus.status,
        classStatus.reason,
      ),
      node(
        `${prefix}.domain`,
        scope,
        domainStatus.status,
        domainStatus.reason,
      ),
      node(
        `${prefix}.foundation`,
        scope,
        foundationStatus.status,
        foundationStatus.reason,
      ),
    ];
  }
  return [];
}

const STARTING_STRESS_SLOTS = 6;

function baseCapacity(
  record: PlayerCharacterRecord,
  kind: "hitPoints" | "stress",
): number | undefined {
  return kind === "stress"
    ? STARTING_STRESS_SLOTS
    : primaryClass(record)?.startingHitPoints;
}

function validateAdvancement(
  record: PlayerCharacterRecord,
  selection: PlayerCharacterAdvancementSelection,
  level: number,
  priorMarks: ReadonlyMap<string, number>,
  selectedInLevel: readonly PlayerCharacterAdvancementSelection[],
  traitsMarkedInTier: ReadonlySet<string>,
  multiclassDomains: ReadonlySet<PlayerDomain>,
  acquiredSubclassTiers: ReadonlyMap<
    string,
    ReadonlySet<SubclassCardDefinition["tier"]>
  >,
): { status: PlayerCharacterRequirementStatus; reason: string } {
  const tier = characterTier(level);
  if (selection.sourceTier > tier) {
    return { status: "invalid", reason: "advancement-unavailable-in-tier" };
  }
  const markLimit = advancementMarks(selection.kind, selection.sourceTier);
  if (markLimit === 0) {
    return { status: "invalid", reason: "advancement-unavailable-in-tier" };
  }
  const markKey = `${selection.kind}:${selection.sourceTier}`;
  const marksEarlierInLevel = selectedInLevel.filter(
    (candidate) =>
      candidate.kind === selection.kind &&
      candidate.sourceTier === selection.sourceTier,
  ).length;
  if ((priorMarks.get(markKey) ?? 0) + marksEarlierInLevel >= markLimit) {
    return { status: "invalid", reason: "advancement-tier-limit" };
  }
  if (
    (selection.kind === "subclass" &&
      (selectedInLevel.some(
        (candidate) =>
          candidate.kind === "multiclass" &&
          candidate.sourceTier === selection.sourceTier,
      ) ||
        (priorMarks.get(`multiclass:${selection.sourceTier}`) ?? 0) > 0)) ||
    (selection.kind === "multiclass" &&
      (selectedInLevel.some(
        (candidate) =>
          candidate.kind === "subclass" &&
          candidate.sourceTier === selection.sourceTier,
      ) ||
        (priorMarks.get(`subclass:${selection.sourceTier}`) ?? 0) > 0))
  ) {
    return {
      status: "invalid",
      reason: "subclass-multiclass-tier-exclusion",
    };
  }
  if (selection.kind === "hitPoints" || selection.kind === "stress") {
    // Earlier valid capacity Advancements, in ledger order, keep their effect;
    // one that would pass the SRD maximum is ineffective and reported as such.
    const base = baseCapacity(record, selection.kind);
    const used =
      [...priorMarks]
        .filter(([key]) => key.startsWith(`${selection.kind}:`))
        .reduce((sum, [, count]) => sum + count, 0) +
      selectedInLevel.filter((item) => item.kind === selection.kind).length;
    if (base !== undefined && base + used >= PLAYER_CAPACITY_MAXIMUM) {
      return { status: "invalid", reason: "capacity-limit" };
    }
  }
  if (selection.kind === "traits") {
    const [first, second] = selection.traits;
    if (!first || !second) return { status: "pending", reason: "missing-traits" };
    if (first === second) {
      return { status: "invalid", reason: "duplicate-trait-selection" };
    }
    if (
      traitsMarkedInTier.has(first) ||
      traitsMarkedInTier.has(second)
    ) {
      return { status: "invalid", reason: "trait-already-marked-in-tier" };
    }
  }
  if (selection.kind === "experiences") {
    const [first, second] = selection.experienceIds;
    if (!first || !second) {
      return { status: "pending", reason: "missing-experiences" };
    }
    if (first === second) {
      return { status: "invalid", reason: "duplicate-experience-selection" };
    }
    const known = (id: string) =>
      record.experiences.some((experience) => experience.id === id);
    if (!known(first) || !known(second)) {
      return { status: "invalid", reason: "unknown-experience-selection" };
    }
    // Only Experiences the character already had at this Level can improve;
    // a later Tier Experience cannot be reached back to.
    const acquired = acquiredExperiences(record, level);
    if (
      !acquired.some((experience) => experience.id === first) ||
      !acquired.some((experience) => experience.id === second)
    ) {
      return { status: "invalid", reason: "experience-not-yet-acquired" };
    }
  }
  if (selection.kind === "domainCard") {
    const status = domainCardStatus(
      record,
      selection.cardInstanceId,
      level,
      multiclassDomains,
    );
    // The class sheets cap each Tier's additional-card option ("up to level
    // 4" in Tier 2, "up to level 7" in Tier 3). The cap matters when a later
    // Level spends an earlier Tier's unused option.
    const cap = additionalDomainCardLevelCap(selection.sourceTier);
    const card = cardFor(record, selection.cardInstanceId);
    if (
      status.status === "complete" &&
      cap !== null &&
      card?.family === "domain" &&
      card.level > cap
    ) {
      return { status: "invalid", reason: "domain-card-above-tier-cap" };
    }
    return status;
  }
  if (selection.kind === "subclass") {
    if (!selection.cardInstanceId) {
      return { status: "pending", reason: "missing-subclass-card" };
    }
    const definition = cardFor(record, selection.cardInstanceId);
    if (definition?.family !== "subclass") {
      return { status: "invalid", reason: "invalid-subclass-upgrade" };
    }
    const branchTiers = acquiredSubclassTiers.get(definition.subclassId);
    const allowedTier = !branchTiers
      ? undefined
      : !branchTiers.has("specialization")
      ? "specialization"
      : !branchTiers.has("mastery")
        ? "mastery"
        : undefined;
    if (
      !allowedTier ||
      definition.tier !== allowedTier
    ) {
      return { status: "invalid", reason: "invalid-subclass-upgrade" };
    }
  }
  if (selection.kind === "multiclass") {
    if (
      !selection.classCardInstanceId ||
      !selection.domain ||
      !selection.foundationCardInstanceId
    ) {
      return { status: "pending", reason: "incomplete-multiclass" };
    }
    const classDefinition = cardFor(record, selection.classCardInstanceId);
    const foundation = cardFor(record, selection.foundationCardInstanceId);
    if (
      classDefinition?.family !== "class" ||
      classDefinition.id === primaryClass(record)?.id ||
      !classDefinition.domains.includes(selection.domain) ||
      foundation?.family !== "subclass" ||
      foundation.tier !== "foundation" ||
      foundation.classId !== classDefinition.id
    ) {
      return { status: "invalid", reason: "invalid-multiclass-selection" };
    }
  }
  return { status: "complete", reason: "selected" };
}

/**
 * One requirement per Domain Card a feature grants, in the scope where its
 * source card was acquired. A grant counts only while its source is a valid
 * acquisition, and its card follows that Level's shared Domain eligibility.
 */
function domainGrantNodes(
  record: PlayerCharacterRecord,
  sources: readonly DomainGrantSource[],
  multiclassDomains: ReadonlySet<PlayerDomain>,
  isComplete: (requirementId: string) => boolean,
): PlayerCharacterRequirementNode[] {
  return sources.flatMap((source) => {
    if (source.viaRequirementId && !isComplete(source.viaRequirementId)) {
      return [];
    }
    return source.grants.map((grant) => {
      const id = domainGrantRequirementId(source.scope, grant);
      const cardInstanceId = findDomainGrant(record, grant)?.cardInstanceId;
      if (!cardInstanceId) {
        return node(id, source.scope, "pending", "missing-domain-grant");
      }
      const status = domainCardStatus(
        record,
        cardInstanceId,
        source.level,
        multiclassDomains,
      );
      return node(id, source.scope, status.status, status.reason);
    });
  });
}

function progressionNodes(
  record: PlayerCharacterRecord,
): PlayerCharacterRequirementNode[] {
  const result: PlayerCharacterRequirementNode[] = [];
  const priorMarks = new Map<string, number>();
  const traitsByTier = new Map<number, Set<string>>();
  const multiclassDomains = new Set<PlayerDomain>();
  const grantSources = domainGrantSources(record);
  let multiclassTaken = false;
  const initialFoundation = cardFor(
    record,
    record.creation.foundationCardInstanceId,
  );
  const acquiredSubclassTiers = new Map<
    string,
    Set<SubclassCardDefinition["tier"]>
  >();
  if (
    initialFoundation?.family === "subclass" &&
    initialFoundation.tier === "foundation"
  ) {
    acquiredSubclassTiers.set(
      initialFoundation.subclassId,
      new Set(["foundation"]),
    );
  }
  result.push(
    ...domainGrantNodes(
      record,
      grantSources.filter((source) => source.scope === "creation"),
      multiclassDomains,
      () => true,
    ),
  );

  for (const entry of record.progression.levels) {
    const scope = `level:${entry.level}` as const;

    if (isTierAchievementLevel(entry.level)) {
      const experience = record.experiences.find(
        (item) => item.id === entry.tierExperienceId,
      );
      result.push(
        !entry.tierExperienceId
          ? node(
              `${scope}.tier-experience`,
              scope,
              "pending",
              "missing-tier-experience",
            )
          : !experience || experience.modifier !== 2
            ? node(
                `${scope}.tier-experience`,
                scope,
                "invalid",
                "invalid-tier-experience",
              )
            : node(
                `${scope}.tier-experience`,
                scope,
                "complete",
                "selected",
              ),
      );
    }

    if (hasBeastboundCompanion(record)) {
      for (const requirement of companionTrainingRequirements(record, entry.level)) {
        const complete = (record.companion?.training.length ?? 0) > requirement.index;
        result.push(node(`${scope}.${requirement.id}`, scope, complete ? "complete" : "pending", complete ? "selected" : "missing-companion-training"));
      }
      const index = companionExperienceIndex(record, entry.level);
      if (index !== null) {
        const complete = Boolean(record.companion?.experiences[index]?.name.trim());
        result.push(node(`${scope}.companion-experience`, scope, complete ? "complete" : "pending", complete ? "selected" : "missing-companion-experience"));
      }
    }

    const totalCost = entry.advancements.reduce(
      (total, selection) =>
        total + (selection ? advancementSlotCost(selection) : 0),
      0,
    );
    // Earlier selections of this Level not yet counted in `priorMarks`
    // (pending or invalid ones). A complete one is counted there only.
    const uncountedInLevel: PlayerCharacterAdvancementSelection[] = [];
    const twoSlotIndex =
      totalCost === 2
        ? entry.advancements.findIndex(
            (selection) => selection && advancementSlotCost(selection) === 2,
          )
        : -1;
    entry.advancements.forEach((selection, index) => {
      if (selection === null && twoSlotIndex !== -1) {
        result.push(
          node(
            `${scope}.advancement.${index}`,
            scope,
            "complete",
            "covered-by-two-slot-advancement",
          ),
        );
        return;
      }
      if (!selection) {
        result.push(
          node(
            `${scope}.advancement.${index}`,
            scope,
            "pending",
            "missing-advancement",
          ),
        );
        return;
      }
      const traitsMarked =
        traitsByTier.get(characterTier(entry.level)) ?? new Set<string>();
      traitsByTier.set(characterTier(entry.level), traitsMarked);
      const validation = validateAdvancement(
        record,
        selection,
        entry.level,
        priorMarks,
        uncountedInLevel,
        traitsMarked,
        multiclassDomains,
        acquiredSubclassTiers,
      );
      const status =
        totalCost > 2 ||
        (selection.kind === "multiclass" && multiclassTaken)
          ? "invalid"
          : validation.status;
      const reason =
        totalCost > 2
          ? "advancement-slot-cost-exceeded"
          : selection.kind === "multiclass" && multiclassTaken
            ? "multiclass-already-taken"
            : validation.reason;
      const children = advancementSubchoices(record, selection, scope, index);
      result.push(
        node(
          `${scope}.advancement.${index}`,
          scope,
          status,
          reason,
          children.length ? children : undefined,
        ),
      );
      if (status !== "complete") uncountedInLevel.push(selection);
      if (status === "complete") {
        const markKey = `${selection.kind}:${selection.sourceTier}`;
        priorMarks.set(markKey, (priorMarks.get(markKey) ?? 0) + 1);
        if (selection.kind === "traits") {
          selection.traits.forEach((trait) => {
            if (trait) traitsMarked.add(trait);
          });
        }
        if (selection.kind === "multiclass") {
          multiclassTaken = true;
          if (selection.domain) multiclassDomains.add(selection.domain);
          const foundation = cardFor(
            record,
            selection.foundationCardInstanceId,
          );
          if (
            foundation?.family === "subclass" &&
            foundation.tier === "foundation"
          ) {
            acquiredSubclassTiers.set(
              foundation.subclassId,
              new Set(["foundation"]),
            );
          }
        }
        if (selection.kind === "subclass" && selection.cardInstanceId) {
          const definition = cardFor(record, selection.cardInstanceId);
          if (definition?.family === "subclass") {
            const branch =
              acquiredSubclassTiers.get(definition.subclassId) ??
              new Set<SubclassCardDefinition["tier"]>();
            branch.add(definition.tier);
            acquiredSubclassTiers.set(definition.subclassId, branch);
          }
        }
      }
    });

    result.push(
      ...domainGrantNodes(
        record,
        grantSources.filter((source) => source.scope === scope),
        multiclassDomains,
        (requirementId) =>
          result.some(
            (candidate) =>
              candidate.id === requirementId && candidate.status === "complete",
          ),
      ),
    );

    const domainStatus = domainCardStatus(
      record,
      entry.domainCardInstanceId,
      entry.level,
      multiclassDomains,
    );
    result.push(
      node(
        `${scope}.domain-card`,
        scope,
        domainStatus.status,
        domainStatus.reason,
      ),
    );
  }
  return result;
}

export function assessPlayerCharacter(
  record: PlayerCharacterRecord,
  context: PlayerCharacterDefinitionContext = {
    equipment: equipmentDefinitions,
  },
): PlayerCharacterAssessment {
  const nodes = [
    ...initialCreationNodes(record, context),
    ...progressionNodes(record),
  ];
  const scopes = new Set(nodes.map((entry) => entry.scope));
  const byScope = Object.fromEntries(
    [...scopes].map((scope) => [
      scope,
      summarize(nodes.filter((entry) => entry.scope === scope)),
    ]),
  );
  return {
    nodes,
    byScope,
    summary: summarize(nodes),
  };
}

export function requirementStatus(
  assessment: PlayerCharacterAssessment,
  id: string,
): PlayerCharacterRequirementStatus | undefined {
  const match = (
    nodes: readonly PlayerCharacterRequirementNode[],
  ): PlayerCharacterRequirementNode | undefined => {
    for (const entry of nodes) {
      if (entry.id === id) return entry;
      const child = entry.children ? match(entry.children) : undefined;
      if (child) return child;
    }
    return undefined;
  };
  return match(assessment.nodes)?.status;
}

export function availableAdvancementSourceTiers(
  record: PlayerCharacterRecord,
  level: number,
  slot: 0 | 1,
  kind: PlayerCharacterAdvancementSelection["kind"],
): AdvancementSourceTier[] {
  return advancementSourceTiers(kind).filter((sourceTier) => {
    const { reason } = advancementOptionStatus(record, level, slot, kind, sourceTier);
    // This legacy helper describes source marks, independent of the other slot.
    return reason === null || reason === "slots";
  });
}

export function selectedFoundationDefinitions(
  record: PlayerCharacterRecord,
  assessment?: PlayerCharacterAssessment,
): SubclassCardDefinition[] {
  const ids = [
    ...(assessment &&
    requirementStatus(assessment, "creation.foundation") !== "complete"
      ? []
      : [record.creation.foundationCardInstanceId]),
    ...record.progression.levels.flatMap((entry) =>
      entry.advancements.flatMap((selection, index) =>
        selection?.kind === "multiclass" &&
        (!assessment ||
          requirementStatus(
            assessment,
            `level:${entry.level}.advancement.${index}`,
          ) === "complete")
          ? [selection.foundationCardInstanceId]
          : [],
      ),
    ),
  ];
  return ids.flatMap((id) => {
    const definition = cardFor(record, id);
    return definition?.family === "subclass" &&
      definition.tier === "foundation"
      ? [definition]
      : [];
  });
}

export function selectedDomainDefinition(
  record: PlayerCharacterRecord,
  instanceId: string | null,
): DomainCardDefinition | undefined {
  const definition = cardFor(record, instanceId);
  return definition?.family === "domain" ? definition : undefined;
}

export type AdvancementUnavailableReason =
  "limit" | "slots" | "excluded" | "multiclass-taken" | "level" | "capacity";

/** Availability and marks share the same canonical selections as command validation. */
export function advancementOptionStatus(
  record: PlayerCharacterRecord,
  level: number,
  slot: 0 | 1,
  kind: PlayerCharacterAdvancementSelection["kind"],
  sourceTier: AdvancementSourceTier,
): {
  used: number;
  limit: number;
  reason: AdvancementUnavailableReason | null;
} {
  const selections = record.progression.levels.flatMap((entry) =>
    entry.advancements.flatMap((selection, index) =>
      selection && !(entry.level === level && index === slot)
        ? [selection]
        : [],
    ),
  );
  const consumedElsewhere = selections.filter(
    (selection) =>
      selection.kind === kind && selection.sourceTier === sourceTier,
  ).length;
  const current = record.progression.levels.find(
    (entry) => entry.level === level,
  )?.advancements[slot];
  const used =
    consumedElsewhere +
    (current?.kind === kind && current.sourceTier === sourceTier ? 1 : 0);
  const limit = advancementMarks(kind, sourceTier);
  const other = record.progression.levels.find((entry) => entry.level === level)
    ?.advancements[1 - slot];
  let reason: AdvancementUnavailableReason | null = null;
  if (sourceTier > characterTier(level) || (kind === "multiclass" && level < 5))
    reason = "level";
  else if (
    kind === "multiclass" &&
    selections.some((selection) => selection.kind === "multiclass")
  )
    reason = "multiclass-taken";
  else if (
    characterCreationCatalog.mutualExclusions.some(
      ([a, b]) =>
        (kind === a || kind === b) &&
        selections.some(
          (selection) =>
            selection.sourceTier === sourceTier &&
            selection.kind === (kind === a ? b : a),
        ),
    )
  )
    reason = "excluded";
  else if (consumedElsewhere >= limit) reason = "limit";
  else if (
    (kind === "hitPoints" || kind === "stress") &&
    (baseCapacity(record, kind) ?? 0) +
      selections.filter((selection) => selection.kind === kind).length >=
      PLAYER_CAPACITY_MAXIMUM
  )
    reason = "capacity";
  else if (
    (other ? advancementSlotCost(other) : 0) +
      characterCreationCatalog.advancements[kind].slotCost >
    characterCreationCatalog.advancementSlotsPerLevel
  )
    reason = "slots";
  return { used, limit, reason };
}

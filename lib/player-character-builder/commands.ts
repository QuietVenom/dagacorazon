import { getCardDefinition } from "@/lib/card-catalog";
import {
  createCharacterCardInstance,
  createMixedAncestryCardInstance,
  isMixedAncestryInstance,
  reconcileCharacterCardInstanceState,
} from "@/lib/card-runtime";
import type { MixedAncestryFeatureSource } from "@/lib/card-runtime/contracts";
import {
  characterCreationCatalog,
  getClassCreationDefinition,
} from "@/lib/character-creation-catalog";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import { createId } from "@/lib/id";
import { claimHomebrewCard } from "@/lib/player-character-card-references";
import {
  DESCRIPTION_DETAIL_MAX_LENGTH,
  NARRATIVE_ANSWER_MAX_LENGTH,
  NARRATIVE_CUSTOM_QUESTION_MAX_LENGTH,
  PLAYER_CHARACTER_MIN_LEVEL,
  createEmptyDormantProgression,
  createEmptyTraitSelections,
  normalizeProgressionLedger,
  type PlayerCharacterDescriptionDetailKey,
  type PlayerCharacterIdentity,
  type PlayerCharacterNarrativeKind,
  type PlayerCharacterPromptResponse,
  type PlayerCharacterRecord,
  type PlayerCharacterStartingEquipmentSelection,
  type PlayerCharacterTraitSelections,
  type PlayerEquipmentReference,
} from "@/lib/player-character-record-types";
import { validatePlayerCharacterRecord } from "@/lib/player-character-record-validation";
import { reconcileDomainGrants } from "@/lib/player-character-domain-grants";
import type { PlayerEquipmentSlot, PlayerTraitKey } from "@/lib/player-character";

const context = { equipment: equipmentDefinitions };
const finish = (record: PlayerCharacterRecord) =>
  validatePlayerCharacterRecord(reconcileDomainGrants(record), context);

function progressionReferencesCard(
  record: PlayerCharacterRecord,
  instanceId: string | null,
): boolean {
  if (!instanceId) return false;
  return record.progression.levels.some(
    (entry) =>
      entry.domainCardInstanceId === instanceId ||
      entry.advancements.some(
        (advancement) =>
          (advancement?.kind === "domainCard" &&
            advancement.cardInstanceId === instanceId) ||
          (advancement?.kind === "subclass" &&
            advancement.cardInstanceId === instanceId) ||
          (advancement?.kind === "multiclass" &&
            (advancement.classCardInstanceId === instanceId ||
              advancement.foundationCardInstanceId === instanceId)),
      ),
  );
}

function progressionReferencesExperience(
  record: PlayerCharacterRecord,
  experienceId: string | null,
): boolean {
  if (!experienceId) return false;
  return record.progression.levels.some(
    (entry) =>
      entry.tierExperienceId === experienceId ||
      entry.advancements.some(
        (advancement) =>
          advancement?.kind === "experiences" &&
          advancement.experienceIds.includes(experienceId),
      ),
  );
}

function cardsWithoutOwnedSlotInstance(
  record: PlayerCharacterRecord,
  instanceId: string | null,
) {
  return progressionReferencesCard(record, instanceId)
    ? record.cards
    : record.cards.filter((card) => card.id !== instanceId);
}

export function updateCharacterIdentity(
  record: PlayerCharacterRecord,
  patch: Partial<PlayerCharacterIdentity>,
): PlayerCharacterRecord {
  return finish({
    ...record,
    identity: { ...record.identity, ...patch },
  });
}

/** Writes one guided Description prompt without touching the others or the prose. */
export function setDescriptionDetail(
  record: PlayerCharacterRecord,
  key: PlayerCharacterDescriptionDetailKey,
  text: string,
): PlayerCharacterRecord {
  const value = text.trim();
  if (value.length > DESCRIPTION_DETAIL_MAX_LENGTH) {
    throw new Error("description-detail-too-long");
  }
  return finish({
    ...record,
    identity: {
      ...record.identity,
      descriptionDetails: { ...record.identity.descriptionDetails, [key]: value },
    },
  });
}

export function updateCharacterNarrative(
  record: PlayerCharacterRecord,
  patch: { background?: string; connections?: string[] },
): PlayerCharacterRecord {
  return finish({
    ...record,
    creation: {
      ...record.creation,
      background: patch.background ?? record.creation.background,
      connections: patch.connections ?? record.creation.connections,
    },
  });
}

export interface NarrativePromptKey {
  kind: PlayerCharacterNarrativeKind;
  sourceClassDefinitionId: string;
  promptIndex: number;
}

const samePrompt = (
  response: PlayerCharacterPromptResponse,
  key: NarrativePromptKey,
) =>
  response.kind === key.kind &&
  response.sourceClassDefinitionId === key.sourceClassDefinitionId &&
  response.promptIndex === key.promptIndex;

export function findNarrativePromptResponse(
  record: PlayerCharacterRecord,
  key: NarrativePromptKey,
): PlayerCharacterPromptResponse | undefined {
  return record.creation.promptResponses.find((response) =>
    samePrompt(response, key),
  );
}

/**
 * Atomically writes one optional prompt response. Only the addressed response
 * changes; an entry left with neither an answer nor a custom question is
 * removed. Text is stored exactly as written and never interpreted.
 */
export function setNarrativePromptResponse(
  record: PlayerCharacterRecord,
  key: NarrativePromptKey,
  patch: { answer?: string; customQuestion?: string | null },
): PlayerCharacterRecord {
  const current = findNarrativePromptResponse(record, key);
  const answer = patch.answer ?? current?.answer ?? "";
  const requestedQuestion =
    patch.customQuestion === undefined
      ? (current?.customQuestion ?? null)
      : patch.customQuestion;
  const customQuestion = requestedQuestion?.trim() ? requestedQuestion : null;
  if (answer.length > NARRATIVE_ANSWER_MAX_LENGTH) {
    throw new Error("narrative-answer-too-long");
  }
  if (
    customQuestion !== null &&
    customQuestion.length > NARRATIVE_CUSTOM_QUESTION_MAX_LENGTH
  ) {
    throw new Error("narrative-question-too-long");
  }
  const others = record.creation.promptResponses.filter(
    (response) => !samePrompt(response, key),
  );
  const empty = customQuestion === null && answer.trim().length === 0;
  const next: PlayerCharacterPromptResponse = {
    ...key,
    customQuestion,
    answer: answer.trim().length === 0 ? "" : answer,
  };
  return finish({
    ...record,
    creation: {
      ...record.creation,
      promptResponses: empty
        ? others
        : current
          ? record.creation.promptResponses.map((response) =>
              samePrompt(response, key) ? next : response,
            )
          : [...others, next],
    },
  });
}

export function clearNarrativePromptResponse(
  record: PlayerCharacterRecord,
  key: NarrativePromptKey,
): PlayerCharacterRecord {
  return setNarrativePromptResponse(record, key, {
    answer: "",
    customQuestion: null,
  });
}

export function setInitialTrait(
  record: PlayerCharacterRecord,
  trait: PlayerTraitKey,
  value: number | null,
): PlayerCharacterRecord {
  if (value !== null && ![-1, 0, 1, 2].includes(value)) {
    throw new Error("invalid-initial-trait");
  }
  return finish({
    ...record,
    creation: {
      ...record.creation,
      traits: { ...record.creation.traits, [trait]: value },
    },
  });
}

export function setInitialTraits(
  record: PlayerCharacterRecord,
  traits: PlayerCharacterTraitSelections,
): PlayerCharacterRecord {
  return finish({
    ...record,
    creation: { ...record.creation, traits: { ...traits } },
  });
}

type AlwaysSlot =
  | "classCardInstanceId"
  | "foundationCardInstanceId"
  | "communityCardInstanceId"
  | "transformationCardInstanceId";

function replaceAlwaysCard(
  record: PlayerCharacterRecord,
  slot: AlwaysSlot,
  definitionId: string,
): PlayerCharacterRecord {
  const definition = getCardDefinition(definitionId);
  const expectedFamily =
    slot === "classCardInstanceId"
      ? "class"
      : slot === "foundationCardInstanceId"
        ? "subclass"
        : slot === "communityCardInstanceId"
          ? "community"
          : "transformation";
  if (
    !definition ||
    definition.family !== expectedFamily ||
    (definition.family === "subclass" && definition.tier !== "foundation")
  ) {
    throw new Error(`invalid-${expectedFamily}-selection`);
  }
  const currentId = record.creation[slot];
  const current = record.cards.find((card) => card.id === currentId);
  if (current?.definitionId === definitionId) return finish(record);
  const next = createCharacterCardInstance({
    id: createId(),
    definitionId,
    location: { kind: "always" },
  });
  const remaining = cardsWithoutOwnedSlotInstance(record, currentId).map((card) => {
    if (slot !== "transformationCardInstanceId" || card.id !== record.creation.ancestry?.cardInstanceId || card.shapeshifterFeature === undefined) return card;
    const ungated = { ...card };
    delete ungated.shapeshifterFeature;
    return reconcileCharacterCardInstanceState(ungated);
  });
  return finish({
    ...record,
    creation: { ...record.creation, [slot]: next.id },
    cards: [...remaining, next],
  });
}

/** Which Class-bound groups currently hold player data. */
export interface PrimaryClassChangePreview {
  classDefinitionId: string;
  requiresReset: boolean;
  affected: {
    level: boolean;
    subclass: boolean;
    traits: boolean;
    equipment: boolean;
    domainCards: boolean;
    narrative: boolean;
  };
}

export function previewPrimaryClassChange(
  record: PlayerCharacterRecord,
  definitionId: string,
): PrimaryClassChangePreview {
  const currentClass = record.cards.find(
    (card) => card.id === record.creation.classCardInstanceId,
  );
  const starting = record.creation.equipment;
  const affected = {
    level: record.level > 1 || record.dormantProgression.levels.length > 0,
    subclass: record.creation.foundationCardInstanceId !== null,
    traits: Object.values(record.creation.traits).some(
      (value) => value !== null,
    ),
    equipment:
      starting.primaryWeaponId !== null ||
      starting.secondaryWeaponId !== null ||
      starting.armorId !== null ||
      starting.classItemOptionId !== null ||
      record.creation.spellCarrier !== "",
    domainCards: record.cards.some((card) => card.location.kind === "domain"),
    // Background and Connections are written against the Class's questions.
    narrative:
      record.creation.promptResponses.length > 0 ||
      record.creation.background !== "" ||
      record.creation.connections.length > 0,
  };
  return {
    classDefinitionId: definitionId,
    affected,
    requiresReset:
      currentClass !== undefined &&
      currentClass.definitionId !== definitionId &&
      Object.values(affected).some(Boolean),
  };
}

/**
 * Selects a primary Class when nothing Class-bound would be lost. A change
 * that would discard choices must go through `confirmPrimaryClassChange`.
 */
export function selectPrimaryClass(
  record: PlayerCharacterRecord,
  definitionId: string,
): PlayerCharacterRecord {
  const currentClass = record.cards.find(
    (card) => card.id === record.creation.classCardInstanceId,
  );
  if (currentClass?.definitionId === definitionId) {
    return finish(record);
  }
  if (previewPrimaryClassChange(record, definitionId).requiresReset) {
    throw new Error("class-change-requires-confirmation");
  }
  return replaceAlwaysCard(record, "classCardInstanceId", definitionId);
}

/**
 * Atomically replaces the primary Class and resets every Class-bound choice:
 * Level returns to 1 and the ledger, hidden Levels, Subclass, Traits, starting
 * weapons/armor/Class Item, Domain Cards, non-initial Experiences, and the
 * Background and Connections writing are cleared. Identity and description,
 * heritage, the two initial Experiences, potion, supplies, gold, and other
 * inventory are kept.
 */
export function confirmPrimaryClassChange(
  record: PlayerCharacterRecord,
  definitionId: string,
): PlayerCharacterRecord {
  if (getCardDefinition(definitionId)?.family !== "class") {
    throw new Error("invalid-class-selection");
  }
  const keptCardIds = new Set(
    [
      record.creation.ancestry?.cardInstanceId ?? null,
      record.creation.communityCardInstanceId,
      record.creation.transformationCardInstanceId,
    ].filter((id): id is string => id !== null),
  );
  const starting = record.creation.equipment;
  const startingEquipmentIds = new Set(
    [starting.primaryWeaponId, starting.secondaryWeaponId, starting.armorId],
  );
  const initialExperienceIds = new Set(record.creation.experienceIds);
  const companion = record.companion
    ? {
        ...record.companion,
        experiences: record.companion.experiences.slice(0, 2),
        training: [],
        markedStress: Math.min(record.companion.markedStress, 3),
        available:
          record.companion.available &&
          Math.min(record.companion.markedStress, 3) < 3,
      }
    : null;
  return replaceAlwaysCard(
    {
      ...record,
      level: PLAYER_CHARACTER_MIN_LEVEL,
      progression: normalizeProgressionLedger(PLAYER_CHARACTER_MIN_LEVEL),
      dormantProgression: createEmptyDormantProgression(),
      domainGrants: [],
      creation: {
        ...record.creation,
        classCardInstanceId: null,
        foundationCardInstanceId: null,
        traits: createEmptyTraitSelections(),
        equipment: {
          ...starting,
          primaryWeaponId: null,
          secondaryWeaponId: null,
          armorId: null,
          classItemOptionId: null,
        },
        spellCarrier: "",
        domainCardInstanceIds: [null, null],
        background: "",
        connections: [],
        promptResponses: [],
      },
      cards: record.cards.filter((card) => keptCardIds.has(card.id)),
      equipment: record.equipment.filter(
        (item) => !startingEquipmentIds.has(item.id),
      ),
      experiences: record.experiences.filter((experience) =>
        initialExperienceIds.has(experience.id),
      ),
      marked: { hp: 0, stress: 0, armorSlots: 0, hope: 2 },
      companion,
    },
    "classCardInstanceId",
    definitionId,
  );
}

export function selectFoundation(
  record: PlayerCharacterRecord,
  definitionId: string,
): PlayerCharacterRecord {
  const definition = getCardDefinition(definitionId);
  const selectedClass = record.cards.find(
    (card) => card.id === record.creation.classCardInstanceId,
  );
  if (
    definition?.family !== "subclass" ||
    definition.tier !== "foundation" ||
    definition.classId !== selectedClass?.definitionId
  ) {
    throw new Error("invalid-foundation-selection");
  }
  return replaceAlwaysCard(record, "foundationCardInstanceId", definitionId);
}

export function selectSingleAncestry(
  record: PlayerCharacterRecord,
  definitionId: string,
): PlayerCharacterRecord {
  const definition = getCardDefinition(definitionId);
  if (definition?.family !== "ancestry") {
    throw new Error("invalid-ancestry-selection");
  }
  const currentId = record.creation.ancestry?.cardInstanceId ?? null;
  const current = record.cards.find((card) => card.id === currentId);
  if (
    current &&
    !isMixedAncestryInstance(current) &&
    current.definitionId === definitionId
  ) {
    return finish(record);
  }
  const created = createCharacterCardInstance({
    id: current?.id ?? createId(),
    definitionId,
    location: { kind: "always" },
  });
  const shapeshifter = record.cards.some((card) => card.id === record.creation.transformationCardInstanceId && card.definitionId === "transformation.shapeshifter");
  const next = reconcileCharacterCardInstanceState(shapeshifter ? { ...created, shapeshifterFeature: null } : created, current);
  return finish({
    ...record,
    creation: {
      ...record.creation,
      ancestry: { kind: "single", cardInstanceId: next.id },
    },
    cards: [
      ...cardsWithoutOwnedSlotInstance(record, currentId).filter(
        (card) => card.id !== next.id,
      ),
      next,
    ],
  });
}

export function selectMixedAncestry(
  record: PlayerCharacterRecord,
  input: {
    topDefinitionId: string;
    bottomDefinitionId: string;
    name?: string;
  },
): PlayerCharacterRecord {
  const currentId = record.creation.ancestry?.cardInstanceId ?? null;
  const current = record.cards.find((card) => card.id === currentId);
  const normalizedName = (input.name ?? "").trim().slice(0, 80);
  if (
    current &&
    isMixedAncestryInstance(current) &&
    current.composition.top.definitionId === input.topDefinitionId &&
    current.composition.bottom.definitionId === input.bottomDefinitionId &&
    current.composition.name === normalizedName
  ) {
    return finish(record);
  }
  const created = createMixedAncestryCardInstance({
    id: current?.id ?? createId(),
    name: normalizedName,
    topDefinitionId: input.topDefinitionId,
    bottomDefinitionId: input.bottomDefinitionId,
  });
  const shapeshifter = record.cards.some((card) => card.id === record.creation.transformationCardInstanceId && card.definitionId === "transformation.shapeshifter");
  const next = reconcileCharacterCardInstanceState(shapeshifter ? { ...created, shapeshifterFeature: null } : created, current);
  return finish({
    ...record,
    creation: {
      ...record.creation,
      ancestry: { kind: "mixed", cardInstanceId: next.id },
    },
    cards: [
      ...cardsWithoutOwnedSlotInstance(record, currentId).filter(
        (card) => card.id !== next.id,
      ),
      next,
    ],
  });
}

export function selectCommunity(
  record: PlayerCharacterRecord,
  definitionId: string,
): PlayerCharacterRecord {
  return replaceAlwaysCard(record, "communityCardInstanceId", definitionId);
}

export function selectTransformation(
  record: PlayerCharacterRecord,
  definitionId: string,
): PlayerCharacterRecord {
  const next = replaceAlwaysCard(record, "transformationCardInstanceId", definitionId);
  const ancestryId = next.creation.ancestry?.cardInstanceId;
  return finish({ ...next, cards: next.cards.map((card) => {
    if (card.id !== ancestryId) return card;
    if (definitionId === "transformation.shapeshifter") {
      return reconcileCharacterCardInstanceState({ ...card, shapeshifterFeature: null });
    }
    const ungated = { ...card };
    delete ungated.shapeshifterFeature;
    return reconcileCharacterCardInstanceState(ungated);
  }) });
}

export function selectShapeshifterFeature(
  record: PlayerCharacterRecord,
  source: MixedAncestryFeatureSource,
): PlayerCharacterRecord {
  const transformation = record.cards.find((card) => card.id === record.creation.transformationCardInstanceId);
  const ancestry = record.cards.find((card) => card.id === record.creation.ancestry?.cardInstanceId);
  if (transformation?.definitionId !== "transformation.shapeshifter" || !ancestry) {
    throw new Error("shapeshifter-not-selected");
  }
  const sourceDefinition = getCardDefinition(source.definitionId);
  if (sourceDefinition?.family !== "ancestry" ||
    !sourceDefinition.features.some((feature) => feature.id === source.featureId)) {
    throw new Error("invalid-shapeshifter-feature");
  }
  const next = reconcileCharacterCardInstanceState({ ...ancestry, shapeshifterFeature: source }, ancestry);
  return finish({ ...record, cards: record.cards.map((card) => card.id === ancestry.id ? next : card) });
}

/** Ends the assumed Shapeshifter form; the recorded Ancestry applies again. */
export function returnToOriginalForm(
  record: PlayerCharacterRecord,
): PlayerCharacterRecord {
  const transformation = record.cards.find((card) => card.id === record.creation.transformationCardInstanceId);
  const ancestry = record.cards.find((card) => card.id === record.creation.ancestry?.cardInstanceId);
  if (transformation?.definitionId !== "transformation.shapeshifter" || !ancestry) {
    throw new Error("shapeshifter-not-selected");
  }
  if (!ancestry.shapeshifterFeature) return finish(record);
  const next = reconcileCharacterCardInstanceState({ ...ancestry, shapeshifterFeature: null }, ancestry);
  return finish({ ...record, cards: record.cards.map((card) => card.id === ancestry.id ? next : card) });
}

export function clearTransformation(
  record: PlayerCharacterRecord,
): PlayerCharacterRecord {
  const currentId = record.creation.transformationCardInstanceId;
  if (!currentId) return finish(record);
  return finish({
    ...record,
    creation: { ...record.creation, transformationCardInstanceId: null },
    cards: cardsWithoutOwnedSlotInstance(record, currentId).map((card) => {
      if (card.id !== record.creation.ancestry?.cardInstanceId || card.shapeshifterFeature === undefined) return card;
      const ungated = { ...card };
      delete ungated.shapeshifterFeature;
      return reconcileCharacterCardInstanceState(ungated);
    }),
  });
}

type EquipmentSlotKey = keyof Pick<
  PlayerCharacterStartingEquipmentSelection,
  "primaryWeaponId" | "secondaryWeaponId" | "armorId"
>;

const equippedSlotFor = (slot: EquipmentSlotKey): PlayerEquipmentSlot =>
  slot === "primaryWeaponId"
    ? "primary"
    : slot === "secondaryWeaponId"
      ? "secondary"
      : "armor";

export function selectStartingEquipment(
  record: PlayerCharacterRecord,
  slot: EquipmentSlotKey,
  definitionId: string | null,
): PlayerCharacterRecord {
  const currentId = record.creation.equipment[slot];
  const current = record.equipment.find((item) => item.id === currentId);
  if (definitionId && current?.definitionId === definitionId) {
    return finish(record);
  }
  if (definitionId && !equipmentDefinitions[definitionId]) {
    throw new Error("unknown-equipment-definition");
  }
  const definition = definitionId
    ? equipmentDefinitions[definitionId]
    : undefined;
  const validCategory =
    slot === "primaryWeaponId"
      ? definition &&
        definition.tier === 1 &&
        ["Physical Weapon", "Magic Weapon", "Wheelchair"].includes(
          definition.category,
        )
      : slot === "secondaryWeaponId"
        ? definition?.tier === 1 &&
          definition.category === "Secondary Weapon"
        : definition?.tier === 1 && definition.category === "Armor";
  if (definition && !validCategory) {
    throw new Error("invalid-starting-equipment");
  }
  const selectedPrimary = record.equipment.find(
    (item) => item.id === record.creation.equipment.primaryWeaponId,
  );
  const primaryUsesBothHands = selectedPrimary
    ? equipmentDefinitions[selectedPrimary.definitionId]?.burden === "Two-Handed"
    : false;
  const nextReference: PlayerEquipmentReference | null = definitionId
    ? {
        id: createId(),
        definitionId,
        equippedSlot: slot === "secondaryWeaponId" && primaryUsesBothHands
          ? null
          : equippedSlotFor(slot),
      }
    : null;
  const secondaryId = record.creation.equipment.secondaryWeaponId;
  const hasTwoHandedPrimary = slot === "primaryWeaponId" && definition?.burden === "Two-Handed";
  return finish({
    ...record,
    creation: {
      ...record.creation,
      equipment: {
        ...record.creation.equipment,
        [slot]: nextReference?.id ?? null,
      },
    },
    equipment: [
      ...record.equipment.filter((item) => item.id !== currentId).map((item) =>
        hasTwoHandedPrimary && item.id === secondaryId
          ? { ...item, equippedSlot: null }
          : item,
      ),
      ...(nextReference ? [nextReference] : []),
    ],
  });
}

export function selectStartingPotion(
  record: PlayerCharacterRecord,
  definitionId: string | null,
): PlayerCharacterRecord {
  if (
    definitionId &&
    !characterCreationCatalog.startingPotionDefinitionIds.includes(definitionId)
  ) {
    throw new Error("invalid-starting-potion");
  }
  return finish({
    ...record,
    creation: {
      ...record.creation,
      equipment: {
        ...record.creation.equipment,
        potionDefinitionId: definitionId,
      },
    },
  });
}

/** Drops a starting supply the character no longer carries. */
export function removeStartingSupply(record: PlayerCharacterRecord, supplyId: string): PlayerCharacterRecord {
  if (!characterCreationCatalog.startingSupplyIds.includes(supplyId)) throw new Error("unknown-starting-supply");
  return finish({ ...record, startingSupplyIds: record.startingSupplyIds.filter((id) => id !== supplyId) });
}

export function setGoldBalance(record: PlayerCharacterRecord, unit: "handfuls" | "bags" | "chests", value: number): PlayerCharacterRecord {
  const limit = unit === "chests" ? 1 : 9;
  if (!Number.isSafeInteger(value) || value < 0 || value > limit) throw new Error("invalid-gold-balance");
  return finish({ ...record, gold: { ...record.gold, [unit]: value } });
}

export function setSpellCarrier(record: PlayerCharacterRecord, description: string): PlayerCharacterRecord {
  if (description.length > 120) throw new Error("spell-carrier-too-long");
  return finish({ ...record, creation: { ...record.creation, spellCarrier: description } });
}

export function selectClassItem(
  record: PlayerCharacterRecord,
  optionId: string | null,
): PlayerCharacterRecord {
  const classInstance = record.cards.find(
    (card) => card.id === record.creation.classCardInstanceId,
  );
  if (
    optionId &&
    !getClassCreationDefinition(classInstance?.definitionId ?? "")
      ?.classItemOptionIds.includes(optionId)
  ) {
    throw new Error("invalid-class-item");
  }
  return finish({
    ...record,
    creation: {
      ...record.creation,
      equipment: {
        ...record.creation.equipment,
        classItemOptionId: optionId,
      },
    },
  });
}

export function applyClassTraitPreset(
  record: PlayerCharacterRecord,
  classDefinitionId: string,
): PlayerCharacterRecord {
  const preset = getClassCreationDefinition(classDefinitionId);
  if (!preset) throw new Error("missing-class-preset");
  return setInitialTraits(record, preset.traits);
}

export function applyClassEquipmentPreset(
  record: PlayerCharacterRecord,
  classDefinitionId: string,
): PlayerCharacterRecord {
  const preset = getClassCreationDefinition(classDefinitionId);
  if (!preset) throw new Error("missing-class-preset");
  let next = selectStartingEquipment(
    record,
    "primaryWeaponId",
    preset.equipment.primaryWeaponDefinitionId,
  );
  next = selectStartingEquipment(
    next,
    "secondaryWeaponId",
    preset.equipment.secondaryWeaponDefinitionId,
  );
  return selectStartingEquipment(
    next,
    "armorId",
    preset.equipment.armorDefinitionId,
  );
}

export function setInitialExperience(
  record: PlayerCharacterRecord,
  slot: 0 | 1,
  name: string,
): PlayerCharacterRecord {
  const currentId = record.creation.experienceIds[slot];
  const trimmed = name.trim();
  const experienceIds = [...record.creation.experienceIds] as [
    string | null,
    string | null,
  ];
  if (!trimmed) {
    experienceIds[slot] = null;
    return finish({
      ...record,
      creation: { ...record.creation, experienceIds },
      experiences: progressionReferencesExperience(record, currentId)
        ? record.experiences
        : record.experiences.filter(
            (experience) => experience.id !== currentId,
          ),
    });
  }
  const existing = record.experiences.find(
    (experience) => experience.id === currentId,
  );
  const id = existing?.id ?? createId();
  experienceIds[slot] = id;
  return finish({
    ...record,
    creation: { ...record.creation, experienceIds },
    experiences: existing
      ? record.experiences.map((experience) =>
          experience.id === existing.id
            ? { id, name: trimmed, modifier: 2 }
            : experience,
        )
      : [...record.experiences, { id, name: trimmed, modifier: 2 }],
  });
}

export function selectInitialDomainCard(
  record: PlayerCharacterRecord,
  slot: 0 | 1,
  definitionId: string,
): PlayerCharacterRecord {
  const definition = getCardDefinition(definitionId);
  const classInstance = record.cards.find(
    (card) => card.id === record.creation.classCardInstanceId,
  );
  const classDefinition = classInstance
    ? getCardDefinition(classInstance.definitionId)
    : undefined;
  if (
    definition?.family !== "domain" ||
    definition.level !== 1 ||
    classDefinition?.family !== "class" ||
    !classDefinition.domains.includes(definition.domain)
  ) {
    throw new Error("invalid-initial-domain-card");
  }
  const otherSlot = slot === 0 ? 1 : 0;
  const other = record.cards.find(
    (card) => card.id === record.creation.domainCardInstanceIds[otherSlot],
  );
  if (other?.definitionId === definitionId) {
    throw new Error("duplicate-initial-domain-card");
  }

  const currentId = record.creation.domainCardInstanceIds[slot];
  const current = record.cards.find((card) => card.id === currentId);
  if (current?.definitionId === definitionId) return finish(record);
  // A card held as homebrew becomes this slot's card, keeping place and marks.
  const claimed = claimHomebrewCard(record, definitionId);
  if (claimed) {
    const claimedIds = [...record.creation.domainCardInstanceIds] as [
      string | null,
      string | null,
    ];
    claimedIds[slot] = claimed.instanceId;
    return finish({
      ...claimed.record,
      creation: { ...record.creation, domainCardInstanceIds: claimedIds },
      cards: cardsWithoutOwnedSlotInstance(claimed.record, currentId),
    });
  }
  const requestedZone =
    current?.location.kind === "domain" ? current.location.zone : "loadout";
  const zone =
    definition.loadoutPolicy.vaultPermanent === true
      ? "vault"
      : requestedZone === "vault" && !definition.loadoutPolicy.vaultable
        ? "loadout"
        : requestedZone;
  const next = createCharacterCardInstance({
    id: createId(),
    definitionId,
    location: { kind: "domain", zone },
  });
  const ids = [...record.creation.domainCardInstanceIds] as [
    string | null,
    string | null,
  ];
  ids[slot] = next.id;
  return finish({
    ...record,
    creation: { ...record.creation, domainCardInstanceIds: ids },
    cards: [...cardsWithoutOwnedSlotInstance(record, currentId), next],
  });
}

export function clearInitialDomainCard(
  record: PlayerCharacterRecord,
  slot: 0 | 1,
): PlayerCharacterRecord {
  const currentId = record.creation.domainCardInstanceIds[slot];
  const ids = [...record.creation.domainCardInstanceIds] as [
    string | null,
    string | null,
  ];
  ids[slot] = null;
  return finish({
    ...record,
    creation: { ...record.creation, domainCardInstanceIds: ids },
    cards: cardsWithoutOwnedSlotInstance(record, currentId),
  });
}

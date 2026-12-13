import { getCardDefinition } from "@/lib/card-catalog";
import { domainCardGrantCount } from "@/lib/player-character-domain-grants";
import {
  assertValidCharacterCardCollection,
  cardStateKey,
  isMixedAncestryInstance,
  resolveStatefulCardFeatures,
  type CharacterCardInstance,
  type CharacterCardStateValue,
  type EffectiveCardFeature,
} from "@/lib/card-runtime";
import type { CardStateDefinition } from "@/lib/card-types";
import {
  isValidBeastformFavorites,
  resolveBeastformSelection,
} from "@/lib/beastform-catalog";
import { PLAYER_DOMAIN_KEYS } from "@/lib/player-character";
import {
  DESCRIPTION_DETAIL_KEYS,
  DESCRIPTION_DETAIL_MAX_LENGTH,
  NARRATIVE_ANSWER_MAX_LENGTH,
  NARRATIVE_CUSTOM_QUESTION_MAX_LENGTH,
  NARRATIVE_PROMPT_COUNT,
  PLAYER_CHARACTER_MAX_LEVEL,
  PLAYER_CHARACTER_MIN_LEVEL,
  PLAYER_CHARACTER_RECORD_VERSION,
  type PlayerCharacterAdvancementSelection,
  type PlayerCharacterDefinitionContext,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record-types";
import { upgradePlayerCharacterRecord } from "@/lib/player-character-record-upgrade";
import { isPlayerConditionList } from "@/lib/player-conditions";
import { isScarCount } from "@/lib/player-scars";
import { isCustomObjectList } from "@/lib/player-custom-objects";
import { isPlayerStatKey } from "@/lib/player-stat";
import { assertValidRangerCompanion } from "@/lib/ranger-companion";
import { companionLevel } from "@/lib/player-character-builder/companion";
import { isUuid, isUuidV7 } from "@/lib/id";
import { ruleCardReferences } from "@/lib/player-character-card-references";
import { characterCreationCatalog } from "@/lib/character-creation-catalog";

export type PlayerCharacterRecordErrorCode =
  | "invalid-character-json"
  | "invalid-character-record"
  | "unsupported-character-version"
  | "unknown-character-definition"
  | "invalid-character-card-state";

export class PlayerCharacterRecordError extends Error {
  constructor(
    public readonly code: PlayerCharacterRecordErrorCode,
    public readonly path?: string,
  ) {
    super(path ? `${code}:${path}` : code);
    this.name = "PlayerCharacterRecordError";
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isStringOrNull = (value: unknown): value is string | null =>
  value === null || typeof value === "string";

const isSafeNonNegativeInteger = (value: unknown): value is number =>
  Number.isSafeInteger(value) && Number(value) >= 0;

const hasOnlyKeys = (
  value: Record<string, unknown>,
  keys: readonly string[],
): boolean => {
  const allowed = new Set(keys);
  return (
    Object.keys(value).length === keys.length &&
    Object.keys(value).every((key) => allowed.has(key))
  );
};

const hasAllowedKeys = (
  value: Record<string, unknown>,
  allowedKeys: readonly string[],
  requiredKeys: readonly string[],
): boolean => {
  const allowed = new Set(allowedKeys);
  return (
    requiredKeys.every((key) => Object.hasOwn(value, key)) &&
    Object.keys(value).every((key) => allowed.has(key))
  );
};

const fail = (
  code: PlayerCharacterRecordErrorCode = "invalid-character-record",
  path?: string,
): never => {
  throw new PlayerCharacterRecordError(code, path);
};

export function stateValueMatches(
  definition: CardStateDefinition,
  value: CharacterCardStateValue | undefined,
): boolean {
  if (!value) return false;
  switch (definition.kind) {
    case "counter":
    case "tokens":
      return (
        value.kind === definition.kind &&
        Number.isSafeInteger(value.value) &&
        value.value >= 0
      );
    case "storedResults":
      return (
        value.kind === "storedResults" &&
        value.values.every(Number.isFinite)
      );
    case "dicePool":
      return (
        value.kind === "dicePool" &&
        Number.isFinite(value.remaining) &&
        value.remaining >= 0
      );
    case "stepDie":
      return value.kind === "stepDie" && Number.isFinite(value.face);
    case "toggle":
      return value.kind === "toggle" && typeof value.value === "boolean";
    case "mode":
      return value.kind === "mode" && definition.options.includes(value.value);
    case "selectedValue":
      return (
        value.kind === "selectedValue" &&
        Number.isFinite(value.value) &&
        value.value >= definition.minimum &&
        value.value <= definition.maximum
      );
    case "beastform":
      if (value.kind !== "beastform") return false;
      if (
        value.favorites !== undefined &&
        !isValidBeastformFavorites(value.favorites)
      ) {
        return false;
      }
      if (value.selection === null) return true;
      try {
        resolveBeastformSelection(value.selection, 4);
        return true;
      } catch {
        return false;
      }
    case "usage":
      return (
        value.kind === "usage" &&
        Number.isSafeInteger(value.used) &&
        value.used >= 0
      );
    case "textNote":
      return (
        value.kind === "textNote" &&
        typeof value.value === "string" &&
        value.value.length <= definition.maximumLength
      );
    case "multiSelect":
      return (
        value.kind === "multiSelect" &&
        (value.values.length === 0 ||
          value.values.length === definition.exact) &&
        new Set(value.values).size === value.values.length &&
        value.values.every((option) => definition.options.includes(option))
      );
    case "experienceBonus":
      // Whether each ID is still one of the character's Experiences is not a
      // structural fact: an Experience can be removed later, and the bonus
      // then applies to the ones that remain.
      return (
        value.kind === "experienceBonus" &&
        Array.isArray(value.experienceIds) &&
        value.experienceIds.every((id) => typeof id === "string") &&
        new Set(value.experienceIds).size === value.experienceIds.length &&
        (value.experienceIds.length === 0 ||
          definition.tiers.some(
            (tier) => tier.count === value.experienceIds.length,
          ))
      );
  }
}

function assertCardInstanceShape(
  value: unknown,
  path: string,
): asserts value is CharacterCardInstance {
  if (!isRecord(value)) {
    fail("invalid-character-record", path);
  }
  const candidate = value as Record<string, unknown>;
  if (
    !hasAllowedKeys(
      candidate,
      ["id", "definitionId", "composition", "shapeshifterFeature", "location", "states"],
      ["id", "definitionId", "location", "states"],
    ) ||
    typeof candidate.id !== "string" ||
    !candidate.id ||
    typeof candidate.definitionId !== "string" ||
    !candidate.definitionId ||
    !isRecord(candidate.location) ||
    !isRecord(candidate.states)
  ) {
    fail("invalid-character-record", path);
  }
  if (candidate.composition !== undefined) {
    const compositionValue = candidate.composition;
    if (
      !isRecord(compositionValue) ||
      !hasOnlyKeys(compositionValue, ["kind", "name", "top", "bottom"]) ||
      compositionValue.kind !== "mixedAncestry" ||
      typeof compositionValue.name !== "string" ||
      compositionValue.name.length > 80 ||
      !isRecord(compositionValue.top) ||
      !isRecord(compositionValue.bottom)
    ) {
      fail("invalid-character-record", `${path}.composition`);
    }
    const composition = compositionValue as Record<string, unknown>;
    for (const position of ["top", "bottom"] as const) {
      const source = composition[position] as Record<string, unknown>;
      if (
        !hasOnlyKeys(source, ["definitionId", "featureId"]) ||
        typeof source.definitionId !== "string" ||
        !source.definitionId ||
        typeof source.featureId !== "string" ||
        !source.featureId
      ) {
        fail(
          "invalid-character-record",
          `${path}.composition.${position}`,
        );
      }
    }
    if (
      (composition["top"] as Record<string, unknown>).definitionId ===
      (composition["bottom"] as Record<string, unknown>).definitionId
    ) {
      fail("invalid-character-record", `${path}.composition.sources`);
    }
  }
  if (candidate.shapeshifterFeature !== undefined && candidate.shapeshifterFeature !== null) {
    const source = candidate.shapeshifterFeature;
    if (!isRecord(source) || !hasOnlyKeys(source, ["definitionId", "featureId"]) ||
      typeof source.definitionId !== "string" || typeof source.featureId !== "string") {
      fail("invalid-character-record", `${path}.shapeshifterFeature`);
    }
  }
  const location = candidate.location as Record<string, unknown>;
  if (
    !(
      (location.kind === "always" &&
        hasOnlyKeys(location, ["kind"])) ||
      (location.kind === "domain" &&
        hasOnlyKeys(location, ["kind", "zone"]) &&
        (location.zone === "loadout" || location.zone === "vault"))
    )
  ) {
    fail("invalid-character-record", `${path}.location`);
  }
}

export function assertValidCharacterCardStates(
  cards: readonly CharacterCardInstance[],
): void {
  for (const instance of cards) {
    if (!getCardDefinition(instance.definitionId)) {
      throw new PlayerCharacterRecordError(
        "unknown-character-definition",
        `cards.${instance.id}`,
      );
    }
    const expectedKeys = new Set<string>();
    const effective: EffectiveCardFeature[] = (() => {
      try {
        return resolveStatefulCardFeatures(instance);
      } catch {
        return fail(
          "unknown-character-definition",
          `cards.${instance.id}.composition`,
        );
      }
    })();
    // Suspended original features of a Shapeshifter in an assumed form keep
    // their marks. Records written before forms became a mode lack them; they
    // are recreated at their initial values when the original form resumes.
    const requiredFeatureIds = instance.shapeshifterFeature
      ? new Set([instance.shapeshifterFeature.featureId])
      : null;
    for (const { feature } of effective) {
      for (const state of feature.states) {
        const key = cardStateKey(feature.id, state.id);
        expectedKeys.add(key);
        if (
          requiredFeatureIds &&
          !requiredFeatureIds.has(feature.id) &&
          instance.states[key] === undefined
        ) {
          continue;
        }
        if (!stateValueMatches(state, instance.states[key])) {
          fail("invalid-character-card-state", `cards.${instance.id}.${key}`);
        }
      }
    }
    if (Object.keys(instance.states).some((key) => !expectedKeys.has(key))) {
      fail("invalid-character-card-state", `cards.${instance.id}.states`);
    }
  }
  try {
    assertValidCharacterCardCollection(cards);
  } catch {
    fail("invalid-character-record", "cards");
  }
}

function assertTuple(
  value: unknown,
  path: string,
  predicate: (item: unknown) => boolean,
): asserts value is [unknown, unknown] {
  if (
    !Array.isArray(value) ||
    value.length !== 2 ||
    !value.every(predicate)
  ) {
    fail("invalid-character-record", path);
  }
}

function assertAdvancement(
  value: unknown,
  path: string,
): asserts value is PlayerCharacterAdvancementSelection {
  if (!isRecord(value)) {
    fail("invalid-character-record", path);
  }
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.kind !== "string") {
    fail("invalid-character-record", path);
  }
  if (![2, 3, 4].includes(Number(candidate.sourceTier))) {
    fail("invalid-character-record", `${path}.sourceTier`);
  }
  switch (candidate.kind) {
    case "traits":
      if (!hasOnlyKeys(candidate, ["kind", "sourceTier", "traits"])) {
        fail("invalid-character-record", path);
      }
      assertTuple(
        candidate.traits,
        `${path}.traits`,
        (item) =>
          item === null ||
          [
            "agility",
            "strength",
            "finesse",
            "instinct",
            "presence",
            "knowledge",
          ].includes(String(item)),
      );
      return;
    case "experiences":
      if (!hasOnlyKeys(candidate, ["kind", "sourceTier", "experienceIds"])) {
        fail("invalid-character-record", path);
      }
      assertTuple(
        candidate.experienceIds,
        `${path}.experienceIds`,
        isStringOrNull,
      );
      return;
    case "domainCard":
    case "subclass":
      if (
        !hasOnlyKeys(candidate, ["kind", "sourceTier", "cardInstanceId"]) ||
        !isStringOrNull(candidate.cardInstanceId)
      ) {
        fail("invalid-character-record", `${path}.cardInstanceId`);
      }
      return;
    case "multiclass":
      if (
        !hasOnlyKeys(candidate, [
          "kind",
          "sourceTier",
          "classCardInstanceId",
          "domain",
          "foundationCardInstanceId",
        ]) ||
        !isStringOrNull(candidate.classCardInstanceId) ||
        !isStringOrNull(candidate.foundationCardInstanceId) ||
        !(
          candidate.domain === null ||
          PLAYER_DOMAIN_KEYS.includes(
            candidate.domain as (typeof PLAYER_DOMAIN_KEYS)[number],
          )
        )
      ) {
        fail("invalid-character-record", path);
      }
      return;
    case "hitPoints":
    case "stress":
    case "evasion":
    case "proficiency":
      if (!hasOnlyKeys(candidate, ["kind", "sourceTier"])) {
        fail("invalid-character-record", path);
      }
      return;
    default:
      fail("invalid-character-record", `${path}.kind`);
  }
}

function assertPromptResponses(responses: unknown[]): void {
  const seen = new Set<string>();
  responses.forEach((response, index) => {
    const path = `creation.promptResponses.${index}`;
    if (
      !isRecord(response) ||
      !hasOnlyKeys(response, [
        "kind",
        "sourceClassDefinitionId",
        "promptIndex",
        "customQuestion",
        "answer",
      ]) ||
      !(response.kind === "background" || response.kind === "connection") ||
      typeof response.sourceClassDefinitionId !== "string" ||
      getCardDefinition(response.sourceClassDefinitionId)?.family !== "class" ||
      !Number.isSafeInteger(response.promptIndex) ||
      Number(response.promptIndex) < 0 ||
      Number(response.promptIndex) >= NARRATIVE_PROMPT_COUNT ||
      !(
        response.customQuestion === null ||
        (typeof response.customQuestion === "string" &&
          response.customQuestion.length > 0 &&
          response.customQuestion.length <=
            NARRATIVE_CUSTOM_QUESTION_MAX_LENGTH)
      ) ||
      typeof response.answer !== "string" ||
      response.answer.length > NARRATIVE_ANSWER_MAX_LENGTH ||
      (response.customQuestion === null && response.answer.length === 0)
    ) {
      fail("invalid-character-record", path);
    }
    const entry = response as Record<string, unknown>;
    const key = `${entry.kind}:${entry.sourceClassDefinitionId}:${entry.promptIndex}`;
    if (seen.has(key)) fail("invalid-character-record", path);
    seen.add(key);
  });
}

function assertLevelEntryShape(
  entry: unknown,
  path: string,
  expectedLevel: number,
): void {
  if (
    !isRecord(entry) ||
    !hasOnlyKeys(entry, [
      "level",
      "tierExperienceId",
      "advancements",
      "domainCardInstanceId",
    ]) ||
    entry.level !== expectedLevel ||
    !isStringOrNull(entry.tierExperienceId) ||
    !isStringOrNull(entry.domainCardInstanceId)
  ) {
    fail("invalid-character-record", path);
  }
  assertTuple(
    (entry as Record<string, unknown>).advancements,
    `${path}.advancements`,
    (selection) => {
      if (selection === null) return true;
      try {
        assertAdvancement(selection, `${path}.advancements`);
        return true;
      } catch {
        return false;
      }
    },
  );
}

function assertExperienceShape(experience: unknown, path: string): void {
  if (
    !isRecord(experience) ||
    !hasOnlyKeys(experience, ["id", "name", "modifier"]) ||
    typeof experience.id !== "string" ||
    !experience.id ||
    typeof experience.name !== "string" ||
    !Number.isFinite(experience.modifier)
  ) {
    fail("invalid-character-record", path);
  }
}

function assertDomainGrantShape(grant: unknown, path: string): void {
  if (
    !isRecord(grant) ||
    !hasOnlyKeys(grant, [
      "sourceCardInstanceId",
      "sourceDefinitionId",
      "featureId",
      "grantIndex",
      "cardInstanceId",
    ]) ||
    typeof grant.sourceCardInstanceId !== "string" ||
    !grant.sourceCardInstanceId ||
    typeof grant.sourceDefinitionId !== "string" ||
    typeof grant.featureId !== "string" ||
    !Number.isSafeInteger(grant.grantIndex) ||
    !isStringOrNull(grant.cardInstanceId) ||
    Number(grant.grantIndex) < 0 ||
    Number(grant.grantIndex) >=
      domainCardGrantCount(grant.sourceDefinitionId, grant.featureId)
  ) {
    fail("invalid-character-record", path);
  }
}

/** Grants are declared by canonical features; players cannot invent one. */
function assertDomainGrants(record: PlayerCharacterRecord): void {
  const check = (
    grants: readonly PlayerCharacterRecord["domainGrants"][number][],
    cards: readonly CharacterCardInstance[],
    path: string,
    requireActiveSource: boolean,
  ) => {
    const seen = new Set<string>();
    const selected = new Set<string>();
    grants.forEach((grant, index) => {
      const key = `${grant.sourceDefinitionId}#${grant.featureId}#${grant.grantIndex}`;
      const card = cards.find((item) => item.id === grant.cardInstanceId);
      const source = record.cards.find(
        (item) => item.id === grant.sourceCardInstanceId,
      );
      if (
        seen.has(key) ||
        (grant.cardInstanceId !== null &&
          (getCardDefinition(card?.definitionId ?? "")?.family !== "domain" ||
            selected.has(grant.cardInstanceId))) ||
        (requireActiveSource &&
          source?.definitionId !== grant.sourceDefinitionId)
      ) {
        fail("invalid-character-record", `${path}.${index}`);
      }
      seen.add(key);
      if (grant.cardInstanceId) selected.add(grant.cardInstanceId);
    });
  };
  check(record.domainGrants, record.cards, "domainGrants", true);
  check(
    record.dormantProgression.domainGrants,
    record.dormantProgression.cards,
    "dormantProgression.domainGrants",
    false,
  );
}

/**
 * Homebrew entries name Domain Cards the record owns and that no rules
 * section claims: each references its own instance, with the same definition.
 */
function assertHomebrew(record: PlayerCharacterRecord): void {
  const homebrew = record.homebrew as unknown as Record<string, unknown>;
  if (!hasOnlyKeys(homebrew, ["vault"]) || !Array.isArray(homebrew.vault)) {
    fail("invalid-character-record", "homebrew");
  }
  const claimed = ruleCardReferences(record);
  const seen = new Set<string>();
  (homebrew.vault as unknown[]).forEach((entry, index) => {
    const path = `homebrew.vault.${index}`;
    const candidate = isRecord(entry) ? entry : {};
    const card = record.cards.find(
      (item) => item.id === candidate.cardInstanceId,
    );
    if (
      !hasOnlyKeys(candidate, ["definitionId", "cardInstanceId"]) ||
      typeof candidate.definitionId !== "string" ||
      typeof candidate.cardInstanceId !== "string" ||
      card === undefined ||
      card.definitionId !== candidate.definitionId ||
      getCardDefinition(card.definitionId)?.family !== "domain" ||
      claimed.has(card.id) ||
      seen.has(card.id)
    ) {
      fail("invalid-character-record", path);
      return;
    }
    seen.add(card.id);
  });
}

function assertRecordShape(value: unknown): asserts value is PlayerCharacterRecord {
  if (!isRecord(value)) {
    fail();
  }
  const candidate = value as Record<string, unknown>;
  if (
    candidate.schemaVersion !== PLAYER_CHARACTER_RECORD_VERSION &&
    Number.isSafeInteger(candidate.schemaVersion)
  ) {
    fail("unsupported-character-version", "schemaVersion");
  }
  if (
    !hasOnlyKeys(candidate, [
      "schemaVersion",
      "id",
      "createdBy",
      "level",
      "identity",
      "creation",
      "progression",
      "dormantProgression",
      "domainGrants",
      "manualModifiers",
      "marked",
      "conditions",
      "scars",
      "customObjects",
      "equipment",
      "startingSupplyIds",
      "gold",
      "cards",
      "experiences",
      "companion",
      "homebrew",
    ])
  ) {
    fail("invalid-character-record", "record");
  }
  if (candidate.schemaVersion !== PLAYER_CHARACTER_RECORD_VERSION) {
    fail("invalid-character-record", "schemaVersion");
  }
  if (
    !isUuidV7(candidate.id) ||
    !(candidate.createdBy === null || isUuid(candidate.createdBy)) ||
    !Number.isSafeInteger(candidate.level) ||
    Number(candidate.level) < PLAYER_CHARACTER_MIN_LEVEL ||
    Number(candidate.level) > PLAYER_CHARACTER_MAX_LEVEL ||
    !isRecord(candidate.identity) ||
    !isRecord(candidate.creation) ||
    !isRecord(candidate.progression) ||
    !isRecord(candidate.dormantProgression) ||
    !Array.isArray(candidate.domainGrants) ||
    !Array.isArray(candidate.manualModifiers) ||
    !isRecord(candidate.marked) ||
    !isPlayerConditionList(candidate.conditions) ||
    !isScarCount(candidate.scars) ||
    !isCustomObjectList(candidate.customObjects) ||
    !Array.isArray(candidate.equipment) ||
    !Array.isArray(candidate.startingSupplyIds) ||
    !isRecord(candidate.gold) ||
    !Array.isArray(candidate.cards) ||
    !Array.isArray(candidate.experiences) ||
    !(candidate.companion === null || isRecord(candidate.companion)) ||
    !isRecord(candidate.homebrew)
  ) {
    fail();
  }

  const identity = candidate.identity as Record<string, unknown>;
  if (
    !hasOnlyKeys(identity, [
      "name",
      "pronouns",
      "description",
      "descriptionDetails",
      "portrait",
    ]) ||
    !isRecord(identity.descriptionDetails) ||
    !hasOnlyKeys(identity.descriptionDetails, DESCRIPTION_DETAIL_KEYS) ||
    !DESCRIPTION_DETAIL_KEYS.every((key) => {
      const detail = (identity.descriptionDetails as Record<string, unknown>)[
        key
      ];
      return (
        typeof detail === "string" &&
        detail.length <= DESCRIPTION_DETAIL_MAX_LENGTH
      );
    }) ||
    typeof identity.name !== "string" ||
    typeof identity.pronouns !== "string" ||
    typeof identity.description !== "string" ||
    !isStringOrNull(identity.portrait)
  ) {
    fail("invalid-character-record", "identity");
  }

  const creation = candidate.creation as Record<string, unknown>;
  if (
    !hasOnlyKeys(creation, [
      "classCardInstanceId",
      "foundationCardInstanceId",
      "ancestry",
      "communityCardInstanceId",
      "transformationCardInstanceId",
      "traits",
      "equipment",
      "experienceIds",
      "domainCardInstanceIds",
      "background",
      "connections",
      "promptResponses",
      "spellCarrier",
    ]) ||
    !isStringOrNull(creation.classCardInstanceId) ||
    !isStringOrNull(creation.foundationCardInstanceId) ||
    !isStringOrNull(creation.communityCardInstanceId) ||
    !isStringOrNull(creation.transformationCardInstanceId) ||
    !(creation.ancestry === null || isRecord(creation.ancestry)) ||
    !isRecord(creation.traits) ||
    !isRecord(creation.equipment) ||
    typeof creation.background !== "string" ||
    typeof creation.spellCarrier !== "string" ||
    creation.spellCarrier.length > 120 ||
    !Array.isArray(creation.connections) ||
    !creation.connections.every((item: unknown) => typeof item === "string") ||
    !Array.isArray(creation.promptResponses)
  ) {
    fail("invalid-character-record", "creation");
  }
  assertPromptResponses(creation.promptResponses as unknown[]);
  const ancestry = creation.ancestry;
  if (ancestry) {
    if (!isRecord(ancestry)) {
      fail("invalid-character-record", "creation.ancestry");
    }
    const ancestryRecord = ancestry as Record<string, unknown>;
    if (
      !(
        (ancestryRecord.kind === "single" &&
          hasOnlyKeys(ancestryRecord, ["kind", "cardInstanceId"]) &&
          typeof ancestryRecord.cardInstanceId === "string") ||
        (ancestryRecord.kind === "mixed" &&
          hasOnlyKeys(ancestryRecord, ["kind", "cardInstanceId"]) &&
          typeof ancestryRecord.cardInstanceId === "string")
      )
    ) {
      fail("invalid-character-record", "creation.ancestry");
    }
  }
  for (const trait of [
    "agility",
    "strength",
    "finesse",
    "instinct",
    "presence",
    "knowledge",
  ]) {
    const traitValue = (
      creation.traits as Record<string, unknown>
    )[trait];
    if (!(traitValue === null || Number.isFinite(traitValue))) {
      fail("invalid-character-record", `creation.traits.${trait}`);
    }
  }
  if (
    !hasOnlyKeys(creation.traits as Record<string, unknown>, [
      "agility",
      "strength",
      "finesse",
      "instinct",
      "presence",
      "knowledge",
    ])
  ) {
    fail("invalid-character-record", "creation.traits");
  }
  const startingEquipment = creation.equipment as Record<string, unknown>;
  if (
    !hasOnlyKeys(startingEquipment, [
      "primaryWeaponId",
      "secondaryWeaponId",
      "armorId",
      "potionDefinitionId",
      "classItemOptionId",
    ])
  ) {
    fail("invalid-character-record", "creation.equipment");
  }
  for (const key of [
    "primaryWeaponId",
    "secondaryWeaponId",
    "armorId",
    "potionDefinitionId",
    "classItemOptionId",
  ]) {
    if (!isStringOrNull(startingEquipment[key])) {
      fail("invalid-character-record", `creation.equipment.${key}`);
    }
  }
  assertTuple(
    creation.experienceIds,
    "creation.experienceIds",
    isStringOrNull,
  );
  assertTuple(
    creation.domainCardInstanceIds,
    "creation.domainCardInstanceIds",
    isStringOrNull,
  );

  const progression = candidate.progression as Record<string, unknown>;
  if (
    !hasOnlyKeys(progression, ["levels"]) ||
    !Array.isArray(progression.levels) ||
    progression.levels.length !== Number(candidate.level) - 1
  ) {
    fail("invalid-character-record", "progression.levels");
  }
  (progression.levels as unknown[]).forEach((entry, index) =>
    assertLevelEntryShape(entry, `progression.levels.${index}`, index + 2),
  );

  const dormant = candidate.dormantProgression as Record<string, unknown>;
  if (
    !hasOnlyKeys(dormant, [
      "levels",
      "cards",
      "experiences",
      "companionTraining",
      "companionExperiences",
      "domainGrants",
    ]) ||
    !Array.isArray(dormant.levels) ||
    !Array.isArray(dormant.cards) ||
    !Array.isArray(dormant.experiences) ||
    !Array.isArray(dormant.domainGrants) ||
    !Array.isArray(dormant.companionExperiences) ||
    !dormant.companionExperiences.every((item) => isRecord(item) && hasOnlyKeys(item, ["id", "name"]) && typeof item.id === "string" && typeof item.name === "string") ||
    !Array.isArray(dormant.companionTraining) ||
    !dormant.companionTraining.every(isRecord) ||
    Number(candidate.level) + dormant.levels.length > PLAYER_CHARACTER_MAX_LEVEL
  ) {
    fail("invalid-character-record", "dormantProgression");
  }
  // Hidden Levels are contiguous from the Level right above the current one.
  (dormant.levels as unknown[]).forEach((entry, index) =>
    assertLevelEntryShape(
      entry,
      `dormantProgression.levels.${index}`,
      Number(candidate.level) + 1 + index,
    ),
  );
  (candidate.domainGrants as unknown[]).forEach((grant, index) =>
    assertDomainGrantShape(grant, `domainGrants.${index}`),
  );
  (dormant.domainGrants as unknown[]).forEach((grant, index) =>
    assertDomainGrantShape(grant, `dormantProgression.domainGrants.${index}`),
  );
  (dormant.cards as unknown[]).forEach((card, index) =>
    assertCardInstanceShape(card, `dormantProgression.cards.${index}`),
  );
  (dormant.experiences as unknown[]).forEach((experience, index) =>
    assertExperienceShape(
      experience,
      `dormantProgression.experiences.${index}`,
    ),
  );

  for (const [index, modifier] of (
    candidate.manualModifiers as unknown[]
  ).entries()) {
    const modifierRecord = isRecord(modifier) ? modifier : null;
    const modifierSource =
      modifierRecord && isRecord(modifierRecord.source)
        ? modifierRecord.source
        : null;
    if (
      !modifierRecord ||
      !hasAllowedKeys(
        modifierRecord,
        [
          "id",
          "stat",
          "operation",
          "value",
          "active",
          "priority",
          "expires",
          "source",
        ],
        ["id", "stat", "operation", "value", "active", "source"],
      ) ||
      typeof modifierRecord.id !== "string" ||
      !isPlayerStatKey(modifierRecord.stat) ||
      (modifierRecord.operation !== "add" &&
        modifierRecord.operation !== "set") ||
      !Number.isFinite(modifierRecord.value) ||
      typeof modifierRecord.active !== "boolean" ||
      !(
        modifierRecord.priority === undefined ||
        Number.isFinite(modifierRecord.priority)
      ) ||
      !(
        modifierRecord.expires === undefined ||
        typeof modifierRecord.expires === "string"
      ) ||
      !modifierSource ||
      !hasAllowedKeys(
        modifierSource,
        [
          "id",
          "type",
          "label",
          "definitionId",
          "featureId",
          "mechanicId",
        ],
        ["id", "type", "label"],
      ) ||
      typeof modifierSource.id !== "string" ||
      typeof modifierSource.label !== "string" ||
      ![
        "class",
        "level",
        "ancestry",
        "community",
        "transformation",
        "subclass",
        "equipment",
        "domain-card",
        "feature",
        "condition",
        "temporary",
        "companion",
      ].includes(String(modifierSource.type)) ||
      ["definitionId", "featureId", "mechanicId"].some(
        (key) =>
          modifierSource[key] !== undefined &&
          typeof modifierSource[key] !== "string",
      )
    ) {
      fail("invalid-character-record", `manualModifiers.${index}`);
    }
  }

  const marked = candidate.marked as Record<string, unknown>;
  if (!hasOnlyKeys(marked, ["hp", "stress", "hope", "armorSlots"])) {
    fail("invalid-character-record", "marked");
  }
  for (const key of ["hp", "stress", "hope", "armorSlots"]) {
    if (!isSafeNonNegativeInteger(marked[key])) {
      fail("invalid-character-record", `marked.${key}`);
    }
  }
  // Structural ceilings only; the resolved maximum is enforced by the resource
  // runtime. Hope is 6 plus the Companion's Light in the Dark slot.
  if (
    Number(marked.hp) > 25 ||
    Number(marked.stress) > 25 ||
    Number(marked.hope) > 7 ||
    Number(marked.armorSlots) > 12
  ) {
    fail("invalid-character-record", "marked");
  }

  const supplyIds = candidate.startingSupplyIds as unknown[];
  if (
    supplyIds.length > characterCreationCatalog.startingSupplyIds.length ||
    new Set(supplyIds).size !== supplyIds.length ||
    supplyIds.some(
      (id) =>
        typeof id !== "string" ||
        !characterCreationCatalog.startingSupplyIds.includes(id),
    )
  ) {
    fail("invalid-character-record", "startingSupplyIds");
  }
  const gold = candidate.gold as Record<string, unknown>;
  if (
    !hasOnlyKeys(gold, ["handfuls", "bags", "chests"]) ||
    !isSafeNonNegativeInteger(gold.handfuls) || Number(gold.handfuls) > 9 ||
    !isSafeNonNegativeInteger(gold.bags) || Number(gold.bags) > 9 ||
    !isSafeNonNegativeInteger(gold.chests) || Number(gold.chests) > 1
  ) {
    fail("invalid-character-record", "gold");
  }

  (candidate.equipment as unknown[]).forEach((reference, index) => {
    if (
      !isRecord(reference) ||
      // `switchesOn` is optional: absent means no switch is on.
      !hasOnlyKeys(reference, [
        "id",
        "definitionId",
        "equippedSlot",
        ...(reference.switchesOn === undefined ? [] : ["switchesOn"]),
      ]) ||
      !(
        reference.switchesOn === undefined ||
        (Array.isArray(reference.switchesOn) &&
          reference.switchesOn.length <= 8 &&
          reference.switchesOn.every(
            (id) => typeof id === "string" && id.length > 0 && id.length <= 60,
          ) &&
          new Set(reference.switchesOn).size === reference.switchesOn.length)
      ) ||
      typeof reference.id !== "string" ||
      !reference.id ||
      typeof reference.definitionId !== "string" ||
      !reference.definitionId ||
      !(
        reference.equippedSlot === null ||
        reference.equippedSlot === "primary" ||
        reference.equippedSlot === "secondary" ||
        reference.equippedSlot === "armor"
      )
    ) {
      fail("invalid-character-record", `equipment.${index}`);
    }
  });
  (candidate.cards as unknown[]).forEach((card, index) =>
    assertCardInstanceShape(card, `cards.${index}`),
  );
  (candidate.experiences as unknown[]).forEach((experience, index) =>
    assertExperienceShape(experience, `experiences.${index}`),
  );
}

function assertUniqueInstanceIds(record: PlayerCharacterRecord): void {
  const allIds = [
    ...record.cards.map((item) => item.id),
    ...record.equipment.map((item) => item.id),
    ...record.experiences.map((item) => item.id),
    ...record.dormantProgression.cards.map((item) => item.id),
    ...record.dormantProgression.experiences.map((item) => item.id),
  ];
  if (new Set(allIds).size !== allIds.length) {
    fail("invalid-character-record", "instanceIds");
  }
}

function assertCanonicalReferences(
  record: PlayerCharacterRecord,
  context?: PlayerCharacterDefinitionContext,
): void {
  const cardsById = new Map(record.cards.map((card) => [card.id, card]));
  const experienceIds = new Set(record.experiences.map((item) => item.id));

  for (const card of record.cards) {
    if (!getCardDefinition(card.definitionId)) {
      fail("unknown-character-definition", `cards.${card.id}`);
    }
  }
  if (context) {
    for (const item of record.equipment) {
      if (!context.equipment[item.definitionId]) {
        fail("unknown-character-definition", `equipment.${item.id}`);
      }
    }
  }

  const cardRefs: Array<[string, string | null]> = [
    ["creation.classCardInstanceId", record.creation.classCardInstanceId],
    [
      "creation.foundationCardInstanceId",
      record.creation.foundationCardInstanceId,
    ],
    [
      "creation.communityCardInstanceId",
      record.creation.communityCardInstanceId,
    ],
    [
      "creation.transformationCardInstanceId",
      record.creation.transformationCardInstanceId,
    ],
    ...record.creation.domainCardInstanceIds.map(
      (id, index) =>
        [`creation.domainCardInstanceIds.${index}`, id] as [string, string | null],
    ),
  ];
  if (record.creation.ancestry?.kind === "single") {
    cardRefs.push([
      "creation.ancestry.cardInstanceId",
      record.creation.ancestry.cardInstanceId,
    ]);
  } else if (record.creation.ancestry?.kind === "mixed") {
    cardRefs.push([
      "creation.ancestry.cardInstanceId",
      record.creation.ancestry.cardInstanceId,
    ]);
  }

  // A starting equipment reference may name an item the player later
  // removed from the inventory: the choice was made, the item is gone.
  record.creation.experienceIds.forEach((id, index) => {
    if (id !== null && !experienceIds.has(id)) {
      fail("invalid-character-record", `creation.experienceIds.${index}`);
    }
  });

  for (const entry of record.progression.levels) {
    cardRefs.push([
      `progression.levels.${entry.level}.domainCardInstanceId`,
      entry.domainCardInstanceId,
    ]);
    if (
      entry.tierExperienceId !== null &&
      !experienceIds.has(entry.tierExperienceId)
    ) {
      fail(
        "invalid-character-record",
        `progression.levels.${entry.level}.tierExperienceId`,
      );
    }
    for (const [index, advancement] of entry.advancements.entries()) {
      if (!advancement) continue;
      const path = `progression.levels.${entry.level}.advancements.${index}`;
      if (
        (advancement.kind === "domainCard" ||
          advancement.kind === "subclass") &&
        advancement.cardInstanceId !== null
      ) {
        cardRefs.push([`${path}.cardInstanceId`, advancement.cardInstanceId]);
      }
      if (advancement.kind === "multiclass") {
        cardRefs.push(
          [`${path}.classCardInstanceId`, advancement.classCardInstanceId],
          [
            `${path}.foundationCardInstanceId`,
            advancement.foundationCardInstanceId,
          ],
        );
      }
      if (advancement.kind === "experiences") {
        advancement.experienceIds.forEach((id, experienceIndex) => {
          if (id !== null && !experienceIds.has(id)) {
            fail(
              "invalid-character-record",
              `${path}.experienceIds.${experienceIndex}`,
            );
          }
        });
      }
    }
  }

  for (const [path, id] of cardRefs) {
    if (id !== null && !cardsById.has(id)) {
      fail("invalid-character-record", path);
    }
  }
  if (record.creation.ancestry?.kind === "mixed") {
    const ancestry = cardsById.get(record.creation.ancestry.cardInstanceId);
    if (!ancestry || !isMixedAncestryInstance(ancestry)) {
      fail("invalid-character-record", "creation.ancestry.cardInstanceId");
    }
  }
  const transformationId = record.creation.transformationCardInstanceId;
  const ownedTransformations = record.cards.filter((card) =>
    getCardDefinition(card.definitionId)?.family === "transformation"
  );
  if (
    ownedTransformations.length > 1 ||
    (transformationId === null && ownedTransformations.length > 0) ||
    (transformationId !== null &&
      (ownedTransformations.length !== 1 ||
        ownedTransformations[0].id !== transformationId ||
        ownedTransformations[0].location.kind !== "always"))
  ) {
    fail("invalid-character-record", "creation.transformationCardInstanceId");
  }
  const shapeshifter = ownedTransformations[0]?.definitionId === "transformation.shapeshifter";
  for (const card of record.cards) {
    if (card.shapeshifterFeature === undefined) continue;
    if (!shapeshifter || card.id !== record.creation.ancestry?.cardInstanceId) {
      fail("invalid-character-record", `cards.${card.id}.shapeshifterFeature`);
    }
    if (card.shapeshifterFeature) {
      const source = card.shapeshifterFeature;
      const definition = getCardDefinition(source.definitionId);
      const valid = definition?.family === "ancestry" &&
        definition.features.some((feature) => feature.id === source.featureId);
      if (!valid) fail("invalid-character-record", `cards.${card.id}.shapeshifterFeature`);
    }
  }
}

export function validatePlayerCharacterRecord(
  value: unknown,
  context?: PlayerCharacterDefinitionContext,
): PlayerCharacterRecord {
  if (!isRecord(value)) fail();
  assertRecordShape(value as Record<string, unknown>);
  const record = structuredClone(value) as unknown as PlayerCharacterRecord;
  assertUniqueInstanceIds(record);
  assertDomainGrants(record);
  assertHomebrew(record);
  assertCanonicalReferences(record, context);
  assertValidCharacterCardStates(record.cards);
  if (record.companion) {
    try {
      assertValidRangerCompanion(record.companion, companionLevel(record), record.cards);
    } catch {
      fail("invalid-character-record", "companion");
    }
  }
  return structuredClone(record);
}

export function parsePlayerCharacterRecord(
  json: string,
  context?: PlayerCharacterDefinitionContext,
): PlayerCharacterRecord {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    fail("invalid-character-json");
  }
  return validatePlayerCharacterRecord(
    upgradePlayerCharacterRecord(value),
    context,
  );
}

export function serializePlayerCharacterRecord(
  record: PlayerCharacterRecord,
  context?: PlayerCharacterDefinitionContext,
): string {
  return JSON.stringify(validatePlayerCharacterRecord(record, context), null, 2);
}

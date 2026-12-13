import { TRAIT_KEYS } from "@/lib/card-validation/primitives";
import type { PlayerCharacterRecord } from "@/lib/player-character-record-types";

/**
 * The fields a character record defines, one list per object in it.
 *
 * The record validation rejects an object with any other field, and loading a
 * character file drops any other field and reports it. Both read these lists,
 * so a field added to the record is added here once.
 */
export const RECORD_KEYS = [
  "schemaVersion",
  "id",
  "creator",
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
  "extraCards",
] as const;

export const IDENTITY_KEYS = [
  "name",
  "pronouns",
  "description",
  "descriptionDetails",
  "portrait",
] as const;

export const CREATION_KEYS = [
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
] as const;

export const CREATION_ANCESTRY_KEYS = ["kind", "cardInstanceId"] as const;
export const CREATION_TRAIT_KEYS = TRAIT_KEYS;
export const STARTING_EQUIPMENT_KEYS = [
  "primaryWeaponId",
  "secondaryWeaponId",
  "armorId",
  "potionDefinitionId",
  "classItemOptionId",
] as const;
export const PROMPT_RESPONSE_KEYS = [
  "kind",
  "sourceClassDefinitionId",
  "promptIndex",
  "customQuestion",
  "answer",
] as const;

export const PROGRESSION_KEYS = ["levels"] as const;
export const LEVEL_KEYS = [
  "level",
  "tierExperienceId",
  "advancements",
  "domainCardInstanceId",
] as const;

const ADVANCEMENT_OWN_KEYS: Readonly<Record<string, readonly string[]>> = {
  traits: ["traits"],
  experiences: ["experienceIds"],
  domainCard: ["cardInstanceId"],
  subclass: ["cardInstanceId"],
  multiclass: ["classCardInstanceId", "domain", "foundationCardInstanceId"],
};
/** The fields of a level-up advancement of the given kind. */
export function advancementKeys(kind: unknown): readonly string[] {
  return ["kind", "sourceTier", ...(ADVANCEMENT_OWN_KEYS[String(kind)] ?? [])];
}

export const DORMANT_PROGRESSION_KEYS = [
  "levels",
  "cards",
  "experiences",
  "companionTraining",
  "companionExperiences",
  "domainGrants",
] as const;

export const EXPERIENCE_KEYS = ["id", "name", "modifier"] as const;
export const COMPANION_EXPERIENCE_KEYS = ["id", "name"] as const;
export const DOMAIN_GRANT_KEYS = [
  "sourceCardInstanceId",
  "sourceDefinitionId",
  "featureId",
  "grantIndex",
  "cardInstanceId",
] as const;

export const EXTRA_CARDS_KEYS = ["vault"] as const;
export const EXTRA_CARD_ENTRY_KEYS = ["definitionId", "cardInstanceId"] as const;

export const MARKED_KEYS = ["hp", "stress", "hope", "armorSlots"] as const;
export const GOLD_KEYS = ["handfuls", "bags", "chests"] as const;

const EQUIPMENT_REQUIRED_KEYS = ["id", "definitionId", "equippedSlot"] as const;
const EQUIPMENT_OPTIONAL_KEYS = ["switchesOn"] as const;
/** Every field an equipment reference may hold. */
export const EQUIPMENT_REFERENCE_KEYS = [
  ...EQUIPMENT_REQUIRED_KEYS,
  ...EQUIPMENT_OPTIONAL_KEYS,
] as const;
/** The fields this reference must hold exactly: its optional ones only when set. */
export function equipmentReferenceKeys(
  reference: Readonly<Record<string, unknown>>,
): readonly string[] {
  return [
    ...EQUIPMENT_REQUIRED_KEYS,
    ...EQUIPMENT_OPTIONAL_KEYS.filter((key) => reference[key] !== undefined),
  ];
}

export const CARD_SOURCE_REF_KEYS = ["definitionId", "featureId"] as const;
export const CARD_COMPOSITION_KEYS = ["kind", "name", "top", "bottom"] as const;
/** The fields of a card's location of the given kind. */
export function cardLocationKeys(kind: unknown): readonly string[] {
  return kind === "domain" ? ["kind", "zone"] : ["kind"];
}

/** A card instance: every field it may hold, and the ones it must. */
export const CARD_INSTANCE_KEYS = [
  "id",
  "definitionId",
  "composition",
  "shapeshifterFeature",
  "location",
  "states",
] as const;
export const CARD_INSTANCE_REQUIRED_KEYS = ["id", "definitionId", "location", "states"] as const;

/** A manual modifier and its source: every field, and the required ones. */
export const MANUAL_MODIFIER_KEYS = [
  "id",
  "stat",
  "operation",
  "value",
  "active",
  "priority",
  "expires",
  "source",
] as const;
export const MANUAL_MODIFIER_REQUIRED_KEYS = [
  "id",
  "stat",
  "operation",
  "value",
  "active",
  "source",
] as const;
export const MODIFIER_SOURCE_KEYS = [
  "id",
  "type",
  "label",
  "definitionId",
  "featureId",
  "mechanicId",
] as const;
export const MODIFIER_SOURCE_REQUIRED_KEYS = ["id", "type", "label"] as const;

export const COMPANION_KEYS = [
  "name",
  "type",
  "attackDescription",
  "attackType",
  "experiences",
  "training",
  "markedStress",
  "available",
  "creatureComfortUsed",
  "loyalFriendUsed",
] as const;

/**
 * Compile-time guard: a list that misses a field of its type, or names one
 * the type does not have, fails the type check here.
 */
type SameKeys<Type, Keys extends readonly string[]> = [
  Exclude<keyof Type, Keys[number]>,
  Exclude<Keys[number], keyof Type>,
] extends [never, never]
  ? true
  : never;
const recordKeysMatch: SameKeys<PlayerCharacterRecord, typeof RECORD_KEYS> = true;
const identityKeysMatch: SameKeys<
  PlayerCharacterRecord["identity"],
  typeof IDENTITY_KEYS
> = true;
const creationKeysMatch: SameKeys<
  PlayerCharacterRecord["creation"],
  typeof CREATION_KEYS
> = true;
void [recordKeysMatch, identityKeysMatch, creationKeysMatch];


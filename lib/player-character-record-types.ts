import { NO_CREATOR, type Creator } from "@/lib/creator";
import type { CharacterCardInstance } from "@/lib/card-runtime";
import type { PlayerCustomObject } from "@/lib/player-custom-objects";
import type {
  PlayerDomain,
  PlayerEquipmentItem,
  PlayerEquipmentSlot,
  PlayerExperience,
  PlayerStatModifier,
  PlayerTraitKey,
} from "@/lib/player-character";
import type { PlayerConditionKey } from "@/lib/player-conditions";
import type { PlayerStatKey } from "@/lib/player-stat";
import type {
  RangerCompanionRecord,
  RangerCompanionTrainingSelection,
} from "@/lib/ranger-companion";
import { createId } from "@/lib/id";
import { advancementDefinition, characterCreationCatalog } from "@/lib/character-creation-catalog";
import type { AdvancementSourceTier } from "@/lib/character-creation-catalog";

export const PLAYER_CHARACTER_RECORD_VERSION = 20 as const;
export const PLAYER_CHARACTER_MIN_LEVEL = 1;
export const PLAYER_CHARACTER_MAX_LEVEL = 10;

export interface PlayerEquipmentReference {
  id: string;
  definitionId: string;
  equippedSlot: PlayerEquipmentSlot | null;
  /**
   * IDs of the item's declared switches that are on (Reinforced). A
   * player-owned mark; absent means none.
   */
  switchesOn?: string[];
}

/** Guided Description prompts, in display order. Stored values stay in English keys. */
export const DESCRIPTION_DETAIL_KEYS = [
  "clothes",
  "eyes",
  "body",
  "color",
  "attitude",
] as const;
export type PlayerCharacterDescriptionDetailKey =
  (typeof DESCRIPTION_DETAIL_KEYS)[number];
export const DESCRIPTION_DETAIL_MAX_LENGTH = 120;

/** Short player-authored answers to the guided Description prompts. Inert text. */
export type PlayerCharacterDescriptionDetails = Record<
  PlayerCharacterDescriptionDetailKey,
  string
>;

export function createEmptyDescriptionDetails(): PlayerCharacterDescriptionDetails {
  return { clothes: "", eyes: "", body: "", color: "", attitude: "" };
}

export interface PlayerCharacterIdentity {
  name: string;
  pronouns: string;
  /** Freeform (and pre-v10 legacy) description prose, kept verbatim. */
  description: string;
  descriptionDetails: PlayerCharacterDescriptionDetails;
  portrait: string | null;
}

export type PlayerCharacterAncestrySelection =
  | { kind: "single"; cardInstanceId: string }
  | { kind: "mixed"; cardInstanceId: string };

export type PlayerCharacterTraitSelections = Record<
  PlayerTraitKey,
  number | null
>;

export interface PlayerCharacterStartingEquipmentSelection {
  primaryWeaponId: string | null;
  secondaryWeaponId: string | null;
  armorId: string | null;
  potionDefinitionId: string | null;
  classItemOptionId: string | null;
}

export type PlayerCharacterNarrativeKind = "background" | "connection";

export const NARRATIVE_PROMPT_COUNT = 3;
export const NARRATIVE_ANSWER_MAX_LENGTH = 4000;
export const NARRATIVE_CUSTOM_QUESTION_MAX_LENGTH = 300;

/**
 * One optional player-authored answer to a Class narrative prompt. The official
 * question is never stored: it resolves from the localized catalog through
 * `sourceClassDefinitionId` + `promptIndex`. `customQuestion` holds only a
 * player-authored replacement for that prompt. Inert narrative text; it is
 * never parsed into mechanics.
 */
export interface PlayerCharacterPromptResponse {
  kind: PlayerCharacterNarrativeKind;
  sourceClassDefinitionId: string;
  promptIndex: number;
  customQuestion: string | null;
  answer: string;
}

export interface PlayerCharacterCreationSelections {
  classCardInstanceId: string | null;
  foundationCardInstanceId: string | null;
  ancestry: PlayerCharacterAncestrySelection | null;
  communityCardInstanceId: string | null;
  transformationCardInstanceId: string | null;
  traits: PlayerCharacterTraitSelections;
  equipment: PlayerCharacterStartingEquipmentSelection;
  experienceIds: [string | null, string | null];
  domainCardInstanceIds: [string | null, string | null];
  /** Freeform (and pre-v9 legacy) Background prose, kept verbatim. */
  background: string;
  /** Freeform (and pre-v9 legacy) Connection lines, kept verbatim. */
  connections: string[];
  promptResponses: PlayerCharacterPromptResponse[];
  spellCarrier: string;
}

export interface PlayerCharacterGold {
  handfuls: number;
  bags: number;
  chests: number;
}

type PlayerCharacterAdvancementDetails =
  | {
      kind: "traits";
      traits: [PlayerTraitKey | null, PlayerTraitKey | null];
    }
  | { kind: "hitPoints" }
  | { kind: "stress" }
  | {
      kind: "experiences";
      experienceIds: [string | null, string | null];
    }
  | { kind: "domainCard"; cardInstanceId: string | null }
  | { kind: "evasion" }
  | { kind: "subclass"; cardInstanceId: string | null }
  | { kind: "proficiency" }
  | {
      kind: "multiclass";
      classCardInstanceId: string | null;
      domain: PlayerDomain | null;
      foundationCardInstanceId: string | null;
    };

export type PlayerCharacterAdvancementSelection =
  PlayerCharacterAdvancementDetails & {
    sourceTier: AdvancementSourceTier;
  };

export interface PlayerCharacterLevelProgression {
  level: number;
  tierExperienceId: string | null;
  advancements: [
    PlayerCharacterAdvancementSelection | null,
    PlayerCharacterAdvancementSelection | null,
  ];
  domainCardInstanceId: string | null;
}

export interface PlayerCharacterProgression {
  levels: PlayerCharacterLevelProgression[];
}

/**
 * One Domain Card choice granted by a Subclass feature (for example School of
 * Knowledge's Prepared). The grant is identified by its source card instance,
 * feature, and index; `sourceDefinitionId` restates which card that instance
 * is so a parked choice can return when the same source is owned again.
 * Acquisition Level, eligibility, and completion are derived, never stored.
 */
export interface PlayerCharacterDomainGrant {
  sourceCardInstanceId: string;
  sourceDefinitionId: string;
  featureId: string;
  grantIndex: number;
  cardInstanceId: string | null;
}

/**
 * Levels above the current Level that the player reached earlier. They are
 * saved but inert: nothing here is assessed, projected, or seen by card
 * runtime. Entries are contiguous from `level + 1`; `cards` and `experiences`
 * hold the values owned only by those entries, and `companionTraining` the
 * Companion training that no longer fits the lower Level's budget.
 */
export interface PlayerCharacterDormantProgression {
  levels: PlayerCharacterLevelProgression[];
  cards: CharacterCardInstance[];
  experiences: PlayerExperience[];
  companionTraining: RangerCompanionTrainingSelection[];
  companionExperiences: RangerCompanionRecord["experiences"];
  /**
   * Grant choices whose source card is hidden or no longer owned. Their cards
   * wait in `cards` and return if the same source becomes active again.
   */
  domainGrants: PlayerCharacterDomainGrant[];
}

export function createEmptyDormantProgression(): PlayerCharacterDormantProgression {
  return { levels: [], cards: [], experiences: [], companionTraining: [], companionExperiences: [], domainGrants: [] };
}

/**
 * One Domain Card the player added outside the build rules. `cardInstanceId`
 * references its instance in `cards`. A file may carry an entry written by
 * hand with a null ID; reading the record completes it before validation.
 */
export interface PlayerCharacterExtraCardEntry {
  definitionId: string;
  cardInstanceId: string;
}

/**
 * Additions made outside the build rules, kept apart from `creation`,
 * `progression`, and `domainGrants`. Assessment never reads this section.
 */
export interface PlayerCharacterExtraCards {
  /** Domain Cards added by hand. They arrive in the Vault. */
  vault: PlayerCharacterExtraCardEntry[];
}

export function createEmptyExtraCards(): PlayerCharacterExtraCards {
  return { vault: [] };
}

export interface PlayerCharacterRecord {
  schemaVersion: typeof PLAYER_CHARACTER_RECORD_VERSION;
  id: string;
  /** Future ownership metadata; authorization is enforced only by a trusted server. */
  /** The user who made the character; see `lib/creator.ts`. */
  creator: Creator;
  level: number;
  identity: PlayerCharacterIdentity;
  creation: PlayerCharacterCreationSelections;
  progression: PlayerCharacterProgression;
  dormantProgression: PlayerCharacterDormantProgression;
  /** Active feature-granted Domain Card choices; see PlayerCharacterDomainGrant. */
  domainGrants: PlayerCharacterDomainGrant[];
  manualModifiers: PlayerStatModifier[];
  marked: {
    hp: number;
    stress: number;
    hope: number;
    armorSlots: number;
  };
  /** The character's own conditions, set and cleared by the player. */
  conditions: PlayerConditionKey[];
  /**
   * Hope slots crossed out for good by a scar (SRD, "Death"). The player
   * marks and restores them; each one lowers the Hope maximum by one.
   */
  scars: number;
  equipment: PlayerEquipmentReference[];
  /**
   * Objects of the table's own making: a name and a description. They sit in
   * the inventory and no rule reads them.
   */
  customObjects: PlayerCustomObject[];
  startingSupplyIds: string[];
  gold: PlayerCharacterGold;
  cards: CharacterCardInstance[];
  experiences: PlayerExperience[];
  /** Present only when a canonical Beastbound Foundation is owned. */
  companion: RangerCompanionRecord | null;
  extraCards: PlayerCharacterExtraCards;
}

export interface PlayerCharacterDefinitionContext {
  equipment: Readonly<Record<string, PlayerEquipmentItem>>;
}

export type PlayerCharacterRequirementStatus =
  | "complete"
  | "pending"
  | "invalid";

export type PlayerCharacterRequirementScope =
  | "creation"
  | `level:${number}`;

export interface PlayerCharacterRequirementNode {
  id: string;
  scope: PlayerCharacterRequirementScope;
  status: PlayerCharacterRequirementStatus;
  reason: string;
  children?: PlayerCharacterRequirementNode[];
}

export interface PlayerCharacterRequirementSummary {
  completed: number;
  total: number;
  pending: number;
  invalid: number;
}

export interface PlayerCharacterAssessment {
  nodes: PlayerCharacterRequirementNode[];
  byScope: Record<string, PlayerCharacterRequirementSummary>;
  summary: PlayerCharacterRequirementSummary;
}

export type PlayerCharacterUnavailableReason =
  | "missing-class"
  | "missing-trait"
  | "missing-equipment"
  | "missing-spellcast-source"
  | "invalid-selection";

export type PlayerCharacterProjectedValue<T> =
  | { available: true; value: T }
  | { available: false; reason: PlayerCharacterUnavailableReason };

export type PlayerCharacterProjectedStats = Record<
  PlayerStatKey,
  PlayerCharacterProjectedValue<number>
>;

export interface PlayerCharacterReadiness {
  ready: boolean;
  reason?: PlayerCharacterUnavailableReason;
}

export function advancementSlotCost(
  selection: PlayerCharacterAdvancementSelection,
): 1 | 2 {
  return advancementDefinition(selection.kind).slotCost;
}

export function createEmptyTraitSelections(): PlayerCharacterTraitSelections {
  return {
    agility: null,
    strength: null,
    finesse: null,
    instinct: null,
    presence: null,
    knowledge: null,
  };
}

export function createEmptyCreationSelections(): PlayerCharacterCreationSelections {
  return {
    classCardInstanceId: null,
    foundationCardInstanceId: null,
    ancestry: null,
    communityCardInstanceId: null,
    transformationCardInstanceId: null,
    traits: createEmptyTraitSelections(),
    equipment: {
      primaryWeaponId: null,
      secondaryWeaponId: null,
      armorId: null,
      potionDefinitionId: null,
      classItemOptionId: null,
    },
    experienceIds: [null, null],
    domainCardInstanceIds: [null, null],
    background: "",
    connections: [],
    promptResponses: [],
    spellCarrier: "",
  };
}

export function createEmptyLevelProgression(
  level: number,
): PlayerCharacterLevelProgression {
  return {
    level,
    tierExperienceId: null,
    advancements: [null, null],
    domainCardInstanceId: null,
  };
}

export function normalizeProgressionLedger(
  level: number,
  current: readonly PlayerCharacterLevelProgression[] = [],
): PlayerCharacterProgression {
  const normalizedLevel = Math.min(
    PLAYER_CHARACTER_MAX_LEVEL,
    Math.max(PLAYER_CHARACTER_MIN_LEVEL, Math.trunc(level)),
  );
  const byLevel = new Map(current.map((entry) => [entry.level, entry]));
  return {
    levels: Array.from(
      { length: Math.max(0, normalizedLevel - 1) },
      (_, index) => {
        const entryLevel = index + 2;
        const existing = byLevel.get(entryLevel);
        return existing
          ? structuredClone(existing)
          : createEmptyLevelProgression(entryLevel);
      },
    ),
  };
}

export function createEmptyPlayerCharacterRecord(
  input: {
    id?: string;
    creator?: Creator;
    level?: number;
    name?: string;
    pronouns?: string;
  },
): PlayerCharacterRecord {
  const level = Math.min(
    PLAYER_CHARACTER_MAX_LEVEL,
    Math.max(PLAYER_CHARACTER_MIN_LEVEL, Math.trunc(input.level ?? 1)),
  );
  return {
    schemaVersion: PLAYER_CHARACTER_RECORD_VERSION,
    id: input.id ?? createId(),
    creator: input.creator ?? NO_CREATOR,
    level,
    identity: {
      name: input.name ?? "",
      pronouns: input.pronouns ?? "",
      description: "",
      descriptionDetails: createEmptyDescriptionDetails(),
      portrait: null,
    },
    creation: createEmptyCreationSelections(),
    progression: normalizeProgressionLedger(level),
    dormantProgression: createEmptyDormantProgression(),
    domainGrants: [],
    manualModifiers: [],
    marked: { hp: 0, stress: 0, hope: 2, armorSlots: 0 },
    conditions: [],
    scars: 0,
    customObjects: [],
    equipment: [],
    startingSupplyIds: [...characterCreationCatalog.startingSupplyIds],
    gold: { ...characterCreationCatalog.startingGold },
    cards: [],
    experiences: [],
    companion: null,
    extraCards: createEmptyExtraCards(),
  };
}

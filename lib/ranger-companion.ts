import { COMPANION_KEYS } from "@/lib/player-character-record-keys";
import { characterCreationCatalog } from "@/lib/character-creation-catalog";
import type { CardPassiveMechanicSource, CardRollRequest, CardRuntimeSource } from "@/lib/card-runtime";
import {
  resolvePlayerCharacterStats,
  type PlayerCharacterSheet,
  type PlayerStatModifier,
  type PlayerTraitKey,
  type ResolvedPlayerStats,
} from "@/lib/player-character";
import { PlayerResourceError, applyPlayerResourceChange } from "@/lib/player-resource";
import { damageRollBonus, dualityRollBonus } from "@/lib/roll-bonuses";
import {
  pickSpellcastSource,
  resolveSpellcastSourceChoices,
  type SpellcastSourceChoice,
} from "@/lib/spellcast-sources";

// NOTE (possible generalization, not applied; owner decision 2026-12-13):
// the Companion belongs to Beastbound alone, so this module names that
// subclass's cards. A card could declare that it grants a Companion. Worth
// doing when a second source of a Companion exists (tasks 23.14l).
export const RANGER_COMPANION_DEFINITION_ID = "auxiliary.ranger-companion";
export const BEASTBOUND_FOUNDATION_DEFINITION_ID = "subclass.ranger.beastbound.foundation";
export const RANGER_COMPANION_SOURCE_REF = {
  document: "content/daggerheart-srd/v1.0/core-materials/classes/ranger.md",
  heading: "Ranger Companion",
} as const;

export const RANGER_COMPANION_TRAINING_IDS = [
  "intelligent",
  "light-in-the-dark",
  "creature-comfort",
  "armored",
  "vicious",
  "resilient",
  "bonded",
  "aware",
] as const;
export type RangerCompanionTrainingId = (typeof RANGER_COMPANION_TRAINING_IDS)[number];
export type RangerCompanionAttackType = "physical" | "magic";
export type RangerCompanionAttackRange = "Melee" | "Very Close" | "Close" | "Far";
export type RangerCompanionDamageDie = 6 | 8 | 10 | 12;

export interface RangerCompanionTrainingDefinition {
  id: RangerCompanionTrainingId;
  label: string;
  rulesText: string;
  maximum: 1 | 3;
  selection: "none" | "experience" | "vicious-branch";
  sourceRef: typeof RANGER_COMPANION_SOURCE_REF;
}

const training = (
  id: RangerCompanionTrainingId,
  label: string,
  rulesText: string,
  maximum: 1 | 3,
  selection: RangerCompanionTrainingDefinition["selection"] = "none",
): RangerCompanionTrainingDefinition => ({ id, label, rulesText, maximum, selection, sourceRef: RANGER_COMPANION_SOURCE_REF });

export const RANGER_COMPANION_TRAINING: Readonly<Record<RangerCompanionTrainingId, RangerCompanionTrainingDefinition>> = {
  intelligent: training("intelligent", "Intelligent", "Add +1 to one selected Companion Experience.", 3, "experience"),
  "light-in-the-dark": training("light-in-the-dark", "Light in the Dark", "Add one Hope slot to the owning character.", 1),
  "creature-comfort": training("creature-comfort", "Creature Comfort", "Once per rest, gain Hope or both clear Stress.", 1),
  armored: training("armored", "Armored", "Mark an owner Armor Slot instead of Companion Stress when the Companion takes damage.", 1),
  vicious: training("vicious", "Vicious", "Increase the Companion attack damage die or range by one step.", 3, "vicious-branch"),
  resilient: training("resilient", "Resilient", "Add one Companion Stress slot.", 3),
  bonded: training("bonded", "Bonded", "When you mark your last Hit Point, your companion rushes to your side to comfort you. Roll a number of d6s equal to the unmarked Stress slots they have and mark them. If any roll a 6, your companion helps you up. Clear your last Hit Point and return to the scene.", 1),
  aware: training("aware", "Aware", "Add +2 to Companion Evasion.", 3),
};

export interface RangerCompanionExperienceRecord {
  id: string;
  name: string;
}

export type RangerCompanionTrainingSelection =
  | { optionId: "intelligent"; experienceId: string }
  | { optionId: "vicious"; branch: "damage" | "range" }
  | { optionId: Exclude<RangerCompanionTrainingId, "intelligent" | "vicious"> };

export interface RangerCompanionRecord {
  name: string;
  type: string;
  attackDescription: string;
  attackType: RangerCompanionAttackType;
  experiences: RangerCompanionExperienceRecord[];
  training: RangerCompanionTrainingSelection[];
  markedStress: number;
  available: boolean;
  creatureComfortUsed: boolean;
}

export interface ResolvedRangerCompanionExperience extends RangerCompanionExperienceRecord {
  modifier: number;
  source: typeof RANGER_COMPANION_SOURCE_REF;
}

export interface ResolvedRangerCompanion extends Omit<RangerCompanionRecord, "experiences"> {
  experiences: ResolvedRangerCompanionExperience[];
  evasion: number;
  maxStress: number;
  attack: {
    range: RangerCompanionAttackRange;
    damageDie: RangerCompanionDamageDie;
    type: RangerCompanionAttackType;
  };
  trainingBudget: number;
  experienceLimit: number;
  joinedAtLevel: number;
  sourceRef: typeof RANGER_COMPANION_SOURCE_REF;
}

export const RANGER_COMPANION_ERROR_CODES = [
  "invalid-ranger-companion",
  "companion-experience-in-use",
  "companion-unavailable",
  "companion-training-required",
  "companion-action-used",
  "companion-bonded-unavailable",
  "companion-no-spellcast-trait",
  "insufficient-hope",
  "stress-limit",
  "hp-limit",
  "armor-limit",
  "invalid-state",
  "missing-character-context",
] as const;
export type RangerCompanionErrorCode = (typeof RANGER_COMPANION_ERROR_CODES)[number];

export class RangerCompanionError extends Error {
  constructor(public readonly code: RangerCompanionErrorCode) {
    super(code);
    this.name = "RangerCompanionError";
  }
}

export const BEASTBOUND_SPECIALIZATION_DEFINITION_ID = "subclass.ranger.beastbound.specialization";
export const BEASTBOUND_MASTERY_DEFINITION_ID = "subclass.ranger.beastbound.mastery";
/**
 * Loyal Friend's once-per-Long-Rest use: a declared use of its own card.
 *
 * NOTE (possible generalization, not applied; owner decision 2026-12-13):
 * this constant is the one link that names the feature. A card could instead
 * declare "this use is spent from the Companion module", and the module would
 * draw and spend any use declared that way. Worth doing when a second case
 * exists (tasks 23.14l).
 */
export const LOYAL_FRIEND_USE = {
  definitionId: BEASTBOUND_MASTERY_DEFINITION_ID,
  featureId: "loyal-friend",
  stateId: "use",
} as const;

export type RangerCompanionCardContext = ReadonlyArray<{
  definitionId: string;
  location?: { kind: "always" } | { kind: "domain"; zone: "loadout" | "vault" };
}>;

const hasActiveDefinition = (cards: RangerCompanionCardContext | undefined, definitionId: string): boolean =>
  (cards ?? []).some(
    (card) =>
      card.definitionId === definitionId &&
      (card.location === undefined || card.location.kind === "always" || card.location.zone === "loadout"),
  );

/**
 * A Companion progresses only on level-ups after the Level at which it joined.
 * A Ranger's own Companion joins at Level 1; one gained through Multiclass
 * joins at that Advancement's Level. A plain number means Level 1.
 */
export interface RangerCompanionProgressLevel {
  level: number;
  joinedAtLevel: number;
}
export type RangerCompanionLevel = number | RangerCompanionProgressLevel;

export function rangerCompanionProgressLevel(level: RangerCompanionLevel): RangerCompanionProgressLevel {
  return typeof level === "number" ? { level, joinedAtLevel: 1 } : level;
}

export function rangerCompanionTrainingBudget(level: RangerCompanionLevel, cards?: RangerCompanionCardContext): number {
  const progress = rangerCompanionProgressLevel(level);
  const expertTraining = hasActiveDefinition(cards, BEASTBOUND_SPECIALIZATION_DEFINITION_ID) ? 1 : 0;
  const advancedTraining = hasActiveDefinition(cards, BEASTBOUND_MASTERY_DEFINITION_ID) ? 2 : 0;
  return Math.max(0, Math.floor(progress.level) - Math.floor(progress.joinedAtLevel)) + expertTraining + advancedTraining;
}

/** Tier Achievement Levels at which this Companion gains an Experience. */
export function rangerCompanionExperienceLevels(level: RangerCompanionLevel): number[] {
  const progress = rangerCompanionProgressLevel(level);
  return characterCreationCatalog.tierAchievementLevels.filter(
    (achievement) =>
      achievement > progress.joinedAtLevel && achievement <= progress.level,
  );
}

export function rangerCompanionExperienceLimit(level: RangerCompanionLevel): number {
  return 2 + rangerCompanionExperienceLevels(level).length;
}

/**
 * Keeps the training and Experiences the Level allows, in order. What no
 * longer fits is returned so the caller can save it instead of deleting it.
 */
export function fitRangerCompanion(
  companion: RangerCompanionRecord,
  level: RangerCompanionLevel,
  cards?: RangerCompanionCardContext,
): {
  companion: RangerCompanionRecord;
  removedTraining: RangerCompanionTrainingSelection[];
  hiddenExperiences: RangerCompanionExperienceRecord[];
} {
  const budget = rangerCompanionTrainingBudget(level, cards);
  const experiences = companion.experiences.slice(0, rangerCompanionExperienceLimit(level));
  const hiddenExperiences = companion.experiences.slice(experiences.length);
  const training: RangerCompanionTrainingSelection[] = [];
  const removedTraining: RangerCompanionTrainingSelection[] = [];
  for (const selection of companion.training) {
    if (
      removedTraining.length > 0 ||
      training.length >= budget ||
      (selection.optionId === "intelligent" &&
        !experiences.some((item) => item.id === selection.experienceId))
    )
      removedTraining.push(selection);
    else training.push(selection);
  }
  const maxStress = 3 + training.filter((selection) => selection.optionId === "resilient").length;
  const markedStress = Math.min(companion.markedStress, maxStress);
  return {
    companion: { ...companion, experiences, training, markedStress, available: companion.available && markedStress < maxStress },
    removedTraining,
    hiddenExperiences,
  };
}

/** Extra Experiences are ordered, with stable IDs for Intelligent targets. */
export function setRangerCompanionExperience(
  companion: RangerCompanionRecord,
  level: RangerCompanionLevel,
  index: number,
  name: string,
): RangerCompanionRecord {
  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= rangerCompanionExperienceLimit(level)
  )
    throw new RangerCompanionError("invalid-ranger-companion");
  const experiences = companion.experiences.map((item) => ({ ...item }));
  if (!name.trim() && index >= 2) {
    const removed = experiences[index];
    if (
      removed &&
      companion.training.some(
        (selection) =>
          selection.optionId === "intelligent" &&
          selection.experienceId === removed.id,
      )
    )
      throw new RangerCompanionError("companion-experience-in-use");
    experiences.splice(index, 1);
  } else {
    while (experiences.length <= index) {
      let id = `companion-experience-${experiences.length + 1}`;
      while (experiences.some((item) => item.id === id)) id += "-new";
      experiences.push({ id, name: "" });
    }
    experiences[index] = { ...experiences[index], name };
  }
  return { ...companion, experiences };
}

export function createRangerCompanion(): RangerCompanionRecord {
  return {
    name: "",
    type: "",
    attackDescription: "",
    attackType: "physical",
    experiences: [
      { id: "companion-experience-1", name: "" },
      { id: "companion-experience-2", name: "" },
    ],
    training: [],
    markedStress: 0,
    available: true,
    creatureComfortUsed: false,
  };
}

export function isRangerCompanionTrainingId(value: unknown): value is RangerCompanionTrainingId {
  return typeof value === "string" && RANGER_COMPANION_TRAINING_IDS.includes(value as RangerCompanionTrainingId);
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function selectionOptionId(selection: RangerCompanionTrainingSelection): RangerCompanionTrainingId {
  return selection.optionId;
}

function countTraining(companion: RangerCompanionRecord, optionId: RangerCompanionTrainingId): number {
  return companion.training.filter((selection) => selectionOptionId(selection) === optionId).length;
}

function assertTrainingSelection(
  value: unknown,
  experienceIds: ReadonlySet<string>,
): asserts value is RangerCompanionTrainingSelection {
  if (!isRecord(value) || !isRangerCompanionTrainingId(value.optionId)) {
    throw new RangerCompanionError("invalid-ranger-companion");
  }
  const definition = RANGER_COMPANION_TRAINING[value.optionId];
  if (definition.selection === "experience") {
    if (Object.keys(value).some((key) => key !== "optionId" && key !== "experienceId") || typeof value.experienceId !== "string" || !experienceIds.has(value.experienceId)) {
      throw new RangerCompanionError("invalid-ranger-companion");
    }
  } else if (definition.selection === "vicious-branch") {
    if (Object.keys(value).some((key) => key !== "optionId" && key !== "branch") || (value.branch !== "damage" && value.branch !== "range")) {
      throw new RangerCompanionError("invalid-ranger-companion");
    }
  } else if (Object.keys(value).some((key) => key !== "optionId")) {
    throw new RangerCompanionError("invalid-ranger-companion");
  }
}

export function assertValidRangerCompanion(
  companion: RangerCompanionRecord,
  level: RangerCompanionLevel,
  cards?: RangerCompanionCardContext,
): void {
  const allowedKeys = new Set<string>(COMPANION_KEYS);
  if (
    !isRecord(companion) ||
    typeof companion.name !== "string" ||
    typeof companion.type !== "string" ||
    typeof companion.attackDescription !== "string" ||
    (companion.attackType !== "physical" && companion.attackType !== "magic") ||
    !Array.isArray(companion.experiences) || companion.experiences.length < 2 || companion.experiences.length > rangerCompanionExperienceLimit(level) ||
    !Array.isArray(companion.training) ||
    !Number.isInteger(companion.markedStress) || companion.markedStress < 0 ||
    typeof companion.available !== "boolean" ||
    typeof companion.creatureComfortUsed !== "boolean" ||
    Object.keys(companion).some((key) => !allowedKeys.has(key))
  ) throw new RangerCompanionError("invalid-ranger-companion");

  const experienceIds = new Set<string>();
  for (const experience of companion.experiences) {
    if (!isRecord(experience) || Object.keys(experience).some((key) => key !== "id" && key !== "name") || typeof experience.id !== "string" || !experience.id || typeof experience.name !== "string" || experienceIds.has(experience.id)) {
      throw new RangerCompanionError("invalid-ranger-companion");
    }
    experienceIds.add(experience.id);
  }
  for (const selection of companion.training) assertTrainingSelection(selection, experienceIds);
  if (companion.training.length > rangerCompanionTrainingBudget(level, cards)) {
    throw new RangerCompanionError("invalid-ranger-companion");
  }
  for (const optionId of RANGER_COMPANION_TRAINING_IDS) {
    if (countTraining(companion, optionId) > RANGER_COMPANION_TRAINING[optionId].maximum) {
      throw new RangerCompanionError("invalid-ranger-companion");
    }
  }
  const maxStress = 3 + countTraining(companion, "resilient");
  // A Companion with all its Stress marked is out of the scene. One that is
  // out may hold less: its Stress clears with its owner's downtime move, and
  // it still returns only at the next Long Rest.
  if (companion.markedStress > maxStress || (companion.available && companion.markedStress >= maxStress)) {
    throw new RangerCompanionError("invalid-ranger-companion");
  }
}

/** The damage dice a Companion can have, smallest first. */
export const DAMAGE_DIE_STEPS: readonly RangerCompanionDamageDie[] = [6, 8, 10, 12];
const RANGE_STEPS: RangerCompanionAttackRange[] = ["Melee", "Very Close", "Close", "Far"];

export function resolveRangerCompanion(
  companion: RangerCompanionRecord,
  level: RangerCompanionLevel,
  cards?: RangerCompanionCardContext,
): ResolvedRangerCompanion {
  assertValidRangerCompanion(companion, level, cards);
  const damageSteps = companion.training.filter(
    (selection) => selection.optionId === "vicious" && selection.branch === "damage",
  ).length;
  const rangeSteps = companion.training.filter(
    (selection) => selection.optionId === "vicious" && selection.branch === "range",
  ).length;
  return {
    ...companion,
    experiences: companion.experiences.map((experience) => ({
      ...experience,
      modifier: 2 + companion.training.filter(
        (selection) => selection.optionId === "intelligent" && selection.experienceId === experience.id,
      ).length,
      source: RANGER_COMPANION_SOURCE_REF,
    })),
    evasion: 10 + countTraining(companion, "aware") * 2,
    maxStress: 3 + countTraining(companion, "resilient"),
    attack: {
      range: RANGE_STEPS[Math.min(rangeSteps, RANGE_STEPS.length - 1)],
      damageDie: DAMAGE_DIE_STEPS[Math.min(damageSteps, DAMAGE_DIE_STEPS.length - 1)],
      type: companion.attackType,
    },
    trainingBudget: rangerCompanionTrainingBudget(level, cards),
    experienceLimit: rangerCompanionExperienceLimit(level),
    joinedAtLevel: rangerCompanionProgressLevel(level).joinedAtLevel,
    sourceRef: RANGER_COMPANION_SOURCE_REF,
  };
}

export function rangerCompanionModifiers(companion: ResolvedRangerCompanion): PlayerStatModifier[] {
  return companion.training.some((selection) => selection.optionId === "light-in-the-dark")
    ? [{
        id: "ranger-companion:light-in-the-dark",
        stat: "maxHope",
        operation: "add",
        value: 1,
        active: true,
        source: {
          id: RANGER_COMPANION_DEFINITION_ID,
          type: "companion",
          label: "Light in the Dark",
          definitionId: RANGER_COMPANION_DEFINITION_ID,
        },
      }]
    : [];
}

export function markRangerCompanionStress(
  companion: RangerCompanionRecord,
  level: RangerCompanionLevel,
  cards?: RangerCompanionCardContext,
): RangerCompanionRecord {
  const resolved = resolveRangerCompanion(companion, level, cards);
  if (!resolved.available) throw new RangerCompanionError("companion-unavailable");
  const markedStress = resolved.markedStress + 1;
  return { ...companion, markedStress, available: markedStress < resolved.maxStress };
}

export function clearRangerCompanionStress(companion: RangerCompanionRecord, amount: number): RangerCompanionRecord {
  if (!Number.isInteger(amount) || amount < 0) throw new RangerCompanionError("invalid-ranger-companion");
  const markedStress = Math.max(0, companion.markedStress - amount);
  return { ...companion, markedStress, available: true };
}

/**
 * Stress the Companion clears along with its owner's downtime move. It does
 * not bring an unavailable Companion back: per the SRD it stays out "until the
 * start of your next long rest". Availability is changed only by that Long
 * Rest and by the player's own correction.
 */
export function clearRangerCompanionDowntimeStress(companion: RangerCompanionRecord, amount: number): RangerCompanionRecord {
  if (!Number.isInteger(amount) || amount < 0) throw new RangerCompanionError("invalid-ranger-companion");
  return { ...companion, markedStress: Math.max(0, companion.markedStress - amount) };
}

/** The start of a Long Rest: an unavailable Companion returns with 1 Stress cleared. */
export function returnRangerCompanionForLongRest(companion: RangerCompanionRecord): RangerCompanionRecord {
  return companion.available ? companion : clearRangerCompanionStress(companion, 1);
}

export function completeRangerCompanionLongRest(companion: RangerCompanionRecord): RangerCompanionRecord {
  const returned = returnRangerCompanionForLongRest(companion);
  return { ...returned, creatureComfortUsed: false };
}

export function completeRangerCompanionRest(
  companion: RangerCompanionRecord,
  kind: "short" | "long",
): RangerCompanionRecord {
  return kind === "long"
    ? completeRangerCompanionLongRest(companion)
    : { ...companion, creatureComfortUsed: false };
}

export interface RangerCompanionActionResult {
  character: PlayerCharacterSheet;
  companion: RangerCompanionRecord;
  rollRequests: CardRollRequest[];
  /** Limited uses of cards this action spends; the caller marks them. */
  cardUses?: ReadonlyArray<{ definitionId: string; featureId: string; stateId: string }>;
  guidance: string[];
}

/** Reminders an action returns; the interface shows them in its language. */
export const RANGER_COMPANION_GUIDANCE = {
  bonded:
    "Apply Companion Stress and any successful recovery manually with the shared correctable sheet controls.",
  loyalFriend:
    "Only the confirmed absorber marks; the redirected final blow and its narration stay with the player and GM.",
} as const;

export type RangerCompanionAction =
  | "command"
  | "attack"
  | "attack-damage"
  | "take-damage"
  | "downtime-clear-stress"
  | "creature-comfort-hope"
  | "creature-comfort-stress"
  | "bonded"
  | "loyal-friend";

export interface ExecuteRangerCompanionActionInput {
  character: PlayerCharacterSheet;
  companion: RangerCompanionRecord;
  action: RangerCompanionAction;
  experienceId?: string;
  spendHopeForExperience?: boolean;
  useArmored?: boolean;
  amount?: number;
  requestId?: string;
  resolvedStats?: ResolvedPlayerStats;
  /** Active bonuses to Proficiency for damage only, which cards declare. */
  damageProficiencyBonus?: number;
  absorb?: "owner-hp" | "companion-stress";
  /** Whether Loyal Friend's use is spent, read from its card by the caller. */
  loyalFriendUsed?: boolean;
  spellcastTrait?: PlayerTraitKey;
  /** The Spellcast source picked for this roll, when the caller already knows it. */
  spellcastSourceId?: string;
  cards?: RangerCompanionCardContext;
  /** Level at which the Companion joined; omitted for a Ranger's own Companion. */
  joinedAtLevel?: number;
}

function source(actionId: RangerCompanionAction, mechanicId: string = actionId): CardRuntimeSource {
  return {
    instanceId: RANGER_COMPANION_DEFINITION_ID,
    definitionId: RANGER_COMPANION_DEFINITION_ID,
    featureId: "companion",
    actionId,
    mechanicId,
  };
}

function requestId(input: ExecuteRangerCompanionActionInput): string {
  return input.requestId ?? `${input.character.id}:${RANGER_COMPANION_DEFINITION_ID}:${input.action}`;
}

function dualityRoll(
  input: ExecuteRangerCompanionActionInput,
  modifier: number,
  spellcastSources: SpellcastSourceChoice[],
  selectedSpellcastSource: SpellcastSourceChoice | undefined,
  modifierSources: CardPassiveMechanicSource[],
): CardRollRequest {
  return {
    id: requestId(input),
    characterId: input.character.id,
    rollType: input.action === "attack" ? "attack" : "spellcast",
    trait: selectedSpellcastSource?.trait ?? "spellcast",
    dice: [{ sides: 12, tone: "hope" }, { sides: 12, tone: "fear" }],
    modifier,
    modifierSources: modifierSources.length > 0 ? modifierSources : undefined,
    source: source(input.action, "duality-roll"),
    spellcastSources,
    selectedSpellcastSource,
  };
}

function applyResource(
  character: PlayerCharacterSheet,
  resource: "hope" | "stress" | "hp" | "armorSlots",
  operation: "spend" | "gain" | "mark" | "clear",
  amount: number,
  stats: ResolvedPlayerStats,
): PlayerCharacterSheet {
  try {
    return applyPlayerResourceChange(character, resource, operation, amount, stats);
  } catch (error) {
    if (error instanceof PlayerResourceError) throw new RangerCompanionError(error.code);
    throw error;
  }
}

export function executeRangerCompanionAction(input: ExecuteRangerCompanionActionInput): RangerCompanionActionResult {
  const level: RangerCompanionProgressLevel = {
    level: input.character.baseStats.level,
    joinedAtLevel: input.joinedAtLevel ?? 1,
  };
  const resolved = resolveRangerCompanion(input.companion, level, input.cards);
  const stats = input.resolvedStats ?? resolvePlayerCharacterStats(input.character);
  const result = (character: PlayerCharacterSheet, companion: RangerCompanionRecord, rollRequests: CardRollRequest[] = [], guidance: string[] = []): RangerCompanionActionResult => ({ character, companion, rollRequests, guidance });

  if (input.action === "take-damage") {
    if (!resolved.available) throw new RangerCompanionError("companion-unavailable");
    if (input.useArmored) {
      if (!resolved.training.some((selection) => selection.optionId === "armored")) throw new RangerCompanionError("companion-training-required");
      return result(applyResource(input.character, "armorSlots", "mark", 1, stats), input.companion);
    }
    return result(input.character, markRangerCompanionStress(input.companion, level, input.cards));
  }

  if (input.action === "downtime-clear-stress") {
    const requested = input.amount ?? 0;
    if (!Number.isInteger(requested) || requested < 0) throw new RangerCompanionError("invalid-ranger-companion");
    const character = applyResource(input.character, "stress", "clear", requested, stats);
    // Both clear the number of the move, each bounded by their own marks.
    return result(character, clearRangerCompanionDowntimeStress(input.companion, requested));
  }

  if (!resolved.available) throw new RangerCompanionError("companion-unavailable");
  const hasTraining = (optionId: RangerCompanionTrainingId) =>
    resolved.training.some((selection) => selection.optionId === optionId);

  if (input.action === "loyal-friend") {
    if (!hasActiveDefinition(input.cards, BEASTBOUND_MASTERY_DEFINITION_ID)) {
      throw new RangerCompanionError("companion-training-required");
    }
    if (input.loyalFriendUsed) throw new RangerCompanionError("companion-action-used");
    if (input.absorb !== "owner-hp" && input.absorb !== "companion-stress") {
      throw new RangerCompanionError("invalid-ranger-companion");
    }
    const guidance = [
      RANGER_COMPANION_GUIDANCE.loyalFriend,
    ];
    // The use is the Mastery card's own mark: the caller marks it there.
    if (input.absorb === "owner-hp") {
      return {
        ...result(applyResource(input.character, "hp", "mark", 1, stats), input.companion, [], guidance),
        cardUses: [LOYAL_FRIEND_USE],
      };
    }
    return {
      ...result(input.character, markRangerCompanionStress(input.companion, level, input.cards), [], guidance),
      cardUses: [LOYAL_FRIEND_USE],
    };
  }

  if (input.action === "command" || input.action === "attack") {
    let character = input.character;
    // The Companion's roll is a Spellcast Roll: with several Foundations the
    // dice interface asks which one, as it does for a spell.
    const spellcastSources = resolveSpellcastSourceChoices(character, stats, character.spellcastTraits);
    if (spellcastSources.length === 0) throw new RangerCompanionError("companion-no-spellcast-trait");
    const picked = pickSpellcastSource(spellcastSources, {
      sourceId: input.spellcastSourceId,
      trait: input.spellcastTrait,
    });
    if (picked.invalid) throw new RangerCompanionError("invalid-ranger-companion");
    // A Spellcast Roll; the Attack is a Spellcast Roll (Attack). The companion
    // gains what applies to its owner, so both go through the shared rule.
    const bonus = dualityRollBonus(stats, {
      attack: input.action === "attack",
      spellcast: true,
    });
    let modifier = (picked.selected?.value ?? 0) + bonus.total;
    const modifierSources: CardPassiveMechanicSource[] = bonus.parts.flatMap((part) => {
      const { definitionId, featureId, mechanicId } = part.source;
      return definitionId && featureId && mechanicId
        ? [{ instanceId: part.source.id, definitionId, featureId, mechanicId }]
        : [];
    });
    if (input.spendHopeForExperience) {
      const experience = resolved.experiences.find((candidate) => candidate.id === input.experienceId);
      if (!experience) throw new RangerCompanionError("invalid-ranger-companion");
      character = applyResource(character, "hope", "spend", 1, stats);
      modifier += experience.modifier;
    }
    return result(character, input.companion, [dualityRoll(input, modifier, spellcastSources, picked.selected, modifierSources)]);
  }

  if (input.action === "attack-damage") {
    // "Their damage roll uses your Proficiency and their damage die", with
    // what applies to the owner's own damage: a Damage Roll like a weapon's.
    const proficiency = Math.max(
      0,
      Math.floor(stats.proficiency.value) + (input.damageProficiencyBonus ?? 0),
    );
    const damageType = /phy/i.test(resolved.attack.type) ? "physical" : "magic";
    return result(input.character, input.companion, [{
      id: requestId(input),
      characterId: input.character.id,
      rollType: "damage",
      dice: Array.from({ length: proficiency }, () => ({ sides: resolved.attack.damageDie, tone: "damage" as const })),
      modifier: damageRollBonus(stats, damageType).total,
      damageType,
      source: source(input.action, "damage-roll"),
    }]);
  }

  if (input.action === "creature-comfort-hope" || input.action === "creature-comfort-stress") {
    if (!hasTraining("creature-comfort")) throw new RangerCompanionError("companion-training-required");
    if (resolved.creatureComfortUsed) throw new RangerCompanionError("companion-action-used");
    if (input.action === "creature-comfort-hope") {
      return result(applyResource(input.character, "hope", "gain", 1, stats), { ...input.companion, creatureComfortUsed: true });
    }
    return result(
      applyResource(input.character, "stress", "clear", 1, stats),
      { ...clearRangerCompanionStress(input.companion, 1), creatureComfortUsed: true },
    );
  }

  if (input.action === "bonded") {
    if (!hasTraining("bonded")) throw new RangerCompanionError("companion-training-required");
    const unmarkedStress = resolved.maxStress - resolved.markedStress;
    if (unmarkedStress < 1) throw new RangerCompanionError("companion-bonded-unavailable");
    return result(input.character, input.companion, [{
      id: requestId(input),
      characterId: input.character.id,
      rollType: "feature",
      dice: Array.from({ length: unmarkedStress }, () => ({ sides: 6, tone: "neutral" as const })),
      modifier: 0,
      source: source("bonded", "bonded-roll"),
    }], [RANGER_COMPANION_GUIDANCE.bonded]);
  }

  throw new RangerCompanionError("invalid-ranger-companion");
}

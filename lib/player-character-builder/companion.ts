import {
  PLAYER_CHARACTER_MAX_LEVEL,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record-types";
import {
  BEASTBOUND_FOUNDATION_DEFINITION_ID,
  BEASTBOUND_SPECIALIZATION_DEFINITION_ID,
  BEASTBOUND_MASTERY_DEFINITION_ID,
  fitRangerCompanion,
  rangerCompanionExperienceLevels,
  type RangerCompanionProgressLevel,
  type RangerCompanionRecord,
} from "@/lib/ranger-companion";

function ownsFoundation(
  record: PlayerCharacterRecord,
  instanceId: string | null,
): boolean {
  return Boolean(
    instanceId &&
    record.cards.some(
      (card) =>
        card.id === instanceId &&
        card.definitionId === BEASTBOUND_FOUNDATION_DEFINITION_ID &&
        card.location.kind === "always",
    ),
  );
}

/**
 * Level at which the Companion joined: 1 for a Ranger's own Beastbound
 * Foundation, the Advancement's Level for one taken through Multiclass, and
 * null without an active Beastbound source.
 */
export function companionJoinLevel(
  record: PlayerCharacterRecord,
): number | null {
  const primaryClass = record.cards.find(
    (card) => card.id === record.creation.classCardInstanceId,
  );
  if (
    primaryClass?.definitionId === "class.ranger" &&
    ownsFoundation(record, record.creation.foundationCardInstanceId)
  )
    return 1;
  const entry = record.progression.levels.find((level) =>
    level.advancements.some((advancement) => {
      if (advancement?.kind !== "multiclass") return false;
      const multiclass = record.cards.find(
        (card) => card.id === advancement.classCardInstanceId,
      );
      return (
        multiclass?.definitionId === "class.ranger" &&
        (advancement.domain === "Bone" || advancement.domain === "Sage") &&
        ownsFoundation(record, advancement.foundationCardInstanceId)
      );
    }),
  );
  return entry?.level ?? null;
}

export function hasBeastboundCompanion(record: PlayerCharacterRecord): boolean {
  return companionJoinLevel(record) !== null;
}

/**
 * The Level the Companion rules need. A stored Companion without an active
 * source is not projected, so it is left unconstrained by a joining Level and
 * never blocks the correction that orphaned it.
 */
export function companionLevel(
  record: PlayerCharacterRecord,
): RangerCompanionProgressLevel {
  return { level: record.level, joinedAtLevel: companionJoinLevel(record) ?? 1 };
}

/**
 * Fits an active Companion to its allowance. Progress that no longer fits is
 * saved with the hidden Levels instead of being deleted.
 */
export function reconcileCompanionProgress(
  record: PlayerCharacterRecord,
): PlayerCharacterRecord {
  if (!record.companion || companionJoinLevel(record) === null) return record;
  const fitted = fitRangerCompanion(
    record.companion,
    companionLevel(record),
    record.cards,
  );
  if (!fitted.removedTraining.length && !fitted.hiddenExperiences.length)
    return record;
  return {
    ...record,
    companion: fitted.companion,
    dormantProgression: {
      ...record.dormantProgression,
      companionTraining: [
        ...fitted.removedTraining,
        ...record.dormantProgression.companionTraining,
      ],
      companionExperiences: [
        ...fitted.hiddenExperiences,
        ...record.dormantProgression.companionExperiences,
      ],
    },
  };
}

export function companionCreationProgress(
  companion: RangerCompanionRecord | null,
): { filled: number; total: 5; complete: boolean } {
  const textValues = [
    companion?.name,
    companion?.type,
    companion?.experiences[0]?.name,
    companion?.experiences[1]?.name,
    companion?.attackDescription,
  ];
  const filled = textValues.filter((value) => Boolean(value?.trim())).length;
  return {
    filled,
    total: 5,
    complete:
      filled === 5 &&
      (companion?.attackType === "physical" ||
        companion?.attackType === "magic"),
  };
}

/**
 * Ordered training positions include bonus choices at their acquisition Level.
 * Levels up to the one at which the Companion joined train nothing.
 */
export function companionTrainingRequirements(
  record: PlayerCharacterRecord,
  level: number,
) {
  const joinedAtLevel = companionJoinLevel(record);
  let index = 0;
  const requirements: { id: string; index: number }[] = [];
  if (joinedAtLevel === null) return requirements;
  for (const entry of record.progression.levels) {
    if (entry.level > level) break;
    if (entry.level <= joinedAtLevel) continue;
    if (entry.level === level)
      requirements.push({ id: "companion-training", index });
    index++;
    let bonusIndex = 0;
    for (const selection of entry.advancements) {
      if (selection?.kind !== "subclass") continue;
      const id = record.cards.find(
        (card) => card.id === selection.cardInstanceId,
      )?.definitionId;
      const count =
        id === BEASTBOUND_SPECIALIZATION_DEFINITION_ID
          ? 1
          : id === BEASTBOUND_MASTERY_DEFINITION_ID
            ? 2
            : 0;
      for (let i = 0; i < count; i++) {
        if (entry.level === level)
          requirements.push({
            id: `companion-bonus-training.${bonusIndex++}`,
            index,
          });
        index++;
      }
    }
  }
  return requirements;
}

/** Position of the Experience this Companion gains at the Level, if any. */
export function companionExperienceIndex(
  record: PlayerCharacterRecord,
  level: number,
): number | null {
  const joinedAtLevel = companionJoinLevel(record);
  if (joinedAtLevel === null) return null;
  const index = rangerCompanionExperienceLevels({
    level: PLAYER_CHARACTER_MAX_LEVEL,
    joinedAtLevel,
  }).indexOf(level);
  return index < 0 ? null : index + 2;
}

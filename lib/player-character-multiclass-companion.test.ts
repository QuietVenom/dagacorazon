import { describe, expect, it } from "vitest";
import {
  clearProgressionAdvancement,
  selectFoundation,
  selectMulticlassClass,
  selectMulticlassDomain,
  selectMulticlassFoundation,
  selectPrimaryClass,
  selectSubclassAdvancement,
  setCharacterLevel,
  startMulticlassAdvancement,
} from "@/lib/player-character-builder";
import {
  companionExperienceIndex,
  companionJoinLevel,
  companionLevel,
  companionTrainingRequirements,
} from "@/lib/player-character-builder/companion";
import { assessPlayerCharacter } from "@/lib/player-character-assessment";
import { migratePlayerCharacterRecord } from "@/lib/player-character-migration";
import { createEmptyPlayerCharacterRecord } from "@/lib/player-character-record";
import type { PlayerCharacterRecord } from "@/lib/player-character-record-types";
import { validatePlayerCharacterRecord } from "@/lib/player-character-record-validation";
import {
  createRangerCompanion,
  rangerCompanionExperienceLimit,
  rangerCompanionTrainingBudget,
  setRangerCompanionExperience,
  type RangerCompanionTrainingSelection,
} from "@/lib/ranger-companion";

const TRAINING: RangerCompanionTrainingSelection[] = [
  { optionId: "armored" },
  { optionId: "light-in-the-dark" },
  { optionId: "resilient" },
  { optionId: "bonded" },
  { optionId: "creature-comfort" },
];

function multiclassBeastbound(
  record: PlayerCharacterRecord,
  level: number,
  sourceTier: 3 | 4,
): PlayerCharacterRecord {
  const input = { level, slot: 0 as const, sourceTier };
  let next = startMulticlassAdvancement(record, input);
  next = selectMulticlassClass(next, { ...input, definitionId: "class.ranger" });
  next = selectMulticlassDomain(next, { ...input, domain: "Sage" });
  return selectMulticlassFoundation(next, {
    ...input,
    definitionId: "subclass.ranger.beastbound.foundation",
  });
}

/** A Seraph who takes a Beastbound Multiclass at Level 5. */
function seraphWithCompanion(level: number): PlayerCharacterRecord {
  let record = selectPrimaryClass(
    createEmptyPlayerCharacterRecord({}),
    "class.seraph",
  );
  record = selectFoundation(record, "subclass.seraph.winged-sentinel.foundation");
  record = multiclassBeastbound(setCharacterLevel(record, 5), 5, 3);
  record = { ...record, companion: createRangerCompanion() };
  return setCharacterLevel(validatePlayerCharacterRecord(record), level);
}

const companionNodes = (record: PlayerCharacterRecord) =>
  assessPlayerCharacter(record)
    .nodes.flatMap(function flatten(node): { id: string }[] {
      return [node, ...(node.children?.flatMap(flatten) ?? [])];
    })
    .map((node) => node.id)
    .filter((id) => /^level:\d+\.companion-/.test(id));

describe("Companion gained through Multiclass", () => {
  it("joins at the Multiclass Level with no training and two Experiences", () => {
    const record = seraphWithCompanion(5);
    expect(companionJoinLevel(record)).toBe(5);
    expect(rangerCompanionTrainingBudget(companionLevel(record))).toBe(0);
    expect(rangerCompanionExperienceLimit(companionLevel(record))).toBe(2);
    for (const level of [2, 3, 4, 5]) {
      expect(companionTrainingRequirements(record, level)).toEqual([]);
      expect(companionExperienceIndex(record, level)).toBeNull();
    }
    expect(companionNodes(record)).toEqual([]);
  });

  it("trains on each later Level and gains its third Experience at Level 8", () => {
    const record = seraphWithCompanion(10);
    expect(rangerCompanionTrainingBudget(companionLevel(record))).toBe(5);
    expect(rangerCompanionExperienceLimit(companionLevel(record))).toBe(3);
    expect(
      [6, 7, 8, 9, 10].map(
        (level) => companionTrainingRequirements(record, level)[0],
      ),
    ).toEqual([
      { id: "companion-training", index: 0 },
      { id: "companion-training", index: 1 },
      { id: "companion-training", index: 2 },
      { id: "companion-training", index: 3 },
      { id: "companion-training", index: 4 },
    ]);
    expect(companionExperienceIndex(record, 8)).toBe(2);
    expect(companionNodes(record)).toEqual([
      "level:6.companion-training",
      "level:7.companion-training",
      "level:8.companion-training",
      "level:8.companion-experience",
      "level:9.companion-training",
      "level:10.companion-training",
    ]);
  });

  it("rejects progress beyond the allowance", () => {
    const record = seraphWithCompanion(6);
    const companion = record.companion!;
    expect(() =>
      validatePlayerCharacterRecord({
        ...record,
        companion: { ...companion, training: TRAINING.slice(0, 2) },
      }),
    ).toThrow();
    expect(() =>
      setRangerCompanionExperience(companion, companionLevel(record), 2, "Scout"),
    ).toThrow("invalid-ranger-companion");
    expect(
      validatePlayerCharacterRecord({
        ...record,
        companion: { ...companion, training: TRAINING.slice(0, 1) },
      }).companion?.training,
    ).toHaveLength(1);
  });

  it("adds Expert Training's option at the Level where the upgrade is taken", () => {
    const record = seraphWithCompanion(10);
    // Multiclass and the subclass upgrade exclude each other within a Tier.
    expect(() =>
      selectSubclassAdvancement(record, {
        level: 6,
        slot: 0,
        sourceTier: 3,
        definitionId: "subclass.ranger.beastbound.specialization",
      }),
    ).toThrow("subclass-multiclass-tier-exclusion");

    const upgraded = selectSubclassAdvancement(record, {
      level: 8,
      slot: 0,
      sourceTier: 4,
      definitionId: "subclass.ranger.beastbound.specialization",
    });
    expect(
      rangerCompanionTrainingBudget(companionLevel(upgraded), upgraded.cards),
    ).toBe(6);
    expect(rangerCompanionExperienceLimit(companionLevel(upgraded))).toBe(3);
    expect(companionNodes(upgraded).filter((id) => id.startsWith("level:8."))).toEqual([
      "level:8.companion-training",
      "level:8.companion-bonus-training.0",
      "level:8.companion-experience",
    ]);
  });

  it("leaves a primary Beastbound Ranger unchanged", () => {
    let record = selectPrimaryClass(
      createEmptyPlayerCharacterRecord({}),
      "class.ranger",
    );
    record = selectFoundation(record, "subclass.ranger.beastbound.foundation");
    record = setCharacterLevel(record, 10);
    expect(companionJoinLevel(record)).toBe(1);
    expect(rangerCompanionTrainingBudget(companionLevel(record))).toBe(9);
    expect(rangerCompanionExperienceLimit(companionLevel(record))).toBe(5);
    expect(companionExperienceIndex(record, 2)).toBe(2);
    expect(companionExperienceIndex(record, 8)).toBe(4);
  });
});

describe("Companion progress that no longer fits", () => {
  const trained = () => {
    const record = seraphWithCompanion(10);
    return validatePlayerCharacterRecord({
      ...record,
      companion: {
        ...setRangerCompanionExperience(
          record.companion!,
          companionLevel(record),
          2,
          "Eat or Die",
        ),
        training: TRAINING,
      },
    });
  };

  it("hides everything below the joining Level and restores it", () => {
    const lowered = setCharacterLevel(trained(), 4);
    expect(lowered.companion?.training).toEqual([]);
    expect(lowered.companion?.experiences).toHaveLength(2);
    expect(lowered.dormantProgression.companionTraining).toEqual(TRAINING);

    // Levels below the Multiclass still have no Companion to train.
    const partway = setCharacterLevel(setCharacterLevel(lowered, 3), 4);
    expect(partway.companion?.training).toEqual([]);

    const raised = setCharacterLevel(partway, 10);
    expect(raised.companion?.training).toEqual(TRAINING);
    expect(raised.companion?.experiences.map((item) => item.name)).toEqual([
      "",
      "",
      "Eat or Die",
    ]);
    expect(raised.dormantProgression.companionTraining).toEqual([]);
    expect(raised.dormantProgression.companionExperiences).toEqual([]);
  });

  it("keeps what fits when the Multiclass moves to a later Level", () => {
    const cleared = clearProgressionAdvancement(trained(), 5, 0);
    expect(companionJoinLevel(cleared)).toBeNull();
    expect(cleared.companion?.training).toEqual(TRAINING);

    const moved = multiclassBeastbound(cleared, 8, 4);
    expect(companionJoinLevel(moved)).toBe(8);
    expect(moved.companion?.training).toEqual(TRAINING.slice(0, 2));
    expect(moved.dormantProgression.companionTraining).toEqual(
      TRAINING.slice(2),
    );
    expect(moved.companion?.experiences).toHaveLength(2);
    expect(moved.dormantProgression.companionExperiences).toHaveLength(1);
  });

  it("migrates a version 13 record trained retroactively without losing choices", () => {
    const current = seraphWithCompanion(6);
    const experiences = [
      ...current.companion!.experiences,
      { id: "companion-experience-3", name: "Level 2" },
      { id: "companion-experience-4", name: "Level 5" },
    ];
    const legacy = {
      ...structuredClone(current),
      schemaVersion: 13,
      companion: { ...current.companion!, experiences, training: TRAINING },
    };

    const { record, migrated } = migratePlayerCharacterRecord(legacy);

    expect(migrated).toBe(true);
    expect(record.schemaVersion).toBe(20);
    expect(record.companion?.training).toEqual(TRAINING.slice(0, 1));
    expect(record.companion?.experiences).toHaveLength(2);
    expect(record.dormantProgression.companionTraining).toEqual(
      TRAINING.slice(1),
    );
    expect(record.dormantProgression.companionExperiences).toEqual(
      experiences.slice(2),
    );
  });

  it("migrates a version 13 primary Ranger without change", () => {
    let ranger = selectPrimaryClass(
      createEmptyPlayerCharacterRecord({}),
      "class.ranger",
    );
    ranger = selectFoundation(ranger, "subclass.ranger.beastbound.foundation");
    ranger = setCharacterLevel(ranger, 6);
    const companion = { ...createRangerCompanion(), training: TRAINING };
    const legacy = { ...structuredClone(ranger), schemaVersion: 13, companion };

    const { record } = migratePlayerCharacterRecord(legacy);

    expect(record.companion).toEqual(companion);
    expect(record.dormantProgression.companionTraining).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";
import { createCharacterCardInstance } from "@/lib/card-runtime";
import {
  assessPlayerCharacter,
  advancementOptionStatus,
} from "@/lib/player-character-assessment";
import {
  setProgressionAdvancement,
  selectFoundation,
  selectPrimaryClass,
  setCharacterLevel,
  confirmPrimaryClassChange,
} from "@/lib/player-character-builder";
import { companionTrainingRequirements } from "@/lib/player-character-builder/companion";
import {
  createEmptyPlayerCharacterRecord,
  migratePlayerCharacterRecord,
  validatePlayerCharacterRecord,
} from "@/lib/player-character-record";
import {
  assertValidRangerCompanion,
  createRangerCompanion,
  rangerCompanionExperienceLimit,
  resolveRangerCompanion,
  setRangerCompanionExperience,
} from "@/lib/ranger-companion";

function ranger(level: number) {
  let record = selectPrimaryClass(
    createEmptyPlayerCharacterRecord({}),
    "class.ranger",
  );
  record = selectFoundation(record, "subclass.ranger.beastbound.foundation");
  return {
    ...setCharacterLevel(record, level),
    companion: createRangerCompanion(),
  };
}

describe("guided Level choices", () => {
  it.each([2, 3, 5, 8])("counts only player choices at Level %s", (level) => {
    const plain = setCharacterLevel(
      createEmptyPlayerCharacterRecord({}),
      level,
    );
    const tier = [2, 5, 8].includes(level);
    expect(
      assessPlayerCharacter(plain).byScope[`level:${level}`],
    ).toMatchObject({ completed: 0, total: tier ? 4 : 3 });
    expect(
      assessPlayerCharacter(ranger(level)).byScope[`level:${level}`],
    ).toMatchObject({ completed: 0, total: tier ? 6 : 4 });
    expect(rangerCompanionExperienceLimit(level)).toBe(
      2 + [2, 5, 8].filter((value) => value <= level).length,
    );
  });

  it("assigns training positionally and removes requirements without Beastbound", () => {
    const record = ranger(3);
    record.companion.training = [{ optionId: "resilient" }];
    const nodes = assessPlayerCharacter(record).nodes;
    expect(
      nodes.find((node) => node.id === "level:2.companion-training")?.status,
    ).toBe("complete");
    expect(
      nodes.find((node) => node.id === "level:3.companion-training")?.status,
    ).toBe("pending");
    const wayfinder = selectFoundation(
      record,
      "subclass.ranger.wayfinder.foundation",
    );
    expect(
      assessPlayerCharacter(wayfinder).nodes.some((node) =>
        node.id.includes(".companion-"),
      ),
    ).toBe(false);
  });

  it("puts Expert and Advanced Training at the acquisition Levels", () => {
    const record = ranger(8);
    for (const [level, tier] of [
      [5, "specialization"],
      [8, "mastery"],
    ] as const) {
      record.cards.push(
        createCharacterCardInstance({
          id: tier,
          definitionId: `subclass.ranger.beastbound.${tier}`,
          location: { kind: "always" },
        }),
      );
      record.progression.levels[level - 2].advancements[0] = {
        kind: "subclass",
        sourceTier: level === 5 ? 3 : 4,
        cardInstanceId: tier,
      };
    }
    expect(companionTrainingRequirements(record, 5)).toEqual([
      { id: "companion-training", index: 3 },
      { id: "companion-bonus-training.0", index: 4 },
    ]);
    expect(companionTrainingRequirements(record, 8)).toEqual([
      { id: "companion-training", index: 7 },
      { id: "companion-bonus-training.0", index: 8 },
      { id: "companion-bonus-training.1", index: 9 },
    ]);
    record.companion.training = [
      { optionId: "aware" },
      { optionId: "resilient" },
      { optionId: "armored" },
      { optionId: "bonded" },
      { optionId: "vicious", branch: "damage" },
    ];
    const nodes = assessPlayerCharacter(record).nodes;
    expect(
      nodes.find((node) => node.id === "level:5.companion-bonus-training.0")
        ?.status,
    ).toBe("complete");
    expect(
      nodes.find((node) => node.id === "level:6.companion-training")?.status,
    ).toBe("pending");
  });

  it("takes the same multi-slot Advancement in both slots of one Level", () => {
    const hitPoints = { kind: "hitPoints", sourceTier: 2 } as const;
    let record = setProgressionAdvancement(ranger(4), 3, 0, hitPoints);
    record = setProgressionAdvancement(record, 3, 1, hitPoints);
    expect(
      record.progression.levels.find((entry) => entry.level === 3)?.advancements,
    ).toEqual([hitPoints, hitPoints]);
    // Both Tier 2 marks are used: a third is still refused.
    expect(advancementOptionStatus(record, 4, 0, "hitPoints", 2).reason).toBe(
      "limit",
    );
    expect(() => setProgressionAdvancement(record, 4, 0, hitPoints)).toThrow();
  });

  it("reports consumed marks, exclusions, and two-slot availability", () => {
    const record = ranger(5);
    record.progression.levels[0].advancements[0] = {
      kind: "evasion",
      sourceTier: 2,
    };
    expect(advancementOptionStatus(record, 3, 0, "evasion", 2)).toEqual({
      used: 1,
      limit: 1,
      reason: "limit",
    });
    expect(advancementOptionStatus(record, 5, 0, "hitPoints", 2)).toEqual({
      used: 0,
      limit: 2,
      reason: null,
    });
    record.progression.levels[3].advancements[1] = {
      kind: "hitPoints",
      sourceTier: 3,
    };
    expect(advancementOptionStatus(record, 5, 0, "proficiency", 3).reason).toBe(
      "slots",
    );
    expect(advancementOptionStatus(record, 2, 0, "multiclass", 3).reason).toBe(
      "level",
    );
    record.progression.levels[3].advancements[1] = {
      kind: "subclass",
      sourceTier: 3,
      cardInstanceId: null,
    };
    expect(advancementOptionStatus(record, 5, 0, "multiclass", 3).reason).toBe(
      "excluded",
    );
  });
});

describe("Companion Experiences", () => {
  it("adds and renames at +2, bounds by Level, and protects Intelligent targets", () => {
    const original = createRangerCompanion();
    const added = setRangerCompanionExperience(original, 2, 2, "Vigilant");
    expect(original.experiences).toHaveLength(2);
    expect(resolveRangerCompanion(added, 2).experiences[2].modifier).toBe(2);
    const renamed = setRangerCompanionExperience(added, 2, 2, "Scout");
    expect(renamed.experiences[2]).toEqual({
      ...added.experiences[2],
      name: "Scout",
    });
    expect(() =>
      setRangerCompanionExperience(renamed, 4, 3, "Too many"),
    ).toThrow();
    expect(() => assertValidRangerCompanion(renamed, 1)).toThrow();
    renamed.training.push({
      optionId: "intelligent",
      experienceId: renamed.experiences[2].id,
    });
    expect(() => setRangerCompanionExperience(renamed, 2, 2, "")).toThrow(
      "companion-experience-in-use",
    );
    renamed.training = [];
    expect(
      setRangerCompanionExperience(renamed, 2, 2, "").experiences,
    ).toHaveLength(2);
  });

  it("tracks named Experiences by position, including a later choice made first", () => {
    const record = ranger(8);
    record.companion = setRangerCompanionExperience(
      record.companion,
      8,
      4,
      "Scout",
    );
    const nodes = assessPlayerCharacter(record).nodes;
    expect(
      nodes.find((node) => node.id === "level:8.companion-experience")?.status,
    ).toBe("complete");
    expect(
      nodes.find((node) => node.id === "level:5.companion-experience")?.status,
    ).toBe("pending");
  });

  it("round trips Experiences and their Intelligent selections through lower Levels", () => {
    const record = ranger(5);
    record.companion = setRangerCompanionExperience(
      record.companion,
      5,
      2,
      "Vigilant",
    );
    record.companion = setRangerCompanionExperience(
      record.companion,
      5,
      3,
      "Guardian",
    );
    record.companion.training = [
      {
        optionId: "intelligent",
        experienceId: record.companion.experiences[3].id,
      },
      { optionId: "resilient" },
    ];
    const lower = setCharacterLevel(record, 4);
    expect(lower.companion?.experiences).toHaveLength(3);
    expect(lower.companion?.training).toHaveLength(0);
    expect(lower.dormantProgression.companionExperiences[0].name).toBe(
      "Guardian",
    );
    const one = setCharacterLevel(lower, 1);
    expect(
      one.dormantProgression.companionExperiences.map((item) => item.name),
    ).toEqual(["Vigilant", "Guardian"]);
    const restored = setCharacterLevel(setCharacterLevel(one, 4), 5);
    expect(restored.companion).toEqual(record.companion);
    expect(restored.dormantProgression.companionExperiences).toEqual([]);
    expect(restored.dormantProgression.companionTraining).toEqual([]);
    expect(
      confirmPrimaryClassChange(restored, "class.bard").companion?.experiences,
    ).toHaveLength(2);
  });

  it("migrates version 11 losslessly and validates hidden Experience shapes", () => {
    const record = ranger(5);
    const { companionExperiences: removed, ...dormantProgression } =
      record.dormantProgression;
    expect(removed).toEqual([]);
    const legacy = { ...record, schemaVersion: 11, dormantProgression };
    expect(migratePlayerCharacterRecord(legacy).record).toEqual(record);
    expect(legacy.schemaVersion).toBe(11);
    expect(() =>
      validatePlayerCharacterRecord({
        ...record,
        dormantProgression: {
          ...record.dormantProgression,
          companionExperiences: [{ id: 42, name: "Bad" }],
        },
      }),
    ).toThrow();
  });
});


describe("Trait marks follow acquisition windows", () => {
  it.each([5, 8])("clears marks at Level %s without refunding source options", (level) => {
    let record = setCharacterLevel(createEmptyPlayerCharacterRecord({}), level);
    record = setProgressionAdvancement(record, 2, 0, {
      kind: "traits", sourceTier: 2, traits: ["agility", "strength"],
    });
    record = setProgressionAdvancement(record, level, 0, {
      kind: "traits", sourceTier: 2, traits: ["agility", "strength"],
    });
    expect(assessPlayerCharacter(record).nodes.find(
      (node) => node.id === `level:${level}.advancement.0`,
    )?.status).toBe("complete");
    expect(advancementOptionStatus(record, level, 1, "traits", 2).used).toBe(2);
  });

  it("rejects increasing the same Traits through two source Tiers in one window", () => {
    let record = setCharacterLevel(createEmptyPlayerCharacterRecord({}), 6);
    record = setProgressionAdvancement(record, 5, 0, {
      kind: "traits", sourceTier: 2, traits: ["agility", "strength"],
    });
    const before = structuredClone(record);
    expect(() => setProgressionAdvancement(record, 6, 0, {
      kind: "traits", sourceTier: 3, traits: ["agility", "strength"],
    })).toThrow("trait-already-marked-in-tier");
    expect(record).toEqual(before);
  });
});

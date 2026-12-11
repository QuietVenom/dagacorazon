import { describe, expect, it } from "vitest";
import { getEligibleBeastforms } from "@/lib/beastform-catalog";
import { getCardDefinition, getCards } from "@/lib/card-catalog";
import {
  resolveCardDiceSize,
  resolveCardStateDie,
  resolvePlayerCharacterStatsWithCards,
} from "@/lib/card-runtime";
import {
  advancementMarks,
  characterCreationCatalog,
} from "@/lib/character-creation-catalog";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import { characterTier } from "@/lib/player-character";
import {
  advancementOptionStatus,
  assessPlayerCharacter,
} from "@/lib/player-character-assessment";
import {
  applyClassEquipmentPreset,
  selectFoundation,
  selectMulticlassClass,
  selectMulticlassDomain,
  selectMulticlassFoundation,
  selectPrimaryClass,
  selectSingleAncestry,
  selectSubclassAdvancement,
  setCharacterLevel,
  setProgressionAdvancement,
  startMulticlassAdvancement,
} from "@/lib/player-character-builder";
import {
  createEmptyPlayerCharacterRecord,
  projectPlayerCharacterRecord,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";

/**
 * Shared Level Up rules for every core class and both of its Subclasses, at the
 * Tier boundaries. Sources: SRD v1.0 core-mechanics/leveling-multiclassing.md
 * and combat-and-attacking.md; per-class rows cite core-materials/classes/*.md.
 */

const context = { equipment: equipmentDefinitions };
const LEVELS = [1, 2, 4, 5, 7, 8, 10] as const;
const CLASS_IDS = [
  "class.bard",
  "class.druid",
  "class.guardian",
  "class.ranger",
  "class.rogue",
  "class.seraph",
  "class.sorcerer",
  "class.warrior",
  "class.wizard",
] as const;

const foundationsOf = (classId: string) =>
  getCards("en", { family: "subclass", classId, tier: "foundation" }).map(
    (card) => card.id,
  );

const BRANCHES = CLASS_IDS.flatMap((classId) =>
  foundationsOf(classId).map((foundationId) => ({ classId, foundationId })),
);

function build(classId: string, foundationId: string, level: number) {
  let record = createEmptyPlayerCharacterRecord({});
  record = selectPrimaryClass(record, classId);
  record = selectFoundation(record, foundationId);
  record = applyClassEquipmentPreset(record, classId);
  return setCharacterLevel(record, level);
}

const stats = (record: PlayerCharacterRecord) => {
  const projected = projectPlayerCharacterRecord(record, "en", context);
  return resolvePlayerCharacterStatsWithCards(
    projected.character,
    projected.cards,
  );
};

const upgradeOf = (foundationId: string, tier: "specialization" | "mastery") =>
  foundationId.replace(/foundation$/, tier);

describe("core class coverage", () => {
  it("covers the nine core classes with two Subclasses each", () => {
    expect(getCards("en", { family: "class" }).map((card) => card.id).sort()).toEqual(
      [...CLASS_IDS].sort(),
    );
    expect(BRANCHES).toHaveLength(18);
  });
});

describe.each(BRANCHES)("$foundationId", ({ classId, foundationId }) => {
  const beastbound = foundationId === "subclass.ranger.beastbound.foundation";
  const preparedGrant = foundationId.includes("school-of-knowledge");

  it.each(LEVELS)("Level %s: Tier, automatic gains, and honest counters", (level) => {
    const record = build(classId, foundationId, level);
    const assessment = assessPlayerCharacter(record, context);
    const achievements = characterCreationCatalog.tierAchievementLevels.filter(
      (candidate) => candidate <= level,
    ).length;

    expect(characterTier(level)).toBe(level === 1 ? 1 : level <= 4 ? 2 : level <= 7 ? 3 : 4);
    // Automatic: +1 Proficiency at 2/5/8; +1 to both thresholds per Level.
    expect(stats(record).proficiency.value).toBe(1 + achievements);
    const base = stats(build(classId, foundationId, 1));
    expect(stats(record).majorThreshold.value - base.majorThreshold.value).toBe(level - 1);
    expect(stats(record).severeThreshold.value - base.severeThreshold.value).toBe(level - 1);

    // Counters hold player choices only.
    for (const entry of record.progression.levels) {
      const achievement = characterCreationCatalog.tierAchievementLevels.includes(entry.level);
      const expected =
        (achievement ? 1 : 0) + 2 + 1 + (beastbound ? 1 + (achievement ? 1 : 0) : 0);
      expect(assessment.byScope[`level:${entry.level}`]).toMatchObject({
        total: expected,
        completed: 0,
      });
    }
    expect(
      assessment.nodes.some((node) => node.id.includes("automatic")),
    ).toBe(false);
    expect(
      assessment.nodes.some((node) => node.id.includes("companion")),
    ).toBe(beastbound);
    expect(
      assessment.nodes.filter((node) => node.id.includes("domain-grant")).length,
    ).toBe(preparedGrant ? 1 : 0);
  });

  it.each(LEVELS.filter((level) => level > 1))(
    "Level %s: Advancement options, costs, and source-Tier limits",
    (level) => {
      const record = build(classId, foundationId, level);
      const tier = characterTier(level);
      for (const kind of ["traits", "hitPoints", "stress", "experiences", "domainCard", "evasion"] as const) {
        for (const sourceTier of [2, 3, 4] as const) {
          const option = advancementOptionStatus(record, level, 0, kind, sourceTier);
          expect(option.limit).toBe(advancementMarks(kind, sourceTier));
          expect(option.reason).toBe(sourceTier > tier ? "level" : null);
        }
      }
      for (const kind of ["subclass", "proficiency", "multiclass"] as const) {
        expect(advancementMarks(kind, 2)).toBe(0);
        const option = advancementOptionStatus(record, level, 0, kind, 3);
        expect(option.limit).toBe(1);
        expect(option.reason).toBe(level < 5 ? "level" : null);
      }
      expect(characterCreationCatalog.advancements.proficiency.slotCost).toBe(2);
      expect(characterCreationCatalog.advancements.multiclass.slotCost).toBe(2);
    },
  );

  it("follows Foundation → Specialization → Mastery in its own branch", () => {
    const record = build(classId, foundationId, 8);
    const other = foundationsOf(classId).find((id) => id !== foundationId)!;
    const before = structuredClone(record);

    expect(() =>
      selectSubclassAdvancement(record, {
        level: 5, slot: 0, sourceTier: 3,
        definitionId: upgradeOf(foundationId, "mastery"),
      }),
    ).toThrow();
    expect(() =>
      selectSubclassAdvancement(record, {
        level: 5, slot: 0, sourceTier: 3,
        definitionId: upgradeOf(other, "specialization"),
      }),
    ).toThrow();
    expect(() =>
      selectSubclassAdvancement(record, {
        level: 4, slot: 0, sourceTier: 2 as never,
        definitionId: upgradeOf(foundationId, "specialization"),
      }),
    ).toThrow();
    expect(record).toEqual(before);

    let upgraded = selectSubclassAdvancement(record, {
      level: 5, slot: 0, sourceTier: 3,
      definitionId: upgradeOf(foundationId, "specialization"),
    });
    upgraded = selectSubclassAdvancement(upgraded, {
      level: 8, slot: 0, sourceTier: 4,
      definitionId: upgradeOf(foundationId, "mastery"),
    });
    const assessment = assessPlayerCharacter(upgraded, context);
    expect(
      assessment.nodes.find((node) => node.id === "level:5.advancement.0")?.status,
    ).toBe("complete");
    expect(
      assessment.nodes.find((node) => node.id === "level:8.advancement.0")?.status,
    ).toBe("complete");
  });

  it("never resolves more than 12 Hit Points or Stress", () => {
    let record = build(classId, foundationId, 10);
    // Giant adds a passive Hit Point, Human a passive Stress slot.
    for (const [ancestry, kind, stat] of [
      ["ancestry.giant", "hitPoints", "maxHp"],
      ["ancestry.human", "stress", "maxStress"],
    ] as const) {
      record = selectSingleAncestry(record, ancestry);
      let rejected = 0;
      for (const [level, sourceTier] of [[2, 2], [3, 2], [5, 3], [6, 3], [8, 4], [9, 4]] as const) {
        try {
          record = setProgressionAdvancement(record, level, 1, { kind, sourceTier });
        } catch (error) {
          expect((error as Error).message).toBe("capacity-limit");
          rejected += 1;
        }
      }
      const value = stats(record)[stat].value;
      expect(value).toBeLessThanOrEqual(12);
      // An Advancement is refused only once the maximum is reached.
      if (rejected > 0) expect(value).toBe(12);
    }
  });
});

describe("class-specific progression", () => {
  const sheet = (classId: string, foundationId: string, level: number) => {
    const projected = projectPlayerCharacterRecord(
      build(classId, foundationId, level),
      "en",
      context,
    );
    return projected.character;
  };
  const feature = (definitionId: string, featureId: string) => {
    const found = getCardDefinition(definitionId)?.features.find(
      (candidate) => candidate.id === featureId,
    );
    if (!found) throw new Error(`missing ${definitionId}#${featureId}`);
    return found;
  };

  it("Bard: the Rally Die is a d6 and becomes a d8 at Level 5", () => {
    const rally = feature("class.bard", "rally").mechanics.find(
      (mechanic) => mechanic.id === "rally-die",
    );
    if (rally?.kind !== "roll" || !rally.dice) throw new Error("missing Rally die");
    const foundation = "subclass.bard.troubadour.foundation";
    expect(resolveCardDiceSize(rally.dice, sheet("class.bard", foundation, 4), [])).toBe(6);
    expect(resolveCardDiceSize(rally.dice, sheet("class.bard", foundation, 5), [])).toBe(8);
  });

  it("Guardian: the Unstoppable Die is a d4 and becomes a d6 at Level 5", () => {
    const die = feature("class.guardian", "unstoppable").states.find(
      (state) => state.id === "unstoppable-die",
    );
    if (die?.kind !== "stepDie") throw new Error("missing Unstoppable die");
    const foundation = "subclass.guardian.stalwart.foundation";
    expect(resolveCardStateDie(die, sheet("class.guardian", foundation, 4), [])).toBe(4);
    expect(resolveCardStateDie(die, sheet("class.guardian", foundation, 5), [])).toBe(6);
  });

  it("Druid: Beastform options open with each Tier", () => {
    const counts = ([1, 2, 3, 4] as const).map(
      (tier) => getEligibleBeastforms(tier).length,
    );
    expect(counts[0]).toBeGreaterThan(0);
    expect(counts[1]).toBeGreaterThan(counts[0]);
    expect(counts[2]).toBeGreaterThan(counts[1]);
    expect(counts[3]).toBeGreaterThan(counts[2]);
    expect(
      getEligibleBeastforms(2).every((form) => form.tier <= 2),
    ).toBe(true);
  });

  it("Rogue: Sneak Attack stays visible manual guidance, not an automatic roll", () => {
    const sneak = feature("class.rogue", "sneak-attack");
    expect(sneak.mechanicalCoverage).toBe("manual");
    expect(sneak.mechanics).toEqual([]);
    expect(sneak.manualReason?.trim()).toBeTruthy();
  });

  it("Seraph: Prayer Dice follow the Spellcast trait", () => {
    const prayer = feature("class.seraph", "prayer-dice").states.find(
      (state) => state.id === "prayer-dice",
    );
    if (prayer?.kind !== "storedResults") throw new Error("missing Prayer Dice");
    expect(prayer.die).toBe(4);
    expect(prayer.capacity).toMatchObject({
      kind: "reference",
      source: "spellcastTrait",
    });
  });

  it("Warrior: Combat Training adds the character's Level", () => {
    const bonus = feature("class.warrior", "combat-training").mechanics.find(
      (mechanic) => mechanic.id === "physical-damage-bonus",
    );
    // Always on, and only for physical damage: the Sheet adds it itself.
    expect(bonus).toMatchObject({
      kind: "statModifier",
      stat: "physicalDamageRolls",
      value: { kind: "reference", source: "level" },
    });
    expect(feature("class.warrior", "combat-training").actions).toEqual([]);
  });

  it("Wizard: only School of Knowledge declares Domain grants, one per tier", () => {
    const granting = getCards("en", { family: "subclass" }).flatMap((card) =>
      (getCardDefinition(card.id)?.features ?? [])
        .filter((candidate) => candidate.domainCardGrants)
        .map((candidate) => `${card.id}#${candidate.id}:${candidate.domainCardGrants}`),
    );
    expect(granting.sort()).toEqual([
      "subclass.wizard.school-of-knowledge.foundation#prepared:1",
      "subclass.wizard.school-of-knowledge.mastery#brilliant:1",
      "subclass.wizard.school-of-knowledge.specialization#accomplished:1",
    ]);
  });
});

/**
 * Every pairing of a first Class branch with a Multiclass branch of another
 * Class (18 × 16). The Sheet's identity names each Subclass by the highest
 * card held on it, and each pairing resolves as a complete Multiclass.
 */
describe("multiclass identity for every pairing", () => {
  const nameOf = (id: string) => getCards("en").find((card) => card.id === id)!.content.name;
  const PAIRS = BRANCHES.flatMap((primary) =>
    BRANCHES.filter((secondary) => secondary.classId !== primary.classId).map(
      (secondary) => ({ primary, secondary }),
    ),
  );
  const multiclass = (
    primary: (typeof BRANCHES)[number],
    secondary: (typeof BRANCHES)[number],
  ) => {
    const at = { level: 5, slot: 0 as const, sourceTier: 3 as const };
    let record = build(primary.classId, primary.foundationId, 8);
    record = startMulticlassAdvancement(record, at);
    record = selectMulticlassClass(record, { ...at, definitionId: secondary.classId });
    const classDefinition = getCardDefinition(secondary.classId);
    if (classDefinition?.family !== "class") throw new Error("not a class");
    record = selectMulticlassDomain(record, { ...at, domain: classDefinition.domains[0] });
    return selectMulticlassFoundation(record, {
      ...at,
      definitionId: secondary.foundationId,
    });
  };

  it("covers 288 pairings", () => {
    expect(PAIRS).toHaveLength(18 * 16);
  });

  it("names the Multiclass by its Foundation, then by its Specialization", () => {
    for (const { primary, secondary } of PAIRS) {
      const label = `${primary.foundationId} + ${secondary.foundationId}`;
      const record = multiclass(primary, secondary);
      const projected = projectPlayerCharacterRecord(record, "en", context);
      expect(
        projected.assessment.nodes.find((node) => node.id === "level:5.advancement.0")?.status,
        label,
      ).toBe("complete");
      expect(projected.character.className, label).toBe(nameOf(primary.classId));
      expect(projected.character.subclass, label).toBe(nameOf(primary.foundationId));
      expect(projected.character.multiclass, label).toEqual([
        {
          className: nameOf(secondary.classId),
          subclass: nameOf(secondary.foundationId),
        },
      ]);

      const upgraded = projectPlayerCharacterRecord(
        selectSubclassAdvancement(record, {
          level: 8, slot: 0, sourceTier: 4,
          definitionId: upgradeOf(secondary.foundationId, "specialization"),
        }),
        "en",
        context,
      );
      expect(
        upgraded.assessment.nodes.find((node) => node.id === "level:8.advancement.0")?.status,
        label,
      ).toBe("complete");
      expect(upgraded.character.subclass, label).toBe(nameOf(primary.foundationId));
      expect(upgraded.character.multiclass, label).toEqual([
        {
          className: nameOf(secondary.classId),
          subclass: nameOf(upgradeOf(secondary.foundationId, "specialization")),
        },
      ]);
    }
  });

  it("names the first Subclass by its own upgrade and leaves the Multiclass alone", () => {
    for (const { primary, secondary } of PAIRS) {
      const label = `${primary.foundationId} + ${secondary.foundationId}`;
      const projected = projectPlayerCharacterRecord(
        selectSubclassAdvancement(multiclass(primary, secondary), {
          level: 8, slot: 0, sourceTier: 4,
          definitionId: upgradeOf(primary.foundationId, "specialization"),
        }),
        "en",
        context,
      );
      expect(projected.character.subclass, label).toBe(
        nameOf(upgradeOf(primary.foundationId, "specialization")),
      );
      expect(projected.character.multiclass?.[0].subclass, label).toBe(
        nameOf(secondary.foundationId),
      );
    }
  });
});

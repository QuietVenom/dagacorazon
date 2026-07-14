import { describe, expect, it } from "vitest";
import { createCharacterCardInstance } from "@/lib/card-runtime";
import {
  assessPlayerCharacter,
  availableAdvancementSourceTiers,
  requirementStatus,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";
import {
  selectStartingEquipment,
} from "@/lib/player-character-builder";
import {
  createTestPlayerCharacterDefinitions,
  createTestPlayerCharacterRecord,
} from "@/lib/test-support/player-character-builders";
import { createEmptyPlayerCharacterRecord } from "@/lib/player-character-record-types";

const definitions = createTestPlayerCharacterDefinitions();

function ownAlwaysCard(
  record: PlayerCharacterRecord,
  id: string,
  definitionId: string,
): void {
  record.cards.push(
    createCharacterCardInstance({
      id,
      definitionId,
      location: { kind: "always" },
    }),
  );
}

function ownDomainCard(
  record: PlayerCharacterRecord,
  id: string,
  definitionId: string,
): void {
  record.cards.push(
    createCharacterCardInstance({
      id,
      definitionId,
      location: { kind: "domain", zone: "vault" },
    }),
  );
}

describe("player character build assessment", () => {
  it("derives pending, complete, and legacy-invalid initial Trait states", () => {
    const pending = createEmptyPlayerCharacterRecord({});
    pending.creation.traits.agility = 2;
    expect(
      requirementStatus(
        assessPlayerCharacter(pending, definitions),
        "creation.traits",
      ),
    ).toBe("pending");

    const complete = structuredClone(pending);
    complete.creation.traits = {
      agility: 2,
      strength: 0,
      finesse: 1,
      instinct: 1,
      presence: -1,
      knowledge: 0,
    };
    expect(
      requirementStatus(
        assessPlayerCharacter(complete, definitions),
        "creation.traits",
      ),
    ).toBe("complete");

    const invalid = structuredClone(complete);
    invalid.creation.traits.strength = 2;
    expect(
      requirementStatus(
        assessPlayerCharacter(invalid, definitions),
        "creation.traits",
      ),
    ).toBe("invalid");
  });

  it("derives Level 2, 5, and 8 achievements without persisted flags", () => {
    const record = createTestPlayerCharacterRecord(8);
    const assessment = assessPlayerCharacter(record, definitions);

    for (const level of [2, 5, 8]) {
      expect(
        requirementStatus(
          assessment,
          `level:${level}.automatic-proficiency`,
        ),
      ).toBeUndefined();
      expect(
        requirementStatus(assessment, `level:${level}.tier-experience`),
      ).toBe("pending");
    }
  });

  it("resets Trait marks by Tier while rejecting a repeated mark in one Tier", () => {
    const record = createTestPlayerCharacterRecord(5);
    record.progression.levels[0].advancements = [
      { kind: "traits", sourceTier: 2, traits: ["agility", "strength"] },
      { kind: "hitPoints", sourceTier: 2 },
    ];
    record.progression.levels[1].advancements = [
      { kind: "traits", sourceTier: 2, traits: ["agility", "finesse"] },
      { kind: "stress", sourceTier: 2 },
    ];
    record.progression.levels[3].advancements = [
      { kind: "traits", sourceTier: 3, traits: ["agility", "finesse"] },
      { kind: "hitPoints", sourceTier: 3 },
    ];

    const assessment = assessPlayerCharacter(record, definitions);
    expect(
      requirementStatus(assessment, "level:3.advancement.0"),
    ).toBe("invalid");
    expect(
      requirementStatus(assessment, "level:5.advancement.0"),
    ).toBe("complete");
  });

  it("derives one-slot and two-slot Advancement coverage", () => {
    const record = createTestPlayerCharacterRecord(5);
    record.progression.levels[0].advancements = [
      { kind: "hitPoints", sourceTier: 2 },
      { kind: "stress", sourceTier: 2 },
    ];
    record.progression.levels[3].advancements = [
      null,
      { kind: "proficiency", sourceTier: 3 },
    ];

    const assessment = assessPlayerCharacter(record, definitions);
    expect(
      requirementStatus(assessment, "level:2.advancement.0"),
    ).toBe("complete");
    expect(
      requirementStatus(assessment, "level:2.advancement.1"),
    ).toBe("complete");
    expect(
      requirementStatus(assessment, "level:5.advancement.0"),
    ).toBe("complete");
    expect(
      assessment.nodes.find(
        (entry) => entry.id === "level:5.advancement.0",
      )?.reason,
    ).toBe("covered-by-two-slot-advancement");
    expect(
      requirementStatus(assessment, "level:5.advancement.1"),
    ).toBe("complete");
  });

  it("allows later levels to be filled before earlier pending levels", () => {
    const record = createTestPlayerCharacterRecord(6);
    ownDomainCard(
      record,
      "level-six-card",
      "domain.arcana.rift-walker",
    );
    record.progression.levels[4].advancements = [
      { kind: "hitPoints", sourceTier: 3 },
      { kind: "stress", sourceTier: 3 },
    ];
    record.progression.levels[4].domainCardInstanceId = "level-six-card";

    const assessment = assessPlayerCharacter(record, definitions);
    expect(assessment.byScope["level:2"].pending).toBeGreaterThan(0);
    expect(
      requirementStatus(assessment, "level:6.advancement.0"),
    ).toBe("complete");
    expect(
      requirementStatus(assessment, "level:6.domain-card"),
    ).toBe("complete");
  });

  it("binds normal and Multiclass Domain eligibility to acquisition Level", () => {
    const record = createTestPlayerCharacterRecord(5);
    ownAlwaysCard(record, "seraph", "class.seraph");
    ownAlwaysCard(
      record,
      "divine-wielder",
      "subclass.seraph.divine-wielder.foundation",
    );
    ownDomainCard(
      record,
      "valor-level-four",
      "domain.valor.goad-them-on",
    );
    record.progression.levels[3].advancements = [
      {
        kind: "multiclass",
        sourceTier: 3,
        classCardInstanceId: "seraph",
        domain: "Valor",
        foundationCardInstanceId: "divine-wielder",
      },
      null,
    ];
    record.progression.levels[3].domainCardInstanceId =
      "valor-level-four";

    const assessment = assessPlayerCharacter(record, definitions);
    expect(
      requirementStatus(assessment, "level:5.advancement.0"),
    ).toBe("complete");
    expect(
      requirementStatus(assessment, "level:5.domain-card"),
    ).toBe("invalid");
  });

  it("derives a 4/6 count for an incomplete Level 5 Multiclass", () => {
    const record = createTestPlayerCharacterRecord(5);
    ownAlwaysCard(record, "seraph", "class.seraph");
    record.experiences.push({
      id: "tier-three-experience",
      name: "Weathered Traveler",
      modifier: 2,
    });
    const levelFive = record.progression.levels[3];
    levelFive.tierExperienceId = "tier-three-experience";
    levelFive.advancements = [
      {
        kind: "multiclass",
        sourceTier: 3,
        classCardInstanceId: "seraph",
        domain: "Valor",
        foundationCardInstanceId: null,
      },
      null,
    ];

    const assessment = assessPlayerCharacter(record, definitions);
    expect(assessment.byScope["level:5"]).toEqual({
      completed: 4,
      total: 6,
      pending: 2,
      invalid: 0,
    });
  });

  it("preserves and invalidates dependent choices after the primary Class changes", () => {
    const record = createTestPlayerCharacterRecord();
    ownAlwaysCard(record, "seraph", "class.seraph");
    record.creation.classCardInstanceId = "seraph";

    const assessment = assessPlayerCharacter(record, definitions);
    expect(requirementStatus(assessment, "creation.foundation")).toBe(
      "invalid",
    );
    expect(
      requirementStatus(assessment, "creation.domain-card.0"),
    ).toBe("invalid");
    expect(record.creation.foundationCardInstanceId).toBe("primal-origin");
    expect(record.creation.domainCardInstanceIds[0]).toBe("rune-ward");
  });

  it("enforces the subclass-versus-Multiclass exclusion for the whole Tier", () => {
    const record = createTestPlayerCharacterRecord(6);
    ownAlwaysCard(
      record,
      "primal-specialization",
      "subclass.sorcerer.primal-origin.specialization",
    );
    ownAlwaysCard(record, "seraph", "class.seraph");
    ownAlwaysCard(
      record,
      "divine-wielder",
      "subclass.seraph.divine-wielder.foundation",
    );
    record.progression.levels[3].advancements = [
      {
        kind: "subclass",
        sourceTier: 3,
        cardInstanceId: "primal-specialization",
      },
      { kind: "hitPoints", sourceTier: 3 },
    ];
    record.progression.levels[4].advancements = [
      {
        kind: "multiclass",
        sourceTier: 3,
        classCardInstanceId: "seraph",
        domain: "Valor",
        foundationCardInstanceId: "divine-wielder",
      },
      null,
    ];

    const assessment = assessPlayerCharacter(record, definitions);
    expect(
      requirementStatus(assessment, "level:5.advancement.0"),
    ).toBe("complete");
    expect(
      requirementStatus(assessment, "level:6.advancement.0"),
    ).toBe("invalid");
  });

  it("treats a Tier 1 Two-Handed primary as complete without a secondary", () => {
    let record = createTestPlayerCharacterRecord();
    record.equipment = [];
    record.creation.equipment = {
      primaryWeaponId: null,
      secondaryWeaponId: null,
      armorId: null,
      potionDefinitionId: null,
      classItemOptionId: null,
    };
    record = selectStartingEquipment(
      record,
      "primaryWeaponId",
      "equipment.magic-weapons.dualstaff",
    );

    const assessment = assessPlayerCharacter(record);
    expect(
      requirementStatus(assessment, "creation.equipment.secondaryWeaponId"),
    ).toBe("complete");
    expect(
      assessment.nodes.find(
        (entry) => entry.id === "creation.equipment.secondaryWeaponId",
      )?.reason,
    ).toBe("two-handed-primary");
  });

  it("accepts a paired one-handed setup and a stored secondary beside Two-Handed", () => {
    let paired = createTestPlayerCharacterRecord();
    paired.equipment = [];
    paired.creation.equipment = {
      primaryWeaponId: null,
      secondaryWeaponId: null,
      armorId: null,
      potionDefinitionId: null,
      classItemOptionId: null,
    };
    paired = selectStartingEquipment(
      paired,
      "primaryWeaponId",
      "equipment.physical-weapons.rapier",
    );
    paired = selectStartingEquipment(
      paired,
      "secondaryWeaponId",
      "equipment.secondary-weapons.small-dagger",
    );
    expect(
      requirementStatus(
        assessPlayerCharacter(paired),
        "creation.equipment.secondaryWeaponId",
      ),
    ).toBe("complete");

    const carried = selectStartingEquipment(
      paired,
      "primaryWeaponId",
      "equipment.magic-weapons.dualstaff",
    );
    expect(
      requirementStatus(
        assessPlayerCharacter(carried),
        "creation.equipment.secondaryWeaponId",
      ),
    ).toBe("complete");
    expect(carried.equipment.find((item) => item.id === carried.creation.equipment.secondaryWeaponId)?.equippedSlot).toBeNull();
  });

  it("validates Class Item ownership against the selected primary Class", () => {
    const record = createTestPlayerCharacterRecord();
    record.creation.equipment.classItemOptionId =
      "class-item.bard.romance-novel";
    expect(
      requirementStatus(
        assessPlayerCharacter(record),
        "creation.equipment.classItemOptionId",
      ),
    ).toBe("invalid");
  });

  it("enforces declarative per-Tier limits and Multiclass once per character", () => {
    const limited = createTestPlayerCharacterRecord(4);
    limited.progression.levels[0].advancements = [
      { kind: "hitPoints", sourceTier: 2 },
      { kind: "stress", sourceTier: 2 },
    ];
    limited.progression.levels[1].advancements = [
      { kind: "hitPoints", sourceTier: 2 },
      { kind: "stress", sourceTier: 2 },
    ];
    limited.progression.levels[2].advancements = [
      { kind: "hitPoints", sourceTier: 2 },
      { kind: "stress", sourceTier: 2 },
    ];
    const limitAssessment = assessPlayerCharacter(limited, definitions);
    expect(
      requirementStatus(limitAssessment, "level:4.advancement.0"),
    ).toBe("invalid");
    expect(
      requirementStatus(limitAssessment, "level:4.advancement.1"),
    ).toBe("invalid");

    const multiclass = createTestPlayerCharacterRecord(8);
    ownAlwaysCard(multiclass, "seraph-one", "class.seraph");
    ownAlwaysCard(
      multiclass,
      "divine-one",
      "subclass.seraph.divine-wielder.foundation",
    );
    ownAlwaysCard(multiclass, "bard-two", "class.bard");
    ownAlwaysCard(
      multiclass,
      "troubadour-two",
      "subclass.bard.troubadour.foundation",
    );
    multiclass.progression.levels[3].advancements = [
      {
        kind: "multiclass",
        sourceTier: 3,
        classCardInstanceId: "seraph-one",
        domain: "Valor",
        foundationCardInstanceId: "divine-one",
      },
      null,
    ];
    multiclass.progression.levels[6].advancements = [
      {
        kind: "multiclass",
        sourceTier: 4,
        classCardInstanceId: "bard-two",
        domain: "Grace",
        foundationCardInstanceId: "troubadour-two",
      },
      null,
    ];
    expect(
      requirementStatus(
        assessPlayerCharacter(multiclass, definitions),
        "level:8.advancement.0",
      ),
    ).toBe("invalid");
  });

  it("lets a later Level consume distinct Tier 3 and Tier 4 Proficiency marks", () => {
    const record = createTestPlayerCharacterRecord(9);
    record.progression.levels[6].advancements = [
      { kind: "proficiency", sourceTier: 3 },
      null,
    ];
    record.progression.levels[7].advancements = [
      { kind: "proficiency", sourceTier: 4 },
      null,
    ];

    const assessment = assessPlayerCharacter(record, definitions);

    expect(requirementStatus(assessment, "level:8.advancement.0")).toBe(
      "complete",
    );
    expect(requirementStatus(assessment, "level:9.advancement.0")).toBe(
      "complete",
    );
  });

  it("exposes each unmarked carried Proficiency source separately", () => {
    const record = createTestPlayerCharacterRecord(8);

    expect(
      availableAdvancementSourceTiers(record, 8, 0, "proficiency"),
    ).toEqual([3, 4]);

    record.progression.levels[5].advancements = [
      { kind: "proficiency", sourceTier: 3 },
      null,
    ];
    expect(
      availableAdvancementSourceTiers(record, 8, 0, "proficiency"),
    ).toEqual([4]);
  });

  it("allows the remaining Subclass mark to specialize either Multiclass branch but not reach Mastery", () => {
    const record = createTestPlayerCharacterRecord(9);
    ownAlwaysCard(record, "seraph", "class.seraph");
    ownAlwaysCard(
      record,
      "divine-foundation",
      "subclass.seraph.divine-wielder.foundation",
    );
    ownAlwaysCard(
      record,
      "divine-specialization",
      "subclass.seraph.divine-wielder.specialization",
    );
    ownAlwaysCard(
      record,
      "divine-mastery",
      "subclass.seraph.divine-wielder.mastery",
    );
    record.progression.levels[3].advancements = [
      {
        kind: "multiclass",
        sourceTier: 3,
        classCardInstanceId: "seraph",
        domain: "Valor",
        foundationCardInstanceId: "divine-foundation",
      },
      null,
    ];
    record.progression.levels[6].advancements = [
      {
        kind: "subclass",
        sourceTier: 4,
        cardInstanceId: "divine-specialization",
      },
      { kind: "hitPoints", sourceTier: 4 },
    ];
    record.progression.levels[7].advancements = [
      {
        kind: "subclass",
        sourceTier: 4,
        cardInstanceId: "divine-mastery",
      },
      { kind: "stress", sourceTier: 4 },
    ];

    const assessment = assessPlayerCharacter(record, definitions);

    expect(requirementStatus(assessment, "level:8.advancement.0")).toBe(
      "complete",
    );
    expect(requirementStatus(assessment, "level:9.advancement.0")).toBe(
      "invalid",
    );
  });
});

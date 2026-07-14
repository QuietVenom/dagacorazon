import { describe, expect, it } from "vitest";
import {
  createCharacterCardInstance,
  createMixedAncestryCardInstance,
} from "@/lib/card-runtime";
import {
  PLAYER_CHARACTER_RECORD_VERSION,
  PlayerCharacterRecordError,
  assessPlayerCharacter,
  createEmptyPlayerCharacterRecord,
  parsePlayerCharacterRecord,
  projectPlayerCharacterRecord,
  requirementStatus,
  serializePlayerCharacterRecord,
  validatePlayerCharacterRecord,
} from "@/lib/player-character-record";
import {
  createTestPlayerCharacterDefinitions,
  createTestPlayerCharacterRecord,
} from "@/lib/test-support/player-character-builders";

const definitions = createTestPlayerCharacterDefinitions();

describe("canonical player character record v11", () => {
  it("initializes and validates bounded correctable starting grants", () => {
    const record = createEmptyPlayerCharacterRecord({});
    expect(record.startingSupplyIds).toEqual([
      "starting-supply.torch",
      "starting-supply.rope-50-feet",
      "starting-supply.basic-supplies",
    ]);
    expect(record.gold).toEqual({ handfuls: 1, bags: 0, chests: 0 });
    expect(record.creation.equipment.potionDefinitionId).toBeNull();
    expect(record.creation.equipment.classItemOptionId).toBeNull();
    expect(() => validatePlayerCharacterRecord({ ...record, startingSupplyIds: ["starting-supply.torch", "starting-supply.torch"] })).toThrow("invalid-character-record");
    expect(() => validatePlayerCharacterRecord({ ...record, gold: { handfuls: 10, bags: 0, chests: 0 } })).toThrow("invalid-character-record");
    expect(() => validatePlayerCharacterRecord({ ...record, creation: { ...record.creation, spellCarrier: "x".repeat(121) } })).toThrow("invalid-character-record");
  });
  it("requires a UUIDv7 character ID and accepts only nullable UUID ownership metadata", () => {
    const record = createEmptyPlayerCharacterRecord({
      createdBy: "550e8400-e29b-41d4-a716-446655440000",
    });
    expect(() => validatePlayerCharacterRecord(record)).not.toThrow();

    expect(() =>
      validatePlayerCharacterRecord({ ...record, id: "opaque-character" }),
    ).toThrow("invalid-character-record");
    expect(() =>
      validatePlayerCharacterRecord({ ...record, createdBy: "future-user" }),
    ).toThrow("invalid-character-record");
  });

  it("accepts a fully partial character without fabricating class or trait values", () => {
    const record = createEmptyPlayerCharacterRecord({
      level: 1,
      name: "Still Becoming",
    });
    const validated = validatePlayerCharacterRecord(record);
    const projected = projectPlayerCharacterRecord(validated, "en");

    expect(validated.schemaVersion).toBe(PLAYER_CHARACTER_RECORD_VERSION);
    expect(projected.projectedStats.maxStress).toEqual({
      available: true,
      value: 6,
    });
    expect(projected.projectedStats.evasion).toEqual({
      available: false,
      reason: "missing-class",
    });
    expect(projected.projectedStats.strength).toEqual({
      available: false,
      reason: "missing-trait",
    });
    expect(projected.character.baseStats.strength).toBe(0);
    expect(projected.character.unavailableStats.strength).toBe(
      "missing-trait",
    );
    expect(projected.assessment.summary.pending).toBeGreaterThan(0);
  });

  it("keeps explicit zero Traits authoritative", () => {
    const record = createTestPlayerCharacterRecord();
    const projected = projectPlayerCharacterRecord(record, "en", definitions);

    expect(projected.projectedStats.finesse).toEqual({
      available: true,
      value: 0,
    });
    expect(projected.character.unavailableStats.finesse).toBeUndefined();
  });

  it("accepts a mechanically complete Level 1 creation record", () => {
    const record = createTestPlayerCharacterRecord();
    record.creation.equipment.potionDefinitionId =
      "equipment.consumables.minor-health-potion";
    record.creation.equipment.classItemOptionId =
      "class-item.sorcerer.family-heirloom";

    const validated = validatePlayerCharacterRecord(record, definitions);
    const assessment = assessPlayerCharacter(validated, definitions);
    expect(assessment.summary.pending).toBe(0);
    expect(assessment.summary.invalid).toBe(0);
  });

  it("round-trips canonical selections and mutable state without derived output", () => {
    const record = createTestPlayerCharacterRecord(6);
    record.progression.levels[0].advancements[0] = {
      kind: "hitPoints",
      sourceTier: 2,
    };
    record.identity.description = "A portable character.";
    record.manualModifiers.push({
      id: "manual.evasion",
      stat: "evasion",
      operation: "add",
      value: 1,
      active: true,
      priority: 10,
      expires: "player-corrected",
      source: {
        id: "manual.evasion",
        type: "temporary",
        label: "Table ruling",
        definitionId: "manual",
      },
    });
    const json = serializePlayerCharacterRecord(record, definitions);
    const parsed = parsePlayerCharacterRecord(json, definitions);

    expect(parsed).toEqual(record);
    expect(parsed).not.toBe(record);
    expect(json).not.toContain("projectedStats");
    expect(json).not.toContain("assessment");
    expect(json).not.toContain("baseStats");
    expect(json).not.toContain("spellcastTraits");
  });

  it("clones and round-trips Mixed provenance while preserving a downstream conflict", () => {
    const mixed = createMixedAncestryCardInstance({
      id: "mixed-ancestry",
      topDefinitionId: "ancestry.giant",
      bottomDefinitionId: "ancestry.goblin",
      name: "Giant Goblin",
    });
    let record = createEmptyPlayerCharacterRecord({ level: 2 });
    record = {
      ...record,
      creation: {
        ...record.creation,
        ancestry: { kind: "mixed", cardInstanceId: mixed.id },
      },
      cards: [mixed],
    };
    const highCard = createCharacterCardInstance({
      id: "mixed-downstream-conflict",
      definitionId: "domain.arcana.falling-sky",
      location: { kind: "domain", zone: "vault" },
    });
    record = {
      ...record,
      cards: [...record.cards, highCard],
      progression: {
        levels: record.progression.levels.map((entry) =>
          entry.level === 2
            ? { ...entry, domainCardInstanceId: highCard.id }
            : entry,
        ),
      },
    };

    const cloned = validatePlayerCharacterRecord(record, definitions);
    const imported = parsePlayerCharacterRecord(
      serializePlayerCharacterRecord(cloned, definitions),
      definitions,
    );

    expect(cloned).toEqual(record);
    expect(cloned).not.toBe(record);
    expect(cloned.cards).not.toBe(record.cards);
    expect(imported).toEqual(record);
    expect(
      imported.cards.find(
        (card) => card.id === imported.creation.ancestry?.cardInstanceId,
      )?.composition,
    ).toEqual(
      record.cards.find(
        (card) => card.id === record.creation.ancestry?.cardInstanceId,
      )?.composition,
    );
    expect(
      requirementStatus(
        assessPlayerCharacter(imported, definitions),
        "level:2.domain-card",
      ),
    ).toBe("invalid");
    expect(
      projectPlayerCharacterRecord(imported, "en", definitions).cards.some(
        (card) => card.id === highCard.id,
      ),
    ).toBe(false);
  });

  it("rejects persisted derived output and completion flags outside the canonical schema", () => {
    const withDerivedStats = {
      ...createTestPlayerCharacterRecord(),
      baseStats: { level: 1 },
    };
    expect(() => validatePlayerCharacterRecord(withDerivedStats)).toThrow(
      "invalid-character-record:record",
    );

    const withCompletionFlag = createTestPlayerCharacterRecord(2) as unknown as {
      progression: {
        levels: Array<Record<string, unknown>>;
      };
    };
    withCompletionFlag.progression.levels[0].completed = true;
    expect(() => validatePlayerCharacterRecord(withCompletionFlag)).toThrow(
      "invalid-character-record:progression.levels.0",
    );
  });

  it("keeps a known but level-ineligible Domain Card and assesses it as invalid", () => {
    const record = createTestPlayerCharacterRecord(2);
    const highCard = createCharacterCardInstance({
      id: "too-high",
      definitionId: "domain.arcana.falling-sky",
      location: { kind: "domain", zone: "vault" },
    });
    record.cards.push(highCard);
    record.progression.levels[0].domainCardInstanceId = highCard.id;

    expect(() => validatePlayerCharacterRecord(record, definitions)).not.toThrow();
    const assessment = assessPlayerCharacter(record, definitions);
    expect(requirementStatus(assessment, "level:2.domain-card")).toBe(
      "invalid",
    );
    expect(
      record.progression.levels[0].domainCardInstanceId,
    ).toBe("too-high");
  });

  it("normalizes direct Level 6 records to one entry per attained Level", () => {
    const record = createEmptyPlayerCharacterRecord({
      level: 6,
    });
    expect(record.progression.levels.map((entry) => entry.level)).toEqual([
      2, 3, 4, 5, 6,
    ]);
    expect(
      record.progression.levels.every(
        (entry) =>
          entry.advancements[0] === null &&
          entry.advancements[1] === null &&
          entry.domainCardInstanceId === null,
      ),
    ).toBe(true);
  });

  it("derives every acquired Foundation Spellcast source without order precedence", () => {
    const record = createTestPlayerCharacterRecord(5);
    record.cards.push(
      createCharacterCardInstance({
        id: "seraph",
        definitionId: "class.seraph",
        location: { kind: "always" },
      }),
      createCharacterCardInstance({
        id: "divine-wielder",
        definitionId: "subclass.seraph.divine-wielder.foundation",
        location: { kind: "always" },
      }),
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

    const projected = projectPlayerCharacterRecord(record, "en", definitions);
    expect(projected.character.spellcastTraits).toEqual([
      "instinct",
      "strength",
    ]);
    expect(projected.character.spellcastTrait).toBeUndefined();
  });

  it.each([1, 2, 99])(
    "rejects unsupported snapshot schema version %s without migration",
    (schemaVersion) => {
      const input = {
        ...createTestPlayerCharacterRecord(),
        schemaVersion,
      };
      expect(() => validatePlayerCharacterRecord(input)).toThrow(
        "unsupported-character-version",
      );
    },
  );

  it("returns typed parse and validation errors", () => {
    expect(() => parsePlayerCharacterRecord("{")).toThrow(
      "invalid-character-json",
    );
    try {
      validatePlayerCharacterRecord({ schemaVersion: 99 });
      throw new Error("expected validation failure");
    } catch (error) {
      expect(error).toBeInstanceOf(PlayerCharacterRecordError);
      expect((error as PlayerCharacterRecordError).code).toBe(
        "unsupported-character-version",
      );
    }
  });

  it("rejects duplicate IDs, dangling references, and unknown definitions", () => {
    const duplicate = createTestPlayerCharacterRecord();
    duplicate.experiences[1].id = duplicate.experiences[0].id;
    expect(() => validatePlayerCharacterRecord(duplicate)).toThrow(
      "invalid-character-record",
    );

    const dangling = createTestPlayerCharacterRecord();
    dangling.creation.classCardInstanceId = "missing-instance";
    expect(() => validatePlayerCharacterRecord(dangling)).toThrow(
      "invalid-character-record",
    );

    const unknown = createTestPlayerCharacterRecord();
    unknown.cards[0].definitionId = "ancestry.missing";
    expect(() => validatePlayerCharacterRecord(unknown)).toThrow(
      "unknown-character-definition",
    );

    const unknownEquipment = createTestPlayerCharacterRecord();
    unknownEquipment.equipment[0].definitionId = "equipment.unknown";
    expect(() =>
      validatePlayerCharacterRecord(unknownEquipment, definitions),
    ).toThrow("unknown-character-definition");
  });

  it("rejects invalid mutable card state and out-of-range marks", () => {
    const invalidState = createTestPlayerCharacterRecord();
    const runeWard = invalidState.cards.find(
      (card) => card.id === "rune-ward",
    );
    if (!runeWard) throw new Error("missing test card");
    runeWard.states["main.rune-ward-use"] = { kind: "usage", used: -1 };
    expect(() => validatePlayerCharacterRecord(invalidState)).toThrow(
      "invalid-character-card-state",
    );

    const invalidMarks = createTestPlayerCharacterRecord();
    invalidMarks.marked.hope = 8;
    expect(() => validatePlayerCharacterRecord(invalidMarks)).toThrow(
      "invalid-character-record",
    );
  });

  it("stores the seventh Hope that Light in the Dark allows, and no more", () => {
    const record = createEmptyPlayerCharacterRecord({});
    expect(() =>
      validatePlayerCharacterRecord({
        ...record,
        marked: { ...record.marked, hope: 7 },
      }),
    ).not.toThrow();
    expect(() =>
      validatePlayerCharacterRecord({
        ...record,
        marked: { ...record.marked, hope: 8 },
      }),
    ).toThrow("invalid-character-record");
  });
});

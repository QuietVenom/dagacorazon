import { describe, expect, it } from "vitest";
import { assessPlayerCharacter } from "@/lib/player-character-assessment";
import { setCharacterLevel } from "@/lib/player-character-builder";
import { isUuidV7 } from "@/lib/id";
import { createEmptyPlayerCharacterRecord } from "@/lib/player-character-record";
import {
  CHARACTER_FORMAT,
  CLONE_TAGS,
  asNewCharacter,
  characterFilename,
  characterTemplate,
  characterValueFromFile,
  clonePlayerCharacter,
  hasCloneTag,
  planCharacterImport,
  serializeCharacterFile,
} from "@/lib/player-character-transfer";
import {
  createTestPlayerCharacterDefinitions,
  createVouchedTestPlayerCharacterRecord as createTestPlayerCharacterRecord,
} from "@/lib/test-support/player-character-builders";

// Hand-edited files are arbitrary JSON; the tests mutate them freely.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = Record<string, any>;

const context = createTestPlayerCharacterDefinitions();
const load = (source: string) =>
  planCharacterImport(characterValueFromFile(JSON.parse(source)), context);
const edited = (edit: (record: Loose) => void) => {
  const record = structuredClone(createTestPlayerCharacterRecord()) as Loose;
  edit(record);
  return record;
};

describe("portable character file", () => {
  it("round-trips a character through the envelope", () => {
    const record = createTestPlayerCharacterRecord();
    const file = JSON.parse(serializeCharacterFile(record, "2026-11-16T00:00:00.000Z"));
    expect(file).toMatchObject({ format: CHARACTER_FORMAT, version: 1 });
    expect(load(JSON.stringify(file))).toEqual({ record, report: [] });
  });

  it("accepts a bare record and ignores other documents", () => {
    const record = createTestPlayerCharacterRecord();
    expect(characterValueFromFile(record)).toBe(record);
    expect(characterValueFromFile({ format: "dagacorazon-brew" })).toBeUndefined();
    expect(characterValueFromFile([record])).toBeUndefined();
    expect(() =>
      characterValueFromFile({ format: CHARACTER_FORMAT, version: 9, character: record }),
    ).toThrow("unsupported-version");
  });

  it("offers a template that loads without a report", () => {
    const plan = planCharacterImport(characterValueFromFile(JSON.parse(characterTemplate())));
    expect(plan.report).toEqual([]);
    expect(plan.record.level).toBe(1);
    expect(plan.record.cards).toEqual([]);
  });

  it("names the file after the character", () => {
    expect(characterFilename("Dákute el Viejo")).toBe("dakute-el-viejo.character.json");
    expect(characterFilename("")).toBe("personaje.character.json");
  });
});

describe("repair report on load", () => {
  it("leaves a complete valid record untouched", () => {
    const record = setCharacterLevel(createTestPlayerCharacterRecord(), 6);
    expect(planCharacterImport(record, context)).toEqual({ record, report: [] });
  });

  it("removes fields the record does not define, at any depth", () => {
    const plan = planCharacterImport(
      edited((record) => {
        record.houseRules = { extra: true };
        record.identity.nickname = "Ash";
        record.cards[0].note = "x";
        record.cards[4].location.pinned = true;
        record.marked.fear = 3;
        record.experiences[0].tags = [];
      }),
      context,
    );
    expect(plan.report.map((entry) => [entry.kind, entry.path])).toEqual([
      ["unknown-field", "houseRules"],
      ["unknown-field", "identity.nickname"],
      ["unknown-field", "marked.fear"],
      ["unknown-field", "cards.0.note"],
      ["unknown-field", "cards.4.location.pinned"],
      ["unknown-field", "experiences.0.tags"],
    ]);
    expect(plan.report[0].original).toEqual({ extra: true });
    expect(plan.record).toEqual(createTestPlayerCharacterRecord());
  });

  it("removes a card with an unknown definition and empties its slot", () => {
    const plan = planCharacterImport(
      edited((record) => {
        record.cards[4].definitionId = "domain.homebrew.sky-fire";
      }),
      context,
    );
    expect(plan.report).toEqual([
      expect.objectContaining({
        kind: "unknown-card",
        path: "cards.4",
        definitionId: "domain.homebrew.sky-fire",
      }),
      expect.objectContaining({
        kind: "dangling-reference",
        path: "creation.domainCardInstanceIds.0",
        original: "rune-ward",
      }),
    ]);
    expect(plan.record.creation.domainCardInstanceIds).toEqual([null, "pick-and-pull"]);
    expect(plan.record.cards.some((card) => card.id === "rune-ward")).toBe(false);
    expect(
      assessPlayerCharacter(plan.record, context).summary.pending,
    ).toBeGreaterThan(0);
  });

  it("removes equipment with an unknown definition and empties its slot", () => {
    const plan = planCharacterImport(
      edited((record) => {
        record.equipment[0].definitionId = "equipment.homebrew.star-blade";
      }),
      context,
    );
    expect(plan.report.map((entry) => entry.kind)).toEqual([
      "unknown-equipment",
      "dangling-reference",
    ]);
    expect(plan.report[1].path).toMatch(/^creation\.equipment\./);
  });

  it("names a Level slot by its character Level", () => {
    const record = setCharacterLevel(createTestPlayerCharacterRecord(), 3) as Loose;
    record.progression.levels[1].domainCardInstanceId = "missing";
    expect(planCharacterImport(record, context).report).toEqual([
      {
        kind: "dangling-reference",
        path: "progression.levels.3.domainCardInstanceId",
        original: "missing",
      },
    ]);
  });

  it("empties a slot that points to an Experience the record does not own", () => {
    const plan = planCharacterImport(
      edited((record) => {
        record.creation.experienceIds[1] = "missing";
      }),
      context,
    );
    expect(plan.report).toEqual([
      { kind: "dangling-reference", path: "creation.experienceIds.1", original: "missing" },
    ]);
    expect(plan.record.creation.experienceIds).toEqual(["read-the-room", null]);
  });

  it("resets card state that does not match the card", () => {
    const base = createTestPlayerCharacterRecord();
    const index = base.cards.findIndex((card) => Object.keys(card.states).length > 0);
    const key = Object.keys(base.cards[index].states)[0];
    const plan = planCharacterImport(
      edited((record) => {
        record.cards[index].states[key] = { kind: "nonsense" };
        record.cards[index].states["ghost.state"] = { kind: "toggle", value: true };
      }),
      context,
    );
    // A state no card declares is dropped by the upgrade, without a report:
    // it is what a retired state of an older version looks like.
    expect(plan.report.map((entry) => [entry.kind, entry.path])).toEqual([
      ["card-state-reset", `cards.${index}.states.${key}`],
    ]);
    expect(plan.record.cards[index].states).toEqual(base.cards[index].states);
  });

  it("clamps a resource mark above its structural bound", () => {
    const plan = planCharacterImport(
      edited((record) => {
        record.marked.hope = 40;
      }),
      context,
    );
    expect(plan.report).toEqual([
      { kind: "mark-clamped", path: "marked.hope", original: 40 },
    ]);
    expect(plan.record.marked.hope).toBe(7);
  });

  it.each([
    ["an unsupported version", (record: Loose) => { record.schemaVersion = 99; }, "unsupported-character-version"],
    ["a missing section", (record: Loose) => { delete record.creation; }, "invalid-character-record"],
    ["a wrongly typed field", (record: Loose) => { record.level = "five"; }, "invalid-character-record"],
    ["duplicate instance IDs", (record: Loose) => { record.cards[1].id = record.cards[0].id; }, "invalid-character-record"],
  ])("rejects %s", (_label, edit, message) => {
    expect(() => planCharacterImport(edited(edit), context)).toThrow(message);
  });

  it("rejects values that are not records", () => {
    expect(() => planCharacterImport(null)).toThrow("invalid-character-record");
    expect(() => planCharacterImport("text")).toThrow("invalid-character-record");
  });

  it("imports a rule conflict unchanged and leaves it to assessment", () => {
    const record = setCharacterLevel(createEmptyPlayerCharacterRecord({}), 2);
    record.progression.levels[0].advancements = [
      { kind: "proficiency", sourceTier: 2 },
      { kind: "proficiency", sourceTier: 2 },
    ];
    const plan = planCharacterImport(record);
    expect(plan.report).toEqual([]);
    expect(plan.record.progression.levels[0].advancements).toEqual(
      record.progression.levels[0].advancements,
    );
    expect(assessPlayerCharacter(plan.record).summary.invalid).toBeGreaterThan(0);
  });
});

describe("copies and clones", () => {
  const record = createTestPlayerCharacterRecord();

  it("loads a character as a new one with a unique name", () => {
    const copy = asNewCharacter(record, ["Aster Vale", "aster vale (2)"]);
    expect(copy.id).not.toBe(record.id);
    expect(isUuidV7(copy.id)).toBe(true);
    expect(copy.identity.name).toBe("Aster Vale (3)");
    expect({ ...copy, id: record.id, identity: record.identity }).toEqual(record);
  });

  it("clones into an independent tagged character", () => {
    const clone = clonePlayerCharacter(record, CLONE_TAGS.es, [record.identity.name]);
    expect(clone.identity.name).toBe("[Clon] Aster Vale");
    expect(clone.id).not.toBe(record.id);
    clone.cards[0].states = {};
    clone.marked.hp = 0;
    expect(record).toEqual(createTestPlayerCharacterRecord());
  });

  it("refuses to clone a character that still carries a tag", () => {
    for (const name of ["[Clon] Aster", "[Clone] Aster", "  [CLON] Aster", "[clone]Aster"]) {
      expect(hasCloneTag(name)).toBe(true);
      const tagged = { ...record, identity: { ...record.identity, name } };
      expect(() => clonePlayerCharacter(tagged, CLONE_TAGS.es, [])).toThrow("clone-tagged");
    }
    expect(hasCloneTag("Aster [Clon]")).toBe(false);
    expect(hasCloneTag("Clon de Aster")).toBe(false);
  });

  it("allows cloning again once the tag is renamed away", () => {
    const renamed = { ...record, identity: { ...record.identity, name: "Aster the Elder" } };
    expect(clonePlayerCharacter(renamed, CLONE_TAGS.es, []).identity.name).toBe(
      "[Clon] Aster the Elder",
    );
  });

  it("numbers a second clone of the same original", () => {
    expect(
      clonePlayerCharacter(record, CLONE_TAGS.es, ["Aster Vale", "[Clon] Aster Vale"]).identity
        .name,
    ).toBe("[Clon] Aster Vale (2)");
  });
});

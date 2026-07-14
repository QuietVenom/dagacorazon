import { describe, expect, it, vi } from "vitest";
import {
  CHARACTER_STORAGE_KEY,
  CHARACTER_STORAGE_V3_BACKUP_KEY,
  readCharacterRecordsResult,
} from "@/lib/character-storage";
import { isUuidV7 } from "@/lib/id";
import {
  migratePlayerCharacterRecord,
  parsePlayerCharacterRecord,
  serializePlayerCharacterRecord,
} from "@/lib/player-character-record";
import { isMixedAncestryInstance } from "@/lib/card-runtime";
import { createTestPlayerCharacterRecord } from "@/lib/test-support/player-character-builders";
import { characterCreationCatalog } from "@/lib/character-creation-catalog";

function versionThreeRecord(id: string = "legacy-reference") {
  const record = createTestPlayerCharacterRecord();
  return Object.fromEntries(
    Object.entries({ ...record, schemaVersion: 3, id }).filter(
      ([key]) => key !== "createdBy",
    ),
  );
}

function versionFourRecord() {
  return { ...createTestPlayerCharacterRecord(), schemaVersion: 4 };
}

function versionFiveRecord() {
  const record = createTestPlayerCharacterRecord(8);
  record.progression.levels[3].advancements[0] = {
    kind: "proficiency",
    sourceTier: 3,
  };
  record.progression.levels[6].advancements[0] = {
    kind: "multiclass",
    sourceTier: 4,
    classCardInstanceId: null,
    domain: "Valor",
    foundationCardInstanceId: null,
  };
  return {
    ...record,
    schemaVersion: 5,
    progression: {
      levels: record.progression.levels.map((entry) => ({
        ...entry,
        advancements: entry.advancements.map((selection) => {
          if (!selection) return null;
          const { sourceTier, ...legacy } = selection;
          void sourceTier;
          return legacy;
        }),
      })),
    },
  };
}

describe("PlayerCharacterRecord version 7 migration", () => {
  it("grants supplies and gold exactly once when upgrading version 6", () => {
    const current = createTestPlayerCharacterRecord();
    const { startingSupplyIds, gold, ...older } = current;
    void startingSupplyIds;
    void gold;
    const legacy = {
      ...older,
      schemaVersion: 6,
      creation: Object.fromEntries(
        Object.entries(older.creation).filter(([key]) => key !== "spellCarrier"),
      ),
    };
    const first = migratePlayerCharacterRecord(legacy).record;
    expect(first.startingSupplyIds).toEqual(characterCreationCatalog.startingSupplyIds);
    expect(first.gold).toEqual({ handfuls: 1, bags: 0, chests: 0 });
    expect(first.equipment).toEqual(legacy.equipment);
    expect(first.creation.equipment).toEqual(legacy.creation.equipment);

    first.startingSupplyIds = [];
    first.gold.handfuls = 0;
    const reloaded = parsePlayerCharacterRecord(serializePlayerCharacterRecord(first));
    expect(reloaded.startingSupplyIds).toEqual([]);
    expect(reloaded.gold.handfuls).toBe(0);
  });
  it("chains database-ready identity metadata into the current version", () => {
    const generatedId = "018f1d5e-7b2a-7000-8000-000000000001";
    const legacy = versionThreeRecord();
    const result = migratePlayerCharacterRecord(legacy, () => generatedId);

    expect(result.migrated).toBe(true);
    expect(result.record).toMatchObject({
      schemaVersion: 15,
      id: generatedId,
      createdBy: null,
      creation: legacy.creation,
      progression: legacy.progression,
      marked: legacy.marked,
    });
    expect(isUuidV7(result.record.id)).toBe(true);
  });

  it("preserves an existing UUIDv7 and round-trips nullable ownership metadata", () => {
    const record = createTestPlayerCharacterRecord();
    const legacy = versionThreeRecord(record.id);
    const migrated = migratePlayerCharacterRecord(legacy).record;
    const imported = parsePlayerCharacterRecord(
      serializePlayerCharacterRecord(migrated),
    );

    expect(migrated.id).toBe(record.id);
    expect(imported).toEqual(migrated);
    expect(imported.createdBy).toBeNull();
  });

  it("preserves ordinary version-4 ancestry and every existing instance ID", () => {
    const legacy = versionFourRecord();
    const originalCardIds = legacy.cards.map((card) => card.id);

    const migrated = migratePlayerCharacterRecord(legacy).record;

    expect(migrated.schemaVersion).toBe(15);
    expect(migrated.creation.ancestry).toEqual(legacy.creation.ancestry);
    expect(migrated.cards.map((card) => card.id)).toEqual(originalCardIds);
  });

  it("preserves version-5 choices while assigning the ledger Level's source Tier", () => {
    const migrated = migratePlayerCharacterRecord(versionFiveRecord()).record;

    expect(migrated.schemaVersion).toBe(15);
    expect(migrated.progression.levels[3].advancements[0]).toEqual({
      kind: "proficiency",
      sourceTier: 3,
    });
    expect(migrated.progression.levels[6].advancements[0]).toEqual({
      kind: "multiclass",
      sourceTier: 4,
      classCardInstanceId: null,
      domain: "Valor",
      foundationCardInstanceId: null,
    });
  });

  it("materializes one positioned Mixed Ancestry instance from version 4", () => {
    const legacy = versionFourRecord();
    const priorAncestryId =
      legacy.creation.ancestry?.kind === "single"
        ? legacy.creation.ancestry.cardInstanceId
        : null;
    legacy.cards = legacy.cards.filter((card) => card.id !== priorAncestryId);
    legacy.creation = {
      ...legacy.creation,
      ancestry: {
        kind: "mixed",
        topDefinitionId: "ancestry.giant",
        bottomDefinitionId: "ancestry.halfling",
      },
    } as unknown as typeof legacy.creation;
    const mixedId = "019fb0de-6b69-7215-a0c6-906cc1adec44";

    const migrated = migratePlayerCharacterRecord(legacy, () => mixedId).record;
    const ancestry =
      migrated.creation.ancestry &&
      migrated.cards.find(
        (card) =>
          card.id === migrated.creation.ancestry?.cardInstanceId,
      );

    expect(migrated.creation.ancestry).toEqual({
      kind: "mixed",
      cardInstanceId: mixedId,
    });
    expect(ancestry && isMixedAncestryInstance(ancestry)).toBe(true);
    expect(ancestry?.composition).toMatchObject({
      name: "",
      top: {
        definitionId: "ancestry.giant",
        featureId: "endurance",
      },
      bottom: {
        definitionId: "ancestry.halfling",
        featureId: "internal-compass",
      },
    });
  });

  it("migrates a collection atomically and keeps one recovery backup", () => {
    const values = new Map<string, string>([
      [
        CHARACTER_STORAGE_KEY,
        JSON.stringify([versionThreeRecord(), versionThreeRecord("legacy-2")]),
      ],
    ]);
    const storage = {
      getItem: vi.fn((key: string) => values.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => values.set(key, value)),
    };
    const original = values.get(CHARACTER_STORAGE_KEY);

    const result = readCharacterRecordsResult(storage);

    expect(result.error).toBeNull();
    expect(result.migrated).toBe(true);
    expect(values.get(CHARACTER_STORAGE_V3_BACKUP_KEY)).toBe(original);
    expect(result.records.every((record) => isUuidV7(record.id))).toBe(true);

    readCharacterRecordsResult(storage);
    expect(
      storage.setItem.mock.calls.filter(
        ([key]) => key === CHARACTER_STORAGE_V3_BACKUP_KEY,
      ),
    ).toHaveLength(1);
  });

  it("migrates the valid legacy records and keeps a damaged one raw in place", () => {
    const broken = { ...versionThreeRecord("broken"), creation: null };
    const raw = JSON.stringify([versionThreeRecord(), broken]);
    const values = new Map<string, string>([[CHARACTER_STORAGE_KEY, raw]]);
    const storage = {
      getItem: vi.fn((key: string) => values.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => values.set(key, value)),
    };

    const result = readCharacterRecordsResult(storage);

    expect(result.error).toBeNull();
    expect(result.records).toHaveLength(1);
    expect(result.damaged).toHaveLength(1);
    expect(result.damaged[0].index).toBe(1);
    expect(values.get(CHARACTER_STORAGE_V3_BACKUP_KEY)).toBe(raw);
    const stored = JSON.parse(values.get(CHARACTER_STORAGE_KEY)!);
    expect(stored[0].schemaVersion).toBe(result.records[0].schemaVersion);
    expect(stored[1]).toEqual(JSON.parse(JSON.stringify(broken)));
  });

  it("keeps a record raw when its Mixed source cannot be resolved", () => {
    const ordinary = versionFourRecord();
    const malformed = versionFourRecord();
    malformed.creation = {
      ...malformed.creation,
      ancestry: {
        kind: "mixed",
        topDefinitionId: "ancestry.missing",
        bottomDefinitionId: "ancestry.halfling",
      },
    } as unknown as typeof malformed.creation;
    const raw = JSON.stringify([ordinary, malformed]);
    const storage = {
      getItem: vi.fn((key: string) =>
        key === CHARACTER_STORAGE_KEY ? raw : null,
      ),
      setItem: vi.fn(),
    };

    const result = readCharacterRecordsResult(storage);

    expect(result.error).toBeNull();
    expect(result.raw).toBe(raw);
    expect(result.records).toHaveLength(1);
    expect(result.damaged).toHaveLength(1);
    const written = storage.setItem.mock.calls.find(
      (call: unknown[]) => call[0] === CHARACTER_STORAGE_KEY,
    ) as [string, string] | undefined;
    expect(JSON.parse(written![1])[1]).toEqual(
      JSON.parse(JSON.stringify(malformed)),
    );
  });
});

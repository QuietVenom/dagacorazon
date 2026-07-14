import { describe, expect, it, vi } from "vitest";
import {
  CHARACTER_STORAGE_KEY,
  getCharacterById,
  readCharacterRecords,
  readCharacterRecordsResult,
  writeCharacterRecords,
} from "@/lib/character-storage";
import { createTestPlayerCharacterRecord } from "@/lib/test-support/player-character-builders";

describe("character storage repository", () => {
  it("resolves an exact character ID without falling back to the first record", () => {
    const first = createTestPlayerCharacterRecord();
    const second = structuredClone(first);
    second.id = "019fb0de-6b64-75d9-b1df-d4f22b4f467d";
    second.identity.name = "Second";

    expect(getCharacterById([first, second], second.id)?.identity.name).toBe(
      "Second",
    );
    expect(
      getCharacterById(
        [first, second],
        "019fb0de-6b64-75d9-b1df-d4f22b4f467e",
      ),
    ).toBeUndefined();
  });

  it("writes and reads validated versioned records", () => {
    let raw: string | null = null;
    const storage = {
      getItem: vi.fn(() => raw),
      setItem: vi.fn((_key: string, value: string) => {
        raw = value;
      }),
    };
    writeCharacterRecords(storage, [createTestPlayerCharacterRecord()]);
    expect(storage.setItem).toHaveBeenCalledWith(
      CHARACTER_STORAGE_KEY,
      expect.any(String),
    );
    expect(readCharacterRecords(storage)).toEqual([
      createTestPlayerCharacterRecord(),
    ]);
  });

  it("does not overwrite invalid raw data while reporting the read error", () => {
    const storage = {
      getItem: vi.fn(() => JSON.stringify([{ schemaVersion: 99 }])),
      setItem: vi.fn(),
    };
    expect(() => readCharacterRecords(storage)).toThrow(
      "unsupported-character-version",
    );
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it("distinguishes an absent store from an invalid or empty stored payload", () => {
    const absent = {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
    };
    expect(readCharacterRecordsResult(absent)).toEqual({
      records: [],
      damaged: [],
      empty: true,
      raw: null,
      error: null,
    });

    const storedEmpty = {
      getItem: vi.fn(() => "[]"),
      setItem: vi.fn(),
    };
    expect(readCharacterRecordsResult(storedEmpty)).toMatchObject({
      records: [],
      empty: false,
      raw: "[]",
      error: null,
    });

    const invalidJson = {
      getItem: vi.fn(() => "{"),
      setItem: vi.fn(),
    };
    expect(readCharacterRecordsResult(invalidJson)).toMatchObject({
      records: [],
      empty: false,
      raw: "{",
      error: expect.any(Error),
    });
    expect(invalidJson.setItem).not.toHaveBeenCalled();
  });

  it.each([1, 2, 99])(
    "preserves unsupported schema version %s as a recovery state",
    (schemaVersion) => {
      const raw = JSON.stringify([
        { ...createTestPlayerCharacterRecord(), schemaVersion },
      ]);
      const storage = {
        getItem: vi.fn(() => raw),
        setItem: vi.fn(),
      };

      const result = readCharacterRecordsResult(storage);
      expect(result).toMatchObject({
        records: [],
        empty: false,
        raw,
        error: null,
      });
      expect(result.damaged[0].error.message).toContain(
        "unsupported-character-version",
      );
      expect(storage.setItem).not.toHaveBeenCalled();
    },
  );

  it("preserves structurally invalid unknown references without rewriting them", () => {
    const record = createTestPlayerCharacterRecord();
    record.cards[0].definitionId = "ancestry.unknown";
    const raw = JSON.stringify([record]);
    const storage = {
      getItem: vi.fn(() => raw),
      setItem: vi.fn(),
    };

    const result = readCharacterRecordsResult(storage);
    expect(result.raw).toBe(raw);
    expect(result.error).toBeNull();
    expect(result.damaged[0].error.message).toContain(
      "unknown-character-definition",
    );
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it("reads the valid characters beside a damaged one", () => {
    const first = createTestPlayerCharacterRecord();
    const third = structuredClone(first);
    third.id = "019fb0de-6b64-75d9-b1df-d4f22b4f467d";
    const broken = {
      ...structuredClone(first),
      id: "019fb0de-6b64-75d9-b1df-d4f22b4f467e",
      identity: { ...first.identity, name: "Broken" },
      extra: true,
    };
    const raw = JSON.stringify([first, broken, third]);
    const storage = { getItem: vi.fn(() => raw), setItem: vi.fn() };

    const result = readCharacterRecordsResult(storage);

    expect(result.error).toBeNull();
    expect(result.records.map((record) => record.id)).toEqual([first.id, third.id]);
    expect(result.damaged).toHaveLength(1);
    expect(result.damaged[0]).toMatchObject({
      index: 1,
      id: broken.id,
      name: "Broken",
      raw: broken,
    });
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it("treats a payload that is not a collection as unreadable", () => {
    const storage = { getItem: vi.fn(() => "{}"), setItem: vi.fn() };
    const result = readCharacterRecordsResult(storage);
    expect(result.error?.message).toBe("invalid-character-storage");
    expect(result.damaged).toEqual([]);
  });
});

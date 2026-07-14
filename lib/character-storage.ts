"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import {
  createEmptyPlayerCharacterRecord,
  migratePlayerCharacterRecord,
  PlayerCharacterRecordError,
  validatePlayerCharacterRecord,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";

export const CHARACTER_STORAGE_KEY = "dagacorazon.characters";
export const CHARACTER_STORAGE_V3_BACKUP_KEY =
  "dagacorazon.characters.v3-backup";
const CHARACTER_STORAGE_EVENT = "dagacorazon:characters-changed";

export interface CharacterStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** One stored character that failed migration or structural validation. */
export interface DamagedCharacter {
  /** Position in the stored collection; identifies entries without a usable ID. */
  index: number;
  /** The stored value exactly as read. It is never rewritten. */
  raw: unknown;
  error: Error;
  id: string | null;
  name: string | null;
}

export type StoredCharacterEntry =
  | { status: "valid"; record: PlayerCharacterRecord }
  | { status: "damaged"; damaged: DamagedCharacter };

export interface CharacterStorageReadResult {
  records: PlayerCharacterRecord[];
  /** Stored characters that could not be read; the others stay usable. */
  damaged: DamagedCharacter[];
  empty: boolean;
  raw: string | null;
  /** Set only when the whole payload is unreadable (not JSON or not a collection). */
  error: Error | null;
  migrated?: boolean;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function describeDamaged(raw: unknown, index: number, error: unknown): DamagedCharacter {
  const identity = isObject(raw) && isObject(raw.identity) ? raw.identity : null;
  return {
    index,
    raw,
    error: error instanceof Error ? error : new Error(String(error)),
    id: isObject(raw) && typeof raw.id === "string" ? raw.id : null,
    name: identity && typeof identity.name === "string" ? identity.name : null,
  };
}

/**
 * Migrate and validate each stored character on its own. A character that
 * fails is reported as damaged and keeps its raw value; it never hides the
 * others.
 */
export function readStoredCharacters(value: unknown): {
  entries: StoredCharacterEntry[];
  migrated: boolean;
} {
  if (!Array.isArray(value)) throw new Error("invalid-character-storage");
  let migrated = false;
  const entries = value.map((raw, index): StoredCharacterEntry => {
    try {
      const result = migratePlayerCharacterRecord(raw);
      migrated ||= result.migrated;
      return { status: "valid", record: result.record };
    } catch (error) {
      return { status: "damaged", damaged: describeDamaged(raw, index, error) };
    }
  });
  return { entries, migrated };
}

const validRecords = (entries: readonly StoredCharacterEntry[]) =>
  entries.flatMap((entry) => (entry.status === "valid" ? [entry.record] : []));

const damagedCharacters = (entries: readonly StoredCharacterEntry[]) =>
  entries.flatMap((entry) => (entry.status === "damaged" ? [entry.damaged] : []));

/** Valid records are stored canonically; damaged entries keep their raw value in place. */
const serializeEntries = (entries: readonly StoredCharacterEntry[]): string =>
  JSON.stringify(
    entries.map((entry) =>
      entry.status === "valid" ? entry.record : entry.damaged.raw,
    ),
  );

/** Strict collection migration: throws on the first character that fails. */
export function migrateStoredCharacters(
  value: unknown,
): { records: PlayerCharacterRecord[]; migrated: boolean } {
  const { entries, migrated } = readStoredCharacters(value);
  const damaged = damagedCharacters(entries)[0];
  if (damaged) throw damaged.error;
  return { records: validRecords(entries), migrated };
}

export function validateStoredCharacters(value: unknown): PlayerCharacterRecord[] {
  return migrateStoredCharacters(value).records;
}

function parseStored(raw: string | null): CharacterStorageReadResult & {
  entries: StoredCharacterEntry[];
} {
  if (raw === null) {
    return { records: [], damaged: [], entries: [], empty: true, raw: null, error: null };
  }
  try {
    const { entries, migrated } = readStoredCharacters(JSON.parse(raw));
    return {
      records: validRecords(entries),
      damaged: damagedCharacters(entries),
      entries,
      empty: false,
      raw,
      error: null,
      migrated,
    };
  } catch (error) {
    return {
      records: [],
      damaged: [],
      entries: [],
      empty: false,
      raw,
      error:
        error instanceof Error
          ? error
          : new PlayerCharacterRecordError("invalid-character-record"),
    };
  }
}

export function readCharacterRecordsResult(
  storage: CharacterStorage,
): CharacterStorageReadResult {
  const { entries, ...result } = parseStored(storage.getItem(CHARACTER_STORAGE_KEY));
  if (result.migrated && result.raw !== null) {
    if (storage.getItem(CHARACTER_STORAGE_V3_BACKUP_KEY) === null) {
      storage.setItem(CHARACTER_STORAGE_V3_BACKUP_KEY, result.raw);
    }
    storage.setItem(CHARACTER_STORAGE_KEY, serializeEntries(entries));
  }
  return result;
}

/** Strict read: throws when the payload or any stored character is unreadable. */
export function readCharacterRecords(
  storage: CharacterStorage,
): PlayerCharacterRecord[] {
  const result = readCharacterRecordsResult(storage);
  if (result.error) throw result.error;
  if (result.damaged[0]) throw result.damaged[0].error;
  return result.records;
}

export function writeCharacterRecords(
  storage: CharacterStorage,
  records: readonly PlayerCharacterRecord[],
): void {
  const validated = validateStoredCharacters(records);
  storage.setItem(CHARACTER_STORAGE_KEY, JSON.stringify(validated));
}

export function getCharacterById(
  records: readonly PlayerCharacterRecord[],
  characterId: string,
): PlayerCharacterRecord | undefined {
  return records.find((record) => record.id === characterId);
}

function subscribe(onChange: () => void): () => void {
  const storageHandler = (event: StorageEvent) => {
    if (event.key === CHARACTER_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", storageHandler);
  window.addEventListener(CHARACTER_STORAGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", storageHandler);
    window.removeEventListener(CHARACTER_STORAGE_EVENT, onChange);
  };
}

function clientSnapshot(): string | null {
  return window.localStorage.getItem(CHARACTER_STORAGE_KEY);
}

const serverSnapshot = (): null => null;

/**
 * An unreadable payload is a recovery state, not an empty store: saving is
 * blocked until the player repairs or removes it. A single damaged character
 * is different: it is reported on its own and the others stay usable.
 */
export function useCharacterRepository() {
  const raw = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const { entries, ...result } = useMemo(() => parseStored(raw), [raw]);

  const write = useCallback((next: readonly StoredCharacterEntry[]) => {
    window.localStorage.setItem(CHARACTER_STORAGE_KEY, serializeEntries(next));
    window.dispatchEvent(new Event(CHARACTER_STORAGE_EVENT));
  }, []);

  useEffect(() => {
    if (!result.migrated || result.error || raw === null) return;
    if (window.localStorage.getItem(CHARACTER_STORAGE_V3_BACKUP_KEY) === null) {
      window.localStorage.setItem(CHARACTER_STORAGE_V3_BACKUP_KEY, raw);
    }
    write(entries);
  }, [entries, raw, result.error, result.migrated, write]);

  const assertWritable = useCallback(() => {
    if (result.error) throw new Error("character-storage-recovery-required");
  }, [result.error]);

  /** Replace each record that shares an ID with a stored one; append the rest. */
  const saveAll = useCallback(
    (records: readonly PlayerCharacterRecord[]) => {
      assertWritable();
      const next = [...entries];
      const validated = records.map((record) => {
        const valid = validatePlayerCharacterRecord(record);
        const entry: StoredCharacterEntry = { status: "valid", record: valid };
        const index = next.findIndex(
          (candidate) =>
            candidate.status === "valid" && candidate.record.id === valid.id,
        );
        if (index < 0) next.push(entry);
        else next[index] = entry;
        return valid;
      });
      write(next);
      return validated;
    },
    [assertWritable, entries, write],
  );

  const save = useCallback(
    (record: PlayerCharacterRecord) => saveAll([record])[0],
    [saveAll],
  );

  const create = useCallback(
    (input: Parameters<typeof createEmptyPlayerCharacterRecord>[0] = {}) => {
      const record = createEmptyPlayerCharacterRecord(input);
      return save(record);
    },
    [save],
  );

  const remove = useCallback(
    (characterId: string) => {
      assertWritable();
      write(
        entries.filter(
          (entry) => entry.status !== "valid" || entry.record.id !== characterId,
        ),
      );
    },
    [assertWritable, entries, write],
  );

  const removeDamaged = useCallback(
    (index: number) => {
      assertWritable();
      write(
        entries.filter(
          (entry) => entry.status !== "damaged" || entry.damaged.index !== index,
        ),
      );
    },
    [assertWritable, entries, write],
  );

  const getById = useCallback(
    (characterId: string) => getCharacterById(result.records, characterId),
    [result.records],
  );

  const getDamagedById = useCallback(
    (characterId: string) =>
      result.damaged.find((damaged) => damaged.id === characterId),
    [result.damaged],
  );

  return {
    ...result,
    getById,
    getDamagedById,
    create,
    save,
    saveAll,
    remove,
    removeDamaged,
  };
}

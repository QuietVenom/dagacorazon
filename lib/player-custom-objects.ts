import { hasOnlyKeys } from "@/lib/exact-keys";
import { createId } from "@/lib/id";
import type { PlayerCharacterRecord } from "@/lib/player-character-record-types";

/**
 * A custom object is something the table hands the character during play
 * ("a bag of donuts"): a name and a description, nothing else. It is not
 * equipment, not homebrew, and no rule reads it.
 */
const CUSTOM_OBJECT_KIND = "custom_object" as const;
export const CUSTOM_OBJECT_NAME_LIMIT = 60;
export const CUSTOM_OBJECT_DESCRIPTION_LIMIT = 500;
export const CUSTOM_OBJECT_LIMIT = 50;

export interface PlayerCustomObject {
  id: string;
  kind: typeof CUSTOM_OBJECT_KIND;
  name: string;
  description: string;
}

export type CustomObjectError =
  | "custom-object-name"
  | "custom-object-description"
  | "custom-object-limit"
  | "custom-object-not-found";

const KEYS = ["description", "id", "kind", "name"];

const fail = (code: CustomObjectError): never => {
  throw new Error(code);
};

/** Exactly the four fields, within their bounds: anything more is refused. */
export function isCustomObject(value: unknown): value is PlayerCustomObject {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const entry = value as Record<string, unknown>;
  return (
    hasOnlyKeys(entry, KEYS) &&
    typeof entry.id === "string" &&
    entry.id.length > 0 &&
    entry.kind === CUSTOM_OBJECT_KIND &&
    typeof entry.name === "string" &&
    entry.name.trim().length > 0 &&
    entry.name === entry.name.trim() &&
    entry.name.length <= CUSTOM_OBJECT_NAME_LIMIT &&
    typeof entry.description === "string" &&
    entry.description.length <= CUSTOM_OBJECT_DESCRIPTION_LIMIT
  );
}

export function isCustomObjectList(
  value: unknown,
): value is PlayerCustomObject[] {
  return (
    Array.isArray(value) &&
    value.length <= CUSTOM_OBJECT_LIMIT &&
    value.every(isCustomObject) &&
    new Set(value.map((entry) => entry.id)).size === value.length
  );
}

export function addCustomObject(
  record: PlayerCharacterRecord,
  input: { name: string; description: string },
  newId: () => string = createId,
): PlayerCharacterRecord {
  const name = input.name.trim();
  const description = input.description.trim();
  if (name.length === 0 || name.length > CUSTOM_OBJECT_NAME_LIMIT) {
    fail("custom-object-name");
  }
  if (description.length > CUSTOM_OBJECT_DESCRIPTION_LIMIT) {
    fail("custom-object-description");
  }
  if (record.customObjects.length >= CUSTOM_OBJECT_LIMIT) {
    fail("custom-object-limit");
  }
  return {
    ...record,
    customObjects: [
      ...record.customObjects,
      { id: newId(), kind: CUSTOM_OBJECT_KIND, name, description },
    ],
  };
}

export function removeCustomObject(
  record: PlayerCharacterRecord,
  id: string,
): PlayerCharacterRecord {
  if (!record.customObjects.some((entry) => entry.id === id)) {
    return fail("custom-object-not-found");
  }
  return {
    ...record,
    customObjects: record.customObjects.filter((entry) => entry.id !== id),
  };
}

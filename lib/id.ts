import { validate as validateUuid, v7 as uuidv7, version as uuidVersion } from "uuid";

/** Generate the canonical identifier used by application-owned entities. */
export const createId = (): string => uuidv7();

export const isUuid = (value: unknown): value is string =>
  typeof value === "string" && validateUuid(value);

export const isUuidV7 = (value: unknown): value is string =>
  isUuid(value) && uuidVersion(value) === 7;

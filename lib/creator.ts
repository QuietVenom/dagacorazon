import { isUuid } from "@/lib/id";

/**
 * Who made a document. Every JSON document the app stores or exports (a
 * player character, a Workshop resource, a Canvas session, a backup) carries
 * `creator` at its root: the user's ID once accounts exist, `null` until
 * then. A document written before the field existed simply gains it, as
 * `null`, the next time it is read; its absence is never an error.
 */
export type Creator = string | null;

export const NO_CREATOR: Creator = null;

/** A user ID is a UUID; nothing else names a creator. */
export function isCreator(value: unknown): value is Creator {
  return value === null || isUuid(value);
}

/** The creator a document names, or none when it names none it can keep. */
export function readCreator(value: unknown): Creator {
  return isUuid(value) ? value : NO_CREATOR;
}

/** The same document with `creator` at its root, added when it is missing. */
export function withCreator<T extends object>(
  document: T,
): T & { creator: Creator } {
  return {
    ...document,
    creator: readCreator((document as { creator?: unknown }).creator),
  };
}

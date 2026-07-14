import {
  countMissingCanvasImages,
} from "@/lib/resource-transfer/canvas-resources";
import {
  looksLikeColossus,
  resourceCodecs,
} from "@/lib/resource-transfer/codecs";
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  BREW_FORMAT,
  BREW_TYPES,
  BREW_VERSION,
  CANVAS_FORMAT,
  brewName,
  isRecord,
  sanitizeBrew,
  type DetectedResource,
} from "@/lib/resource-transfer/contracts";
import { characterValueFromFile } from "@/lib/player-character-transfer";
import type { BrewType } from "@/lib/storage";

/**
 * Inspect an uploaded file and classify it using the canonical focused
 * parsers. Error messages are stable consumer contracts.
 */
export function detectResource(source: string): DetectedResource {
  let parsed: unknown;
  try {
    parsed = JSON.parse(source);
  } catch {
    throw new Error("invalid-json");
  }
  if (!isRecord(parsed)) throw new Error("unrecognized");

  const format = parsed.format;

  if (format === CANVAS_FORMAT) {
    const session = isRecord(parsed.session) ? parsed.session : null;
    const name =
      session && typeof session.name === "string" ? session.name : "";
    return {
      kind: "canvas",
      source,
      name,
      missingImages: countMissingCanvasImages(source),
    };
  }

  if (format === BACKUP_FORMAT) {
    if (
      parsed.version != null &&
      Number(parsed.version) !== BACKUP_VERSION
    ) {
      throw new Error("unsupported-version");
    }
    const brews = Array.isArray(parsed.brews)
      ? (parsed.brews as unknown[]).flatMap((brew) => {
          try {
            return [sanitizeBrew(brew)];
          } catch {
            return [];
          }
        })
      : [];
    const sessions = Array.isArray(parsed.sessions)
      ? (parsed.sessions as unknown[]).map((session) =>
          JSON.stringify(session),
        )
      : [];
    const characters = Array.isArray(parsed.characters)
      ? (parsed.characters as unknown[])
      : [];
    return { kind: "backup", brews, sessions, characters };
  }

  const character = characterValueFromFile(parsed);
  if (character !== undefined) {
    const identity =
      isRecord(character) && isRecord(character.identity)
        ? character.identity
        : null;
    return {
      kind: "character",
      value: character,
      name: identity && typeof identity.name === "string" ? identity.name : "",
    };
  }

  if (
    format === BREW_FORMAT &&
    parsed.version != null &&
    ![1, 2, BREW_VERSION].includes(Number(parsed.version))
  ) {
    throw new Error("unsupported-version");
  }

  const brewJson =
    format === BREW_FORMAT && isRecord(parsed.brew) ? parsed.brew : parsed;
  const strict =
    format === BREW_FORMAT &&
    (parsed.version === 2 || parsed.version === BREW_VERSION);

  if (
    strict &&
    (typeof brewJson.type !== "string" ||
      !BREW_TYPES.includes(brewJson.type as BrewType))
  ) {
    throw new Error("invalid-brew-type");
  }

  if (
    typeof brewJson.type === "string" &&
    BREW_TYPES.includes(brewJson.type as BrewType)
  ) {
    const type = brewJson.type as BrewType;
    const payload = resourceCodecs[type].parse(brewJson, strict);
    return { kind: "brew", payload, name: brewName(payload) };
  }

  if (looksLikeColossus(brewJson)) {
    const payload = resourceCodecs.colossus.parse(brewJson, false);
    return { kind: "brew", payload, name: brewName(payload) };
  }

  throw new Error("unrecognized");
}

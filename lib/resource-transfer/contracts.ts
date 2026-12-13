import { FORMAT as CANVAS_FORMAT } from "@/lib/canvas-session-transfer";
import { readCreator, type Creator } from "@/lib/creator";
import { createId } from "@/lib/id";
import { normalizeBrewData, normalizeTrait } from "@/lib/brew-normalization";
import { normalizeEquipmentEffects } from "@/lib/equipment-effects";
import type { ResourceLanguage } from "@/lib/resource-types";
import type { BrewType, SavedBrew } from "@/lib/storage";
import type { Trait, TrackerConfig } from "@/lib/types";

export const BREW_FORMAT = "dagacorazon-brew";
export const BACKUP_FORMAT = "dagacorazon-backup";
export { CANVAS_FORMAT };
export const BREW_VERSION = 3;
export const BACKUP_VERSION = 1;

export const BREW_TYPES: BrewType[] = [
  "adversary",
  "colossus",
  "environment",
  "equipment",
];

export type BrewPayload = Omit<SavedBrew, "id" | "savedAt">;

export interface BackupExport {
  format: typeof BACKUP_FORMAT;
  version: number;
  /** Who made the backup; see `lib/creator.ts`. */
  creator: Creator;
  exportedAt: string;
  brews: SavedBrew[];
  /** Each entry is a Canvas-session export (`dagacorazon-lienzo`). */
  sessions: unknown[];
  /**
   * Canonical player-character records. Optional so the version 1 contract
   * stays readable both ways; damaged stored entries are kept raw.
   */
  characters?: unknown[];
}

export type DetectedResource =
  | { kind: "brew"; payload: BrewPayload; name: string }
  | { kind: "canvas"; source: string; name: string; missingImages: number }
  | {
      kind: "backup";
      brews: SavedBrew[];
      sessions: string[];
      /** Unvalidated character values; each is checked when restored. */
      characters: unknown[];
    }
  /** The record inside a character file, not yet validated or repaired. */
  | { kind: "character"; value: unknown; name: string };

const RESOURCE_LANGUAGES: ResourceLanguage[] = ["en", "es", "pt-br"];

export const defaultTrackers = (type: BrewType): TrackerConfig => ({
  health: type === "adversary" || type === "colossus",
  countdown: false,
  token: false,
});

export function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function coerceStringMap(value: unknown): Record<string, string> {
  if (!isRecord(value)) return {};
  const out: Record<string, string> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (entry == null) continue;
    out[key] = typeof entry === "string" ? entry : String(entry);
  }
  return out;
}

export function coerceTrackers(
  value: unknown,
  type: BrewType,
): TrackerConfig {
  if (!isRecord(value)) return defaultTrackers(type);
  return {
    health: Boolean(value.health),
    countdown: Boolean(value.countdown),
    token: Boolean(value.token),
  };
}

export function coerceTraits(value: unknown): Trait[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((raw) => {
    if (!isRecord(raw)) return [];
    const trait: Trait = {
      name: String(raw.name ?? raw.title ?? ""),
      description: String(raw.description ?? ""),
      type: raw.type == null ? undefined : String(raw.type),
      libraryId:
        typeof raw.libraryId === "string" ? raw.libraryId : undefined,
    };
    return [normalizeTrait(trait)];
  });
}

export function coerceLanguage(
  value: unknown,
  required: boolean,
): ResourceLanguage | undefined {
  if (
    typeof value === "string" &&
    RESOURCE_LANGUAGES.includes(value as ResourceLanguage)
  ) {
    return value as ResourceLanguage;
  }
  if (required) throw new Error("invalid-brew-language");
  return undefined;
}

/** Validate and normalize an internal-shape record into a Brew payload. */
export function sanitizeBrewPayload(raw: unknown): BrewPayload {
  if (!isRecord(raw)) throw new Error("invalid-brew");
  const type = raw.type;
  if (typeof type !== "string" || !BREW_TYPES.includes(type as BrewType)) {
    throw new Error("invalid-brew-type");
  }
  const brewType = type as BrewType;
  return {
    type: brewType,
    data: normalizeBrewData(brewType, coerceStringMap(raw.data)),
    traits: coerceTraits(raw.traits),
    effects:
      brewType === "equipment"
        ? normalizeEquipmentEffects(raw.effects, { strict: true })
        : [],
    segments: Array.isArray(raw.segments)
      ? (raw.segments as BrewPayload["segments"])
      : [],
    trackers: coerceTrackers(raw.trackers, brewType),
    language: coerceLanguage(raw.language, false),
    creator: readCreator(raw.creator),
  };
}

/** Sanitize a Brew while preserving or creating its saved identity. */
export function sanitizeBrew(raw: unknown): SavedBrew {
  const payload = sanitizeBrewPayload(raw);
  const id =
    isRecord(raw) && typeof raw.id === "string" && raw.id
      ? raw.id
      : createId();
  const savedAt =
    isRecord(raw) && typeof raw.savedAt === "string"
      ? raw.savedAt
      : new Date().toISOString();
  return { ...payload, id, savedAt };
}

/** The display name of a Brew (its form `name` field). */
export const brewName = (brew: { data: Record<string, string> }) =>
  brew.data?.name?.trim() ?? "";

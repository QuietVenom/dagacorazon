import { readCreator } from "@/lib/creator";
import { colossusFromJSON, colossusToJSON } from "@/lib/colossus";
import { normalizeBrewData, normalizeTrait } from "@/lib/brew-normalization";
import { normalizeEquipmentEffects } from "@/lib/equipment-effects";
import type { ResourceLanguage } from "@/lib/resource-types";
import type { BrewType } from "@/lib/storage";
import {
  BREW_FORMAT,
  BREW_VERSION,
  coerceLanguage,
  coerceStringMap,
  coerceTrackers,
  coerceTraits,
  type BrewPayload,
} from "@/lib/resource-transfer/contracts";

interface ResourceCodec {
  serialize(brew: BrewPayload): Record<string, unknown>;
  parse(raw: Record<string, unknown>, strict: boolean): BrewPayload;
}

const metadata = (brew: BrewPayload, language: ResourceLanguage) => ({
  format: BREW_FORMAT,
  version: BREW_VERSION,
  creator: readCreator(brew.creator),
  type: brew.type,
  language,
});

function serializeFlat(
  brew: BrewPayload,
  traits: "always" | "when-present",
): Record<string, unknown> {
  const language = brew.language ?? "es";
  const normalizedTraits = brew.traits.map(normalizeTrait);
  return {
    ...metadata(brew, language),
    data: normalizeBrewData(brew.type, brew.data),
    ...(traits === "always" || normalizedTraits.length > 0
      ? { traits: normalizedTraits }
      : {}),
    ...(brew.type === "equipment"
      ? {
          effects: normalizeEquipmentEffects(brew.effects ?? [], {
            strict: true,
          }),
        }
      : {}),
    trackers: brew.trackers,
  };
}

function parseFlat(
  type: BrewType,
  raw: Record<string, unknown>,
  strict: boolean,
): BrewPayload {
  return {
    type,
    data: normalizeBrewData(type, coerceStringMap(raw.data)),
    traits: coerceTraits(raw.traits),
    effects:
      type === "equipment"
        ? normalizeEquipmentEffects(raw.effects, { strict })
        : [],
    segments: [],
    trackers: coerceTrackers(raw.trackers, type),
    language: coerceLanguage(raw.language, strict),
    creator: readCreator(raw.creator),
  };
}

function parseColossus(
  raw: Record<string, unknown>,
  strict: boolean,
): BrewPayload {
  const form = colossusFromJSON(raw);
  return {
    type: "colossus",
    data: normalizeBrewData("colossus", coerceStringMap(form.data)),
    traits: form.traits.map(normalizeTrait),
    effects: [],
    segments: form.segments,
    trackers: coerceTrackers(form.trackers, "colossus"),
    language: coerceLanguage(raw.language ?? form.language, strict),
    creator: readCreator(raw.creator),
  };
}

/** Single registry for every individual-resource file contract. */
export const resourceCodecs: Record<BrewType, ResourceCodec> = {
  adversary: {
    serialize: (brew) => serializeFlat(brew, "always"),
    parse: (raw, strict) => parseFlat("adversary", raw, strict),
  },
  environment: {
    serialize: (brew) => serializeFlat(brew, "always"),
    parse: (raw, strict) => parseFlat("environment", raw, strict),
  },
  equipment: {
    serialize: (brew) => serializeFlat(brew, "when-present"),
    parse: (raw, strict) => parseFlat("equipment", raw, strict),
  },
  colossus: {
    serialize: (brew) => ({
      format: BREW_FORMAT,
      version: BREW_VERSION,
      creator: readCreator(brew.creator),
      ...colossusToJSON({
        data: normalizeBrewData("colossus", brew.data),
        traits: brew.traits.map(normalizeTrait),
        segments: brew.segments,
        trackers: brew.trackers,
        language: brew.language ?? "es",
      }),
    }),
    parse: parseColossus,
  },
};

/** Serialize a Brew using its canonical individual-resource contract. */
export function serializeBrew(brew: BrewPayload): string {
  return JSON.stringify(resourceCodecs[brew.type].serialize(brew), null, 2);
}

/** Recognize legacy external Colossus files that carried no `type`. */
export function looksLikeColossus(
  json: Record<string, unknown>,
): boolean {
  return (
    typeof json.type !== "string" &&
    (Array.isArray(json.features) ||
      Array.isArray(json.segments) ||
      json.thresholdMinor != null ||
      json.thresholdMajor != null)
  );
}

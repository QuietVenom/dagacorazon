import {
  brewName,
  isRecord,
  sanitizeBrewPayload,
  type BrewPayload,
} from "@/lib/resource-transfer/contracts";

const isValidImage = (value: unknown): value is string =>
  typeof value === "string" && value.startsWith("data:image/");

/**
 * Return Brews embedded in Canvas Statblocks without mutating the snapshot.
 */
export function extractCanvasBrews(
  source: string,
): { name: string; payload: BrewPayload }[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(source);
  } catch {
    return [];
  }
  if (
    !isRecord(parsed) ||
    !isRecord(parsed.session) ||
    !Array.isArray(parsed.session.elements)
  ) {
    return [];
  }

  const out: { name: string; payload: BrewPayload }[] = [];
  for (const element of parsed.session.elements as unknown[]) {
    if (
      !isRecord(element) ||
      element.kind !== "statblock" ||
      !isRecord(element.statblock)
    ) {
      continue;
    }
    const snapshot = element.statblock;
    try {
      const payload = sanitizeBrewPayload({
        type: snapshot.brewType,
        data: snapshot.data,
        traits: snapshot.traits,
        effects: snapshot.effects,
        segments: snapshot.segments,
        trackers: snapshot.trackers,
        language: snapshot.language,
      });
      const name =
        (typeof element.name === "string" && element.name.trim()) ||
        brewName(payload) ||
        "";
      out.push({ name, payload });
    } catch {
      // Invalid embedded Statblocks are intentionally skipped.
    }
  }
  return out;
}

/** Count image-bearing Canvas elements without a valid embedded image. */
export function countMissingCanvasImages(source: string): number {
  let parsed: unknown;
  try {
    parsed = JSON.parse(source);
  } catch {
    return 0;
  }
  if (
    !isRecord(parsed) ||
    !isRecord(parsed.session) ||
    !Array.isArray(parsed.session.elements)
  ) {
    return 0;
  }

  let missing = 0;
  for (const element of parsed.session.elements as unknown[]) {
    if (!isRecord(element)) continue;
    const expectsImage =
      element.kind === "image" || Boolean(element.imageId);
    if (expectsImage && !isValidImage(element.image)) missing += 1;
  }
  return missing;
}

import {
  brewName,
  extractCanvasBrews,
  type BrewPayload,
  type DetectedResource,
} from "@/lib/resource-transfer";
import type { BrewType, SavedBrew } from "@/lib/storage";

const sameName = (left: string, right: string) =>
  left.trim().localeCompare(right.trim(), undefined, { sensitivity: "accent" }) === 0;

export function uniqueBrewName(
  base: string,
  type: BrewType,
  existing: SavedBrew[],
  unnamed = "(unnamed)",
): string {
  const root = base.trim() || unnamed;
  const exists = (candidate: string) =>
    existing.some(
      (brew) => brew.type === type && sameName(brewName(brew), candidate),
    );
  if (!exists(root)) return root;
  let suffix = 2;
  while (exists(`${root} (${suffix})`)) suffix += 1;
  return `${root} (${suffix})`;
}

export function planIndividualBrewCopy(
  payload: BrewPayload,
  existing: SavedBrew[],
  unnamed?: string,
): BrewPayload {
  const name = uniqueBrewName(brewName(payload), payload.type, existing, unnamed);
  return { ...payload, data: { ...payload.data, name } };
}

export function planCanvasEmbeddedBrews(
  source: string,
  existing: SavedBrew[],
): BrewPayload[] {
  const planned = [...existing];
  const imports: BrewPayload[] = [];
  for (const { name, payload } of extractCanvasBrews(source)) {
    const duplicate = planned.some(
      (brew) => brew.type === payload.type && sameName(brewName(brew), name),
    );
    if (duplicate) continue;
    const next = { ...payload, data: { ...payload.data, name } };
    imports.push(next);
    planned.push({
      ...next,
      id: `planned-${planned.length}`,
      savedAt: "",
    });
  }
  return imports;
}

export type ResourceImportPlan =
  | { kind: "brew"; payload: BrewPayload }
  | {
      kind: "canvas";
      source: string;
      name: string;
      embeddedBrews: BrewPayload[];
      missingImages: number;
    }
  | Extract<DetectedResource, { kind: "backup" | "character" }>;

export function planResourceImport(
  detected: DetectedResource,
  existing: SavedBrew[],
  unnamed?: string,
): ResourceImportPlan {
  if (detected.kind === "brew") {
    return {
      kind: "brew",
      payload: planIndividualBrewCopy(detected.payload, existing, unnamed),
    };
  }
  if (detected.kind === "canvas") {
    return {
      ...detected,
      embeddedBrews: planCanvasEmbeddedBrews(detected.source, existing),
    };
  }
  return detected;
}

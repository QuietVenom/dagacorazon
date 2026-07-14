import {
  equipmentCategoryUsesStatEffects,
  equipmentCategoryUsesTraits,
} from "@/lib/equipment-categories";
import type { ResourceLanguage } from "@/lib/resource-types";
import type { BrewType } from "@/lib/storage";
import type { Trait, TrackerConfig } from "@/lib/types";
import { serializeBrew } from "@/lib/resource-transfer/codecs";
import type { BrewPayload } from "@/lib/resource-transfer/contracts";

const templateTrait = (): Trait => ({
  name: "",
  description: "",
  type: "Passive",
});

/**
 * Deliberately incomplete: templates document the canonical fields, but the
 * user must replace or remove this entry before importing.
 */
const templateEquipmentEffect = () => ({
  id: "",
  kind: "stat",
  stat: "",
  operation: "add",
  value: 0,
  scope: "character",
});

const templateSegment = (): BrewPayload["segments"][number] => ({
  name: "",
  count: 1,
  pluralName: "",
  difficulty: "",
  hp: "",
  attack: {
    modifier: "",
    name: "",
    range: "Melee",
    damage: "",
    damageType: "Physical",
  },
  features: [templateTrait()],
  adjacentSegments: [],
});

/**
 * Build an empty, fillable template in the app's own portable shape.
 */
export function emptyBrewTemplate(
  type: BrewType,
  fields: { key: string; categories?: string[] }[],
  language: ResourceLanguage,
  category?: string,
): string {
  const applicable = fields.filter(
    (field) =>
      !field.categories ||
      (category != null && field.categories.includes(category)),
  );
  const data: Record<string, string> = {};
  for (const field of applicable) data[field.key] = "";
  if (category != null) data.category = category;

  const hasVitals = applicable.some(
    (field) => field.key === "hp" || field.key === "stress",
  );
  const trackers: TrackerConfig = {
    health: hasVitals,
    countdown: false,
    token: false,
  };
  const documentsTraits =
    type !== "equipment" || equipmentCategoryUsesTraits(category);
  const serialized = JSON.parse(
    serializeBrew({
      type,
      language,
      data,
      traits: documentsTraits ? [templateTrait()] : [],
      effects: [],
      segments: type === "colossus" ? [templateSegment()] : [],
      trackers,
    }),
  ) as Record<string, unknown>;

  if (type === "equipment" && equipmentCategoryUsesStatEffects(category)) {
    serialized.effects = [templateEquipmentEffect()];
  }
  return JSON.stringify(serialized, null, 2);
}

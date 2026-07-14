import { normalizeEquipmentEffects } from "@/lib/equipment-effects";
import type { ResourceLanguage } from "@/lib/resource-types";
import type {
  PlayerEquipmentItem,
  PlayerEquipmentSlot,
  PlayerTraitKey,
} from "@/lib/player-character";
import enArmor from "@/resources/equipment/equipment-srd-en-armor.json";
import enConsumables from "@/resources/equipment/equipment-srd-en-consumables.json";
import enLoot from "@/resources/equipment/equipment-srd-en-loot.json";
import enMagic from "@/resources/equipment/equipment-srd-en-magic-weapons.json";
import enPhysical from "@/resources/equipment/equipment-srd-en-physical-weapons.json";
import enSecondary from "@/resources/equipment/equipment-srd-en-secondary-weapons.json";
import enWheelchairs from "@/resources/equipment/equipment-srd-en-wheelchairs.json";
import esArmor from "@/resources/equipment/equipment-srd-es-armor.json";
import esConsumables from "@/resources/equipment/equipment-srd-es-consumables.json";
import esLoot from "@/resources/equipment/equipment-srd-es-loot.json";
import esMagic from "@/resources/equipment/equipment-srd-es-magic-weapons.json";
import esPhysical from "@/resources/equipment/equipment-srd-es-physical-weapons.json";
import esSecondary from "@/resources/equipment/equipment-srd-es-secondary-weapons.json";
import esWheelchairs from "@/resources/equipment/equipment-srd-es-wheelchairs.json";
import ptArmor from "@/resources/equipment/equipment-srd-pt-br-armor.json";
import ptConsumables from "@/resources/equipment/equipment-srd-pt-br-consumables.json";
import ptLoot from "@/resources/equipment/equipment-srd-pt-br-loot.json";
import ptMagic from "@/resources/equipment/equipment-srd-pt-br-magic-weapons.json";
import ptPhysical from "@/resources/equipment/equipment-srd-pt-br-physical-weapons.json";
import ptSecondary from "@/resources/equipment/equipment-srd-pt-br-secondary-weapons.json";
import ptWheelchairs from "@/resources/equipment/equipment-srd-pt-br-wheelchairs.json";

type RawEquipment = Record<string, unknown> & { id: string; name: string };

const documents = {
  en: [
    enPhysical,
    enMagic,
    enSecondary,
    enWheelchairs,
    enArmor,
    enLoot,
    enConsumables,
  ],
  es: [
    esPhysical,
    esMagic,
    esSecondary,
    esWheelchairs,
    esArmor,
    esLoot,
    esConsumables,
  ],
  "pt-br": [
    ptPhysical,
    ptMagic,
    ptSecondary,
    ptWheelchairs,
    ptArmor,
    ptLoot,
    ptConsumables,
  ],
} as const;

const rawByLanguage = Object.fromEntries(
  Object.entries(documents).map(([language, groups]) => [
    language,
    new Map(
      groups
        .flat()
        .map((entry) => [entry.id, entry as RawEquipment] as const),
    ),
  ]),
) as Record<ResourceLanguage, Map<string, RawEquipment>>;

const string = (value: unknown): string | undefined =>
  typeof value === "string" && value ? value : undefined;

function equipmentCategory(value: unknown): PlayerEquipmentItem["category"] {
  return [
    "Physical Weapon",
    "Magic Weapon",
    "Secondary Weapon",
    "Armor",
    "Wheelchair",
    "Consumable",
    "Loot",
  ].includes(String(value))
    ? (value as PlayerEquipmentItem["category"])
    : "Other";
}

function equipmentSlot(
  category: PlayerEquipmentItem["category"],
): PlayerEquipmentSlot | null {
  if (category === "Armor") return "armor";
  if (category === "Secondary Weapon") return "secondary";
  if (
    category === "Physical Weapon" ||
    category === "Magic Weapon" ||
    category === "Wheelchair"
  ) {
    return "primary";
  }
  return null;
}

function mechanicsFromEnglish(raw: RawEquipment): PlayerEquipmentItem {
  const category = equipmentCategory(raw.category);
  const trait = string(raw.trait)?.toLowerCase();
  const damageType = string(raw.damageType);
  return {
    id: raw.id,
    name: raw.name,
    tier: typeof raw.tier === "number" ? raw.tier : undefined,
    category,
    equippedSlot: equipmentSlot(category),
    trait: [
      "agility",
      "strength",
      "finesse",
      "instinct",
      "presence",
      "knowledge",
    ].includes(trait ?? "")
      ? (trait as PlayerTraitKey)
      : undefined,
    range: string(raw.range) as PlayerEquipmentItem["range"],
    damage: string(raw.damage),
    damageType:
      damageType === "phy"
        ? "Physical"
        : damageType === "mag"
          ? "Magical"
          : damageType === "phy & mag"
            ? "Physical & Magical"
            : undefined,
    burden: string(raw.burden) as PlayerEquipmentItem["burden"],
    baseThresholds: string(raw.baseThresholds),
    baseScore:
      raw.baseScore !== undefined && Number.isFinite(Number(raw.baseScore))
        ? Number(raw.baseScore)
        : undefined,
    features: Array.isArray(raw.features)
      ? raw.features.filter((entry): entry is string => typeof entry === "string")
      : [],
    effects: normalizeEquipmentEffects(raw.effects, { strict: true }),
  };
}

export const equipmentDefinitions = Object.fromEntries(
  [...rawByLanguage.en.entries()].map(([id, raw]) => [
    id,
    mechanicsFromEnglish(raw),
  ]),
) as Readonly<Record<string, PlayerEquipmentItem>>;

export interface LocalizedEquipment extends PlayerEquipmentItem {
  description?: string;
}

export function getEquipment(
  definitionId: string,
  language: ResourceLanguage = "en",
): LocalizedEquipment | undefined {
  const definition = equipmentDefinitions[definitionId];
  if (!definition) return undefined;
  const localized =
    rawByLanguage[language].get(definitionId) ??
    rawByLanguage.en.get(definitionId);
  return {
    ...definition,
    name: localized?.name ?? definition.name,
    features: Array.isArray(localized?.features)
      ? localized.features.filter(
          (entry): entry is string => typeof entry === "string",
        )
      : definition.features,
    description:
      string(localized?.description) ??
      string(rawByLanguage.en.get(definitionId)?.description),
  };
}

export function listEquipment(
  language: ResourceLanguage = "en",
): LocalizedEquipment[] {
  return Object.keys(equipmentDefinitions).flatMap((id) => {
    const item = getEquipment(id, language);
    return item ? [item] : [];
  });
}

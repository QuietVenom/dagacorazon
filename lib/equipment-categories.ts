/** Equipment categories whose rules are expressed as named Traits/Features. */
export const EQUIPMENT_TRAIT_CATEGORIES = [
  "Physical Weapon",
  "Magic Weapon",
  "Secondary Weapon",
  "Wheelchair",
  "Armor",
] as const;

export function equipmentCategoryUsesTraits(category: string | undefined): boolean {
  return EQUIPMENT_TRAIT_CATEGORIES.includes(
    category as (typeof EQUIPMENT_TRAIT_CATEGORIES)[number],
  );
}

/**
 * Categories that can describe a passive equipped modifier in the current
 * effects contract. Loot is included for equipable pieces such as Relics.
 */
export function equipmentCategoryUsesStatEffects(
  category: string | undefined,
): boolean {
  return equipmentCategoryUsesTraits(category) || category === "Loot";
}

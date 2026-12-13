import { describe, expect, it } from "vitest";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import { validateEquipmentEffects } from "@/lib/equipment-effects";
import {
  resolvePlayerCharacterStats,
  resolveWeaponDamageBonus,
  type PlayerEquipmentItem,
} from "@/lib/player-character";
import { character, weapon } from "@/lib/card-runtime-test-helpers";

const paired = (value = 2) => ({
  id: "paired-damage",
  kind: "stat" as const,
  stat: "damageRolls" as const,
  operation: "add" as const,
  value,
  scope: "primaryWeapon" as const,
  withinRange: "Melee" as const,
});

function equipped(
  primaryRange: NonNullable<PlayerEquipmentItem["range"]>,
  secondaryEffects: PlayerEquipmentItem["effects"],
  primaryEffects: PlayerEquipmentItem["effects"] = [],
) {
  const primary: PlayerEquipmentItem = {
    ...weapon(),
    id: "primary",
    name: "Primary",
    range: primaryRange,
    equippedSlot: "primary",
    effects: primaryEffects,
  };
  const secondary: PlayerEquipmentItem = {
    ...weapon(),
    id: "secondary",
    name: "Small Dagger",
    range: "Melee",
    equippedSlot: "secondary",
    effects: secondaryEffects,
  };
  const sheet = character({ equipment: [primary, secondary] });
  return { sheet, primary, secondary, stats: resolvePlayerCharacterStats(sheet) };
}

describe("weapon damage bonuses from equipment", () => {
  it("adds a Melee bonus to a primary weapon that reaches no farther", () => {
    const { sheet, primary, secondary, stats } = equipped("Melee", [paired()]);
    expect(resolveWeaponDamageBonus(sheet, primary, stats)).toEqual({
      bonus: 2,
      sources: [{ name: "Small Dagger", value: 2 }],
    });
    // The bonus is for the primary weapon, not the one that grants it.
    expect(resolveWeaponDamageBonus(sheet, secondary, stats).bonus).toBe(0);
  });

  it("gives nothing to a primary weapon that reaches farther", () => {
    const { sheet, primary, stats } = equipped("Far", [paired(3)]);
    expect(resolveWeaponDamageBonus(sheet, primary, stats)).toEqual({
      bonus: 0,
      sources: [],
    });
    // A card that extends a Melee weapon's reach takes the bonus away too.
    const melee = equipped("Melee", [paired(3)]);
    expect(
      resolveWeaponDamageBonus(melee.sheet, melee.primary, melee.stats, "Very Close").bonus,
    ).toBe(0);
  });

  it("gives nothing while the granting weapon is not equipped", () => {
    const { sheet, primary, stats } = equipped("Melee", [paired()]);
    const unequipped = {
      ...sheet,
      equipment: sheet.equipment.map((item) =>
        item.id === "secondary" ? { ...item, equippedSlot: null } : item,
      ),
    };
    expect(resolveWeaponDamageBonus(unequipped, primary, stats).bonus).toBe(0);
  });

  it("reads an amount from a stat: a bonus equal to the Level", () => {
    const bonded = {
      id: "bonded-damage",
      kind: "stat" as const,
      stat: "damageRolls" as const,
      operation: "add" as const,
      value: 1,
      scope: "self" as const,
      valueStat: "level" as const,
    };
    const { sheet, primary, stats } = equipped("Very Far", [], [bonded]);
    expect(resolveWeaponDamageBonus(sheet, primary, stats).bonus).toBe(stats.level.value);
  });

  it("rejects a range condition on a character-scoped effect", () => {
    expect(
      validateEquipmentEffects([{ ...paired(), scope: "character" }]).map((error) => error.code),
    ).toContain("invalid-scope");
    expect(validateEquipmentEffects([paired()])).toEqual([]);
  });

  it("declares the effect on every item whose feature states it", () => {
    const declares = (pattern: RegExp, effectId: string) =>
      Object.values(equipmentDefinitions)
        .filter((item) => item.features.some((feature) => pattern.test(feature)))
        .map((item) => item.effects.some((effect) => effect.id === effectId));
    expect(declares(/^\*\*Paired:\*\*/, "paired-damage")).toEqual(Array(8).fill(true));
    expect(declares(/^\*\*Double Duty:\*\*/, "double-duty-damage")).toEqual([true]);
    expect(declares(/^\*\*Bonded:\*\*/, "bonded-damage")).toEqual([true]);
    expect(declares(/^\*\*Sharpwing:\*\*/, "sharpwing-damage")).toEqual([true]);
  });
});
